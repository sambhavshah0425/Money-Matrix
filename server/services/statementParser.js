/**
 * statementParser.js
 *
 * Parses CSV, XLSX/XLS, and PDF bank statements into normalized transaction objects:
 * {
 *   date:           Date,
 *   amount:         Number,
 *   type:           "income" | "expense",
 *   rawDescription: String,
 *   merchant:       String,
 *   category:       String,
 *   confidence:     Number (0–1),
 * }
 */

const fs = require("fs");
const path = require("path");
const { Readable } = require("stream");
const categorize = require("../utils/categorizer");
const { detectMerchant } = require("./merchantDetector");

const SUMMARY_LINE_RE =
  /\b(opening balance|closing balance|brought forward|carried forward|total debit|total credit|statement summary|balance b\/f|balance c\/f)\b/i;

function calcConfidence({ dateOk, amountOk, merchantOk, categoryOk }) {
  return (
    (dateOk ? 0.25 : 0) +
    (amountOk ? 0.25 : 0) +
    (merchantOk ? 0.25 : 0) +
    (categoryOk ? 0.25 : 0)
  );
}

/**
 * Parse a cell/string amount like "₹1,234.50", "(500.00)", "-500.00", "1,234.50 Cr".
 * Returns { value: Number (positive), isNegative: Boolean, marker: "income"|"expense"|null }
 */
function parseAmountCell(raw) {
  if (raw === null || raw === undefined) {
    return { value: 0, isNegative: false, marker: null };
  }
  if (typeof raw === "number") {
    return {
      value: Math.abs(raw),
      isNegative: raw < 0,
      marker: raw < 0 ? "expense" : null,
    };
  }

  let str = String(raw).trim();
  if (!str || str === "-" || str === "--") {
    return { value: 0, isNegative: false, marker: null };
  }

  let marker = null;
  if (/\bcr\b/i.test(str)) marker = "income";
  else if (/\bdr\b/i.test(str)) marker = "expense";

  let isNegative = false;
  if (str.startsWith("(") && str.endsWith(")")) {
    isNegative = true;
    str = str.slice(1, -1);
  }
  if (str.startsWith("-")) {
    isNegative = true;
  }

  const cleaned = str.replace(/[₹$€£,\s]|(cr|dr)\.?/gi, "");
  const num = parseFloat(cleaned);
  if (!Number.isFinite(num) || num === 0) {
    return { value: 0, isNegative, marker };
  }

  return {
    value: Math.abs(num),
    isNegative: isNegative || num < 0,
    marker: marker || (isNegative || num < 0 ? "expense" : null),
  };
}

/**
 * Determine transaction type from explicit markers or description heuristics.
 * Never treats "credit card" bill payment as income.
 */
function detectType(rawDescription, explicitType = null) {
  if (explicitType === "income" || explicitType === "expense") {
    return explicitType;
  }

  const upper = (rawDescription || "").toUpperCase();
  if (/\/DR\/|\bUPI[-\s]?DR\b|\bNEFT[-\s]?DR\b|\bIMPS[-\s]?DR\b|\(DR\)/.test(upper)) {
    return "expense";
  }
  if (/\/CR\/|\bUPI[-\s]?CR\b|\bNEFT[-\s]?CR\b|\bIMPS[-\s]?CR\b|\(CR\)/.test(upper)) {
    return "income";
  }

  const lower = (rawDescription || "").toLowerCase();
  if (lower.includes("credit card")) {
    return "expense";
  }

  if (
    lower.includes("salary") ||
    lower.includes("credited") ||
    lower.includes("refund") ||
    lower.includes("interest") ||
    lower.includes("dividend") ||
    lower.includes("cashback") ||
    lower.includes("reimbursement") ||
    lower.includes("stipend") ||
    lower.includes("payroll")
  ) {
    return "income";
  }

  return "expense";
}

function normaliseRow(rawDescription, amountNumber, dateObj, explicitType = null) {
  const cleanDesc = String(rawDescription || "").replace(/\s+/g, " ").trim();
  const amount = Math.abs(Number(amountNumber) || 0);
  const dateOk = Boolean(dateObj instanceof Date && !isNaN(dateObj.getTime()));
  const amountOk = Number.isFinite(amount) && amount > 0;
  const merchant = detectMerchant(cleanDesc);
  const category = categorize(cleanDesc);
  const categoryOk = category !== "Review Needed";
  const merchantOk = merchant !== "Unknown";

  let finalType = detectType(cleanDesc, explicitType);
  if (!explicitType && category === "Income") {
    finalType = "income";
  }

  return {
    date: dateOk ? dateObj : new Date(),
    amount: amountOk ? Number(amount.toFixed(2)) : 0,
    type: finalType,
    rawDescription: cleanDesc,
    merchant,
    category,
    confidence: calcConfidence({ dateOk, amountOk, merchantOk, categoryOk }),
  };
}

// ── Date parsing (Indian DD/MM/YYYY & DD/MM/YY prioritized before US MM/DD/YYYY) ──

const MONTHS = {
  jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
  jul: 6, aug: 7, sep: 8, sept: 8, oct: 9, nov: 10, dec: 11,
};

function expandYear(yStr) {
  const y = parseInt(yStr, 10);
  if (yStr.length === 2) return y >= 70 ? 1900 + y : 2000 + y;
  return y;
}

function makeValidDate(year, monthIdx, day) {
  if (monthIdx < 0 || monthIdx > 11 || day < 1 || day > 31) return null;
  const d = new Date(year, monthIdx, day);
  if (
    isNaN(d.getTime()) ||
    d.getFullYear() !== year ||
    d.getMonth() !== monthIdx ||
    d.getDate() !== day
  ) {
    return null;
  }
  return d;
}

function parseDate(raw) {
  if (!raw && raw !== 0) return null;
  if (raw instanceof Date) {
    return isNaN(raw.getTime()) ? null : raw;
  }

  // Excel serial number (days since 1899-12-30)
  if (typeof raw === "number" && raw > 20000 && raw < 80000) {
    const d = new Date(Math.round((raw - 25569) * 86400 * 1000));
    return isNaN(d.getTime()) ? null : d;
  }

  const str = String(raw).trim();
  if (!str) return null;

  if (/^\d{5}(\.\d+)?$/.test(str)) {
    const serial = parseFloat(str);
    if (serial > 20000 && serial < 80000) {
      const d = new Date(Math.round((serial - 25569) * 86400 * 1000));
      if (!isNaN(d.getTime())) return d;
    }
  }

  // YYYY-MM-DD or YYYY/MM/DD (with optional time)
  const ymd = str.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})(?:[T\s].*)?$/);
  if (ymd) {
    const d = makeValidDate(parseInt(ymd[1], 10), parseInt(ymd[2], 10) - 1, parseInt(ymd[3], 10));
    if (d) return d;
  }

  // DD/MM/YYYY, DD-MM-YYYY, DD/MM/YY, DD-MM-YY
  const dmy = str.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})(?:\s.*)?$/);
  if (dmy) {
    const p1 = parseInt(dmy[1], 10);
    const p2 = parseInt(dmy[2], 10);
    const yr = expandYear(dmy[3]);
    // Prefer DD/MM unless p2 > 12 (then MM/DD)
    if (p2 >= 1 && p2 <= 12) {
      const d = makeValidDate(yr, p2 - 1, p1);
      if (d) return d;
    }
    if (p1 >= 1 && p1 <= 12) {
      const d = makeValidDate(yr, p1 - 1, p2);
      if (d) return d;
    }
  }

  // DD Mon YYYY / DD-Mon-YYYY / DDMonYY
  const dmon = str.match(/^(\d{1,2})[\s\-\/]?([A-Za-z]{3,4})[\s\-\/]?(\d{2,4})$/);
  if (dmon) {
    const monthIdx = MONTHS[dmon[2].toLowerCase()];
    if (monthIdx !== undefined) {
      const d = makeValidDate(expandYear(dmon[3]), monthIdx, parseInt(dmon[1], 10));
      if (d) return d;
    }
  }

  // Fallback native parse
  const native = new Date(str);
  return isNaN(native.getTime()) ? null : native;
}

// ── Shared tabular row extractor (CSV & XLSX) ────────────────────────────────

function normalizeHeaderKey(k) {
  return String(k || "")
    .replace(/^\uFEFF/, "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

function findColumnKey(normalizedKeys, aliases) {
  for (const alias of aliases) {
    const exact = normalizedKeys.find((k) => k === alias);
    if (exact) return exact;
  }
  for (const alias of aliases) {
    const partial = normalizedKeys.find((k) => k.includes(alias));
    if (partial) return partial;
  }
  return null;
}

function isHeaderRowValues(cells) {
  const joined = cells.map((c) => normalizeHeaderKey(c)).filter(Boolean);
  if (joined.length < 2) return false;
  const hasDate = joined.some((h) => h.includes("date"));
  const hasDesc = joined.some((h) =>
    ["description", "narration", "particulars", "remarks", "merchant", "details"].some((w) =>
      h.includes(w)
    )
  );
  const hasAmt = joined.some((h) =>
    ["amount", "debit", "credit", "withdrawal", "deposit", "value"].some((w) =>
      h.includes(w)
    )
  );
  return hasDate && (hasDesc || hasAmt);
}

function extractRowObject(rawRow) {
  const cleanRow = {};
  for (const [k, v] of Object.entries(rawRow)) {
    const nk = normalizeHeaderKey(k);
    if (nk) cleanRow[nk] = v;
  }

  const keys = Object.keys(cleanRow);
  const dateKey = findColumnKey(keys, [
    "transaction date", "txn date", "date", "value date", "posting date",
  ]);
  const descKey = findColumnKey(keys, [
    "narration", "description", "particulars", "transaction remarks", "remarks", "merchant", "details",
  ]);
  const debitKey = findColumnKey(keys, [
    "debit amount", "withdrawal amt.", "withdrawal amt", "withdrawals", "withdrawal", "debit", "dr",
  ]);
  const creditKey = findColumnKey(keys, [
    "credit amount", "deposit amt.", "deposit amt", "deposits", "deposit", "credit", "cr",
  ]);
  const amountKey = findColumnKey(keys, [
    "amount", "txn amount", "transaction amount", "value",
  ]);
  const typeKey = findColumnKey(keys, ["dr/cr", "cr/dr", "type", "txn type"]);

  const rawDesc = descKey ? String(cleanRow[descKey] ?? "").trim() : "";
  const rawDate = dateKey ? cleanRow[dateKey] : "";
  const parsedDate = parseDate(rawDate);

  if (SUMMARY_LINE_RE.test(rawDesc)) return null;

  let amount = 0;
  let explicitType = null;

  if (debitKey || creditKey) {
    const dAmt = debitKey ? parseAmountCell(cleanRow[debitKey]) : { value: 0 };
    const cAmt = creditKey ? parseAmountCell(cleanRow[creditKey]) : { value: 0 };

    if (dAmt.value > 0 && cAmt.value === 0) {
      amount = dAmt.value;
      explicitType = "expense";
    } else if (cAmt.value > 0 && dAmt.value === 0) {
      amount = cAmt.value;
      explicitType = "income";
    } else if (dAmt.value > 0) {
      amount = dAmt.value;
      explicitType = "expense";
    } else if (cAmt.value > 0) {
      amount = cAmt.value;
      explicitType = "income";
    }
  }

  if (amount === 0 && amountKey) {
    const aCell = parseAmountCell(cleanRow[amountKey]);
    amount = aCell.value;
    if (aCell.marker) explicitType = aCell.marker;
  }

  if (typeKey && cleanRow[typeKey]) {
    const tVal = String(cleanRow[typeKey]).trim().toUpperCase();
    if (["CR", "C", "CREDIT", "INCOME", "DEPOSIT"].includes(tVal)) {
      explicitType = "income";
    } else if (["DR", "D", "DEBIT", "EXPENSE", "WITHDRAWAL"].includes(tVal)) {
      explicitType = "expense";
    }
  }

  if (!rawDesc && amount === 0) return null;
  if (amount <= 0) return null;

  return normaliseRow(rawDesc, amount, parsedDate, explicitType);
}

// ── CSV Parser ────────────────────────────────────────────────────────────────

async function parseCSV(filePath) {
  const csvParser = require("csv-parser");
  const rawContent = fs.readFileSync(filePath, "utf8").replace(/^\uFEFF/, "");
  const lines = rawContent.split(/\r?\n/);

  // Skip bank statement metadata lines before the actual header row
  let headerIdx = 0;
  for (let i = 0; i < Math.min(lines.length, 40); i++) {
    const cells = lines[i].split(",").map((c) => c.replace(/^"|"$/g, ""));
    if (isHeaderRowValues(cells)) {
      headerIdx = i;
      break;
    }
  }

  const slicedCsv = lines.slice(headerIdx).join("\n");

  return new Promise((resolve, reject) => {
    const results = [];
    Readable.from([slicedCsv])
      .pipe(csvParser())
      .on("data", (row) => {
        const tx = extractRowObject(row);
        if (tx) results.push(tx);
      })
      .on("end", () => resolve(results))
      .on("error", reject);
  });
}

// ── XLSX / XLS Parser ─────────────────────────────────────────────────────────

function parseXLSX(filePath) {
  const XLSX = require("xlsx");
  const workbook = XLSX.readFile(filePath, { cellDates: true });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const matrix = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: "", raw: true });

  if (!matrix || matrix.length === 0) return [];

  let headerIdx = 0;
  for (let i = 0; i < Math.min(matrix.length, 40); i++) {
    if (Array.isArray(matrix[i]) && isHeaderRowValues(matrix[i])) {
      headerIdx = i;
      break;
    }
  }

  const headers = matrix[headerIdx].map((h) => String(h ?? "").trim());
  const results = [];

  for (let r = headerIdx + 1; r < matrix.length; r++) {
    const rowArr = matrix[r];
    if (!Array.isArray(rowArr)) continue;
    const rowObj = {};
    headers.forEach((h, idx) => {
      if (h) rowObj[h] = rowArr[idx] ?? "";
    });
    const tx = extractRowObject(rowObj);
    if (tx) results.push(tx);
  }

  return results;
}

// ── PDF Parser ────────────────────────────────────────────────────────────────

async function parsePDF(filePath, password) {
  const pdfjsLib = require("pdfjs-dist/legacy/build/pdf.js");
  pdfjsLib.GlobalWorkerOptions.workerSrc = "";

  const buffer = fs.readFileSync(filePath);

  return new Promise((resolve, reject) => {
    const loadingTask = pdfjsLib.getDocument({
      data: new Uint8Array(buffer),
      password: password || "",
      useWorkerFetch: false,
      isEvalSupported: false,
    });

    loadingTask.onPassword = (_updateCallback, reason) => {
      const e = new Error(
        "This PDF is password-protected. Please provide the document password."
      );
      e.code = "PDF_PASSWORD_REQUIRED";
      e.incorrectPassword = reason === 2;
      reject(e);
    };

    loadingTask.promise
      .then(async (pdfDocument) => {
        let fullText = "";
        const pagesItems = [];

        for (let i = 1; i <= pdfDocument.numPages; i++) {
          const page = await pdfDocument.getPage(i);
          const content = await page.getTextContent();

          const Y_TOL = 3;
          const items = content.items
            .filter((it) => it.str && it.str.trim())
            .map((it) => ({
              str: it.str,
              x: it.transform ? it.transform[4] : 0,
              y: it.transform ? it.transform[5] : 0,
              w: it.width || 0,
            }));
          pagesItems.push(items);

          const rows = [];
          for (const item of items) {
            const row = rows.find((r) => Math.abs(r.y - item.y) <= Y_TOL);
            if (row) row.items.push(item);
            else rows.push({ y: item.y, items: [item] });
          }

          rows.sort((a, b) => b.y - a.y);

          const pageLines = rows.map((row) => {
            row.items.sort((a, b) => a.x - b.x);
            return row.items.map((it) => it.str).join("  ");
          });

          fullText += pageLines.join("\n") + "\n";
        }

        const columnar = extractColumnarTransactions(pagesItems);
        resolve(columnar.length ? columnar : extractTransactionsFromText(fullText));
      })
      .catch((err) => {
        if (
          err.name === "PasswordException" ||
          (err.message || "").toLowerCase().includes("no password") ||
          (err.message || "").toLowerCase().includes("bad user password")
        ) {
          const e = new Error(
            "This PDF is password-protected. Please provide the document password."
          );
          e.code = "PDF_PASSWORD_REQUIRED";
          reject(e);
        } else {
          reject(err);
        }
      });
  });
}

function extractColumnarTransactions(pagesItems) {
  const results = [];
  const AMT = /^[\d,]+\.\d{2}$/;
  const FOOTER = /computer[-\s]?generated|maintained in the bank|^Page\s+\d+|signature/i;
  let cols = null;

  for (const items of pagesItems) {
    const find = (label) =>
      items.find((it) => it.str.trim().toLowerCase() === label);
    const hDebit = find("debit");
    const hCredit = find("credit");
    const hBalance = find("balance");
    const hDesc = find("description");
    const hSr = find("sr no");

    if (hDebit && hCredit && hBalance && hDesc && hSr) {
      cols = {
        descX: hDesc.x - 2,
        debitR: hDebit.x + hDebit.w,
        creditR: hCredit.x + hCredit.w,
        balanceX: hBalance.x - 12,
        descMaxX: (find("cheque number") || hDebit).x - 2,
        headerY: hSr.y,
      };
    }
    if (!cols) continue;

    const anchors = items
      .filter(
        (it) =>
          /^\d+$/.test(it.str.trim()) &&
          it.x < cols.descX - 60 &&
          it.y < cols.headerY - 2
      )
      .map((it) => ({ y: it.y, frags: [] }))
      .sort((a, b) => b.y - a.y);
    if (!anchors.length) continue;

    for (const it of items) {
      if (it.x < cols.descX || it.x >= cols.descMaxX) continue;
      if (it.y >= cols.headerY - 2 || FOOTER.test(it.str)) continue;
      let best = null;
      let bestD = Infinity;
      for (const a of anchors) {
        const d = Math.abs(a.y - it.y);
        if (d < bestD) {
          best = a;
          bestD = d;
        }
      }
      if (best && bestD <= 15) best.frags.push(it);
    }

    for (const a of anchors) {
      const rowItems = items.filter((it) => Math.abs(it.y - a.y) <= 3);

      const dateItems = rowItems
        .filter((it) => it.x > 55 && it.x < 125)
        .sort((p, q) => p.x - q.x)
        .map((it) => it.str.trim());
      const parsedDate = parseDate(dateItems.join(" "));

      let amount = 0;
      let type = null;
      for (const it of rowItems) {
        if (!AMT.test(it.str.trim()) || it.x >= cols.balanceX) continue;
        const right = it.x + it.w;
        const isDebit =
          Math.abs(right - cols.debitR) <= Math.abs(right - cols.creditR);
        amount = parseFloat(it.str.replace(/,/g, ""));
        type = isDebit ? "expense" : "income";
      }
      if (!amount || !type) continue;

      const lines = [];
      for (const f of a.frags.sort((p, q) => q.y - p.y || p.x - q.x)) {
        const line = lines.find((l) => Math.abs(l.y - f.y) <= 1.5);
        if (line) line.parts.push(f);
        else lines.push({ y: f.y, parts: [f] });
      }
      const rawDesc = lines
        .sort((p, q) => q.y - p.y)
        .map((l) => l.parts.sort((p, q) => p.x - q.x).map((f) => f.str).join(""))
        .join("")
        .trim();
      if (!rawDesc) continue;

      const merchant = detectMerchant(rawDesc);
      const category = categorize(rawDesc);
      results.push({
        date: parsedDate || new Date(),
        amount,
        type,
        rawDescription: rawDesc,
        merchant,
        category,
        confidence: calcConfidence({
          dateOk: !!parsedDate,
          amountOk: true,
          merchantOk: merchant !== "Unknown",
          categoryOk: category !== "Review Needed",
        }),
      });
    }
  }

  return results;
}

function extractTransactionsFromText(text) {
  const results = [];
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);

  const DATE_LINE_RE =
    /^(\d{4}[\/\-]\d{1,2}[\/\-]\d{1,2}|\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}|\d{1,2}[\s\-][A-Za-z]{3}[\s\-]\d{2,4})/;
  const AMOUNT_RE = /([\d,]+\.\d{2})(?:\s*(Cr|Dr)\.?)?/gi;

  let pendingDateLine = null;

  for (const rawLine of lines) {
    if (SUMMARY_LINE_RE.test(rawLine)) {
      pendingDateLine = null;
      continue;
    }

    let line = rawLine;
    let dateMatch = line.match(DATE_LINE_RE);

    if (!dateMatch) {
      if (pendingDateLine && /[\d,]+\.\d{2}/.test(line)) {
        line = `${pendingDateLine}  ${line}`;
        dateMatch = line.match(DATE_LINE_RE);
        pendingDateLine = null;
      } else {
        // Continuation line of previous transaction's narration
        if (
          results.length > 0 &&
          !/[\d,]+\.\d{2}/.test(line) &&
          !/^(page\s+\d+|statement|date\s+particulars|opening|closing)/i.test(line) &&
          line.length < 120
        ) {
          const prev = results[results.length - 1];
          prev.rawDescription = `${prev.rawDescription} ${line}`.replace(/\s+/g, " ").trim();
          prev.merchant = detectMerchant(prev.rawDescription);
          const newCat = categorize(prev.rawDescription);
          if (prev.category === "Review Needed" && newCat !== "Review Needed") {
            prev.category = newCat;
          }
        }
        continue;
      }
    }

    const parsedDate = parseDate(dateMatch[0]);
    if (!parsedDate) continue;

    const matches = [...line.matchAll(AMOUNT_RE)];
    const allAmounts = matches
      .map((m) => ({
        value: parseFloat(m[1].replace(/,/g, "")),
        marker: m[2] ? (m[2].toLowerCase() === "cr" ? "income" : "expense") : null,
        index: m.index,
      }))
      .filter((a) => Number.isFinite(a.value) && a.value > 0);

    if (allAmounts.length === 0) {
      // Line has a date + description, amounts may be on the next line
      pendingDateLine = line;
      continue;
    }
    pendingDateLine = null;

    // If 2+ non-zero amounts exist, last is typically running balance and second-to-last is txn amount.
    // If only 1 non-zero amount exists, use it directly.
    const txAmountObj =
      allAmounts.length >= 2 ? allAmounts[allAmounts.length - 2] : allAmounts[0];
    const txAmount = txAmountObj.value;

    const afterDate = line.slice(dateMatch[0].length).trim();
    const firstAmtIdx = afterDate.search(/[\d,]+\.\d{2}/);
    const rawDesc =
      firstAmtIdx > 0 ? afterDate.slice(0, firstAmtIdx).trim() : afterDate.trim();

    if (!rawDesc || SUMMARY_LINE_RE.test(rawDesc)) continue;

    const tx = normaliseRow(rawDesc, txAmount, parsedDate, txAmountObj.marker);
    results.push(tx);
  }

  return results;
}

// ── Main dispatcher ───────────────────────────────────────────────────────────

async function parseStatement(filePath, mimeType, originalName, password) {
  const ext = path.extname(originalName || "").toLowerCase();
  let passwordRequired = false;

  try {
    let transactions = [];

    if (mimeType === "application/pdf" || ext === ".pdf") {
      transactions = await parsePDF(filePath, password);
    } else if (
      mimeType === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
      mimeType === "application/vnd.ms-excel" ||
      ext === ".xlsx" ||
      ext === ".xls"
    ) {
      transactions = parseXLSX(filePath);
    } else {
      transactions = await parseCSV(filePath);
    }

    return transactions.filter((t) => t.amount > 0);
  } catch (err) {
    if (err.code === "PDF_PASSWORD_REQUIRED") {
      passwordRequired = true;
    }
    throw err;
  } finally {
    if (!passwordRequired) {
      try {
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      } catch (cleanupErr) {
        console.warn("[statementParser] Failed to delete temp file:", cleanupErr.message);
      }
    }
  }
}

module.exports = {
  parseStatement,
  parseDate,
  parseAmountCell,
  extractTransactionsFromText,
  parseCSV,
  parseXLSX,
};
