/**
 * statementParser.js
 *
 * Dispatches to the correct sub-parser based on file extension/MIME type.
 * All parsers return a normalized array of transaction objects:
 *
 * {
 *   date:           Date,
 *   amount:         Number,
 *   type:           "income" | "expense",
 *   rawDescription: String,   // full bank text
 *   merchant:       String,   // clean merchant name
 *   category:       String,   // from categorizer
 *   confidence:     Number,   // 0–1
 * }
 */

const fs = require("fs");
const path = require("path");
const categorize = require("../utils/categorizer");
const { detectMerchant } = require("./merchantDetector");

// ── Confidence helpers ─────────────────────────────────────────────────────────

/**
 * Calculate a 0–1 confidence score from parsing signals.
 */
function calcConfidence({ dateOk, amountOk, merchantOk, categoryOk }) {
  return (
    (dateOk ? 0.25 : 0) +
    (amountOk ? 0.25 : 0) +
    (merchantOk ? 0.25 : 0) +
    (categoryOk ? 0.25 : 0)
  );
}

/**
 * Determine transaction type from amount sign or credit/debit hints.
 */
function detectType(amount, rawDescription) {
  if (amount < 0) return "expense";

  const lower = (rawDescription || "").toLowerCase();
  if (
    lower.includes("salary") ||
    lower.includes("credit") ||
    lower.includes("refund") ||
    lower.includes("interest") ||
    lower.includes("dividend") ||
    lower.includes("cashback")
  ) {
    return "income";
  }
  return "expense";
}

/**
 * Normalise a single raw parsed row into the standard output shape.
 */
function normaliseRow(rawDescription, amountRaw, dateRaw) {
  const amount = Math.abs(parseFloat(String(amountRaw).replace(/[₹,\s]/g, "")));
  const dateOk = Boolean(dateRaw && !isNaN(new Date(dateRaw).getTime()));
  const amountOk = !isNaN(amount) && amount > 0;
  const merchant = detectMerchant(rawDescription);
  const category = categorize(rawDescription);
  const categoryOk = category !== "Review Needed";
  const merchantOk = merchant !== "Unknown";

  const type = detectType(
    parseFloat(String(amountRaw).replace(/[₹,\s]/g, "")),
    rawDescription
  );

  // Override type to income if category says so
  const finalType =
    category === "Income" ? "income" : type;

  return {
    date: dateOk ? new Date(dateRaw) : new Date(),
    amount: amountOk ? amount : 0,
    type: finalType,
    rawDescription: (rawDescription || "").trim(),
    merchant,
    category,
    confidence: calcConfidence({ dateOk, amountOk, merchantOk, categoryOk }),
  };
}

// ── Date parsing helper ───────────────────────────────────────────────────────
const DATE_FORMATS = [
  // DD/MM/YYYY or DD-MM-YYYY
  /^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/,
  // YYYY-MM-DD
  /^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})$/,
  // DD MMM YYYY e.g. "01 Jan 2026"
  /^(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})$/,
  // DDMonYYYY e.g. "01Jan2026"
  /^(\d{2})([A-Za-z]{3})(\d{4})$/,
];

function parseDate(raw) {
  if (!raw) return null;
  const str = String(raw).trim();

  // Try native parse first (handles ISO and many others)
  const native = new Date(str);
  if (!isNaN(native.getTime())) return native;

  // Try DD/MM/YYYY
  const ddmm = str.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (ddmm) {
    const d = new Date(`${ddmm[3]}-${ddmm[2].padStart(2, "0")}-${ddmm[1].padStart(2, "0")}`);
    if (!isNaN(d.getTime())) return d;
  }

  // Try DD Mon YYYY
  const ddmon = str.match(/^(\d{1,2})[\/\-\s]([A-Za-z]{3})[\/\-\s](\d{4})$/);
  if (ddmon) {
    const d = new Date(`${ddmon[1]} ${ddmon[2]} ${ddmon[3]}`);
    if (!isNaN(d.getTime())) return d;
  }

  return null;
}

// ── CSV Parser ────────────────────────────────────────────────────────────────

async function parseCSV(filePath) {
  return new Promise((resolve, reject) => {
    const csvParser = require("csv-parser");
    const results = [];

    fs.createReadStream(filePath)
      .pipe(csvParser())
      .on("data", (row) => {
        // Flexible column name aliases
        const rawDesc =
          row["Description"] || row["Narration"] || row["Merchant"] ||
          row["NARRATION"] || row["DESCRIPTION"] || row["Particulars"] ||
          row["particulars"] || "";

        const amountRaw =
          row["Amount"] || row["Debit Amount"] || row["Credit Amount"] ||
          row["AMOUNT"] || row["Debit"] || row["Credit"] ||
          row["Value"] || row["WITHDRAWAL AMT."] || row["DEPOSIT AMT."] || "0";

        const dateRaw =
          row["Date"] || row["Transaction Date"] || row["Txn Date"] ||
          row["DATE"] || row["VALUE DATE"] || row["Posting Date"] || "";

        const parsed = parseDate(dateRaw);
        const tx = normaliseRow(rawDesc, amountRaw, parsed);

        // Skip completely empty rows
        if (!rawDesc && tx.amount === 0) return;
        results.push(tx);
      })
      .on("end", () => resolve(results))
      .on("error", reject);
  });
}

// ── XLSX Parser ───────────────────────────────────────────────────────────────

function parseXLSX(filePath) {
  const XLSX = require("xlsx");
  const workbook = XLSX.readFile(filePath);
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json(sheet, { defval: "" });

  const results = [];

  for (const row of rows) {
    const keys = Object.keys(row).map((k) => k.toLowerCase());

    const getCol = (...candidates) => {
      for (const c of candidates) {
        const found = Object.keys(row).find((k) =>
          k.toLowerCase().includes(c.toLowerCase())
        );
        if (found && row[found] !== "") return String(row[found]);
      }
      return "";
    };

    const rawDesc = getCol("description", "narration", "particulars", "merchant", "remarks");
    const amountRaw = getCol("amount", "debit", "withdrawal", "credit", "deposit", "value");
    const dateRaw = getCol("date", "txn date", "transaction date", "value date", "posting");

    if (!rawDesc && !amountRaw) continue; // skip empty rows

    const parsed = parseDate(dateRaw);
    const tx = normaliseRow(rawDesc, amountRaw, parsed);
    results.push(tx);
  }

  return results;
}

// ── PDF Parser ────────────────────────────────────────────────────────────────

async function parsePDF(filePath, password) {
  // Use pdfjs-dist v3 (legacy CJS build) for reliable password-protected PDF support.
  // pdf-parse v1.1.1 does not reliably forward the password option to pdfjs,
  // so we call pdfjs-dist ourselves and handle the onPassword callback explicitly.
  const pdfjsLib = require("pdfjs-dist/legacy/build/pdf.js");

  // In Node.js there is no worker thread — disable it to avoid warnings.
  pdfjsLib.GlobalWorkerOptions.workerSrc = "";

  const buffer = fs.readFileSync(filePath);

  return new Promise((resolve, reject) => {
    const loadingTask = pdfjsLib.getDocument({
      data: new Uint8Array(buffer),
      // Pass password upfront; pdfjs will also call onPassword if it is wrong/missing
      password: password || "",
      // Suppress worker in Node environment
      useWorkerFetch: false,
      isEvalSupported: false,
    });

    // onPassword is called by pdfjs when the PDF requires a password.
    // reason === 1  →  NEED_PASSWORD   (no password supplied)
    // reason === 2  →  INCORRECT_PASSWORD (password was wrong)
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

          // ── Position-aware row reconstruction ──────────────────────────
          // Bank statements are tabular. pdfjs returns each word/cell as a
          // separate item with an (x, y) transform. Naive join(" ") mixes
          // up columns. Group items by Y (row) and sort by X (column) so
          // rows come out in the correct left-to-right reading order.
          const Y_TOL = 3; // pts — items within 3pt share the same row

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

          // PDF Y-axis is bottom-up → sort descending for top-to-bottom reading
          rows.sort((a, b) => b.y - a.y);

          const pageLines = rows.map((row) => {
            row.items.sort((a, b) => a.x - b.x);
            return row.items.map((it) => it.str).join("  ");
          });

          fullText += pageLines.join("\n") + "\n";
        }

        // Debug: log first 800 chars so we can tune the parser if needed
        console.log("[parsePDF] Raw text preview:\n" + fullText.slice(0, 800));

        // Columnar statements (Bank of Baroda etc.: Sr no | Date | Value date |
        // Description | Cheque | Debit | Credit | Balance) need geometry-based
        // parsing; fall back to the line-based parser when that doesn't apply.
        const columnar = extractColumnarTransactions(pagesItems);
        resolve(columnar.length ? columnar : extractTransactionsFromText(fullText));
      })
      .catch((err) => {
        // Only catch genuine password errors — not unrelated parsing errors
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


/**
 * Geometry-based parser for statements with separate Debit / Credit columns
 * and a leading "Sr no" column (Bank of Baroda, and similar layouts).
 *
 * - Each transaction is anchored by its serial number in the first column.
 * - Description text that wraps above/below the anchor row is attached to the
 *   nearest anchor and concatenated.
 * - Income vs expense comes from WHICH column (Debit/Credit) holds the amount.
 *
 * @param {Array<Array<{str,x,y,w}>>} pagesItems  text items per page
 * @returns {Array} normalised transactions (empty if layout not recognised)
 */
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
        // description wraps stay left of the cheque / debit columns
        descMaxX: (find("cheque number") || hDebit).x - 2,
        headerY: hSr.y,
      };
    }
    if (!cols) continue; // not a columnar statement (yet)

    // Anchors: serial numbers in the first column, below the header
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

    // Attach description fragments to the nearest anchor row
    for (const it of items) {
      if (it.x < cols.descX || it.x >= cols.descMaxX) continue;
      if (it.y >= cols.headerY - 2 || FOOTER.test(it.str)) continue;
      let best = null;
      let bestD = Infinity;
      for (const a of anchors) {
        const d = Math.abs(a.y - it.y);
        if (d < bestD) { best = a; bestD = d; }
      }
      if (best && bestD <= 15) best.frags.push(it);
    }

    for (const a of anchors) {
      const rowItems = items.filter((it) => Math.abs(it.y - a.y) <= 3);

      // Transaction date = the date in the first date column (before value date)
      const dateItems = rowItems
        .filter((it) => it.x > 55 && it.x < 125)
        .sort((p, q) => p.x - q.x)
        .map((it) => it.str.trim());
      const parsedDate = parseDate(dateItems.join(" "));

      // Amount: numeric item in the Debit or Credit column ("-" = empty)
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

      // Join wrapped description lines top→bottom, left→right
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

/**
 * Parser for Indian bank statement layouts (Axis / SBI / HDFC / ICICI etc.).
 *
 * Column order on each transaction row:
 *   Date | Particulars | Instrument# | Withdraw (DR) | Deposit (CR) | Balance
 *
 * Rules:
 *   1. Last decimal amount on the line = running BALANCE → always skip it.
 *   2. Second-to-last decimal amount   = actual transaction (withdraw or deposit).
 *   3. Type resolved by (in priority order):
 *        a. UPI/DR or UPI/CR in the description
 *        b. Description keyword heuristic (salary, refund, etc.)
 */
function extractTransactionsFromText(text) {
  const results = [];
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);

  const DATE_LINE_RE = /^(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}|\d{1,2}\s+[A-Za-z]{3}\s+\d{4})/;
  const AMOUNT_RE = /[\d,]+\.\d{2}/g;

  for (const line of lines) {
    if (!DATE_LINE_RE.test(line)) continue;

    const dateMatch = line.match(DATE_LINE_RE);
    const parsedDate = parseDate(dateMatch[0]);

    // Collect ALL decimal amounts with their positions
    const allAmounts = [...line.matchAll(AMOUNT_RE)].map((m) => ({
      value: parseFloat(m[0].replace(/,/g, "")),
      index: m.index,
    }));

    // Need at least 2 amounts: [txn_amount, running_balance]
    if (allAmounts.length < 2) continue;

    // Last amount = running balance → skip it
    // Second-to-last = actual withdraw or deposit amount
    const txAmount = allAmounts[allAmounts.length - 2].value;
    if (!txAmount || txAmount <= 0) continue;

    // Description: everything between the date and the first decimal amount
    const afterDate = line.slice(dateMatch[0].length).trim();
    const firstAmtIdx = afterDate.search(/[\d,]+\.\d{2}/);
    const rawDesc =
      firstAmtIdx > 0 ? afterDate.slice(0, firstAmtIdx).trim() : afterDate.trim();

    if (!rawDesc) continue;

    // Determine type from explicit DR / CR markers first
    const upper = rawDesc.toUpperCase();
    let txType;
    if (/\/DR\/|UPI[-\s]?DR|\bNEFT[-\s]?DR\b|\bIMPS[-\s]?DR\b/.test(upper)) {
      txType = "expense";
    } else if (/\/CR\/|UPI[-\s]?CR|\bNEFT[-\s]?CR\b|\bIMPS[-\s]?CR\b/.test(upper)) {
      txType = "income";
    } else {
      // Fall back to keyword heuristic (treats as expense by default)
      txType = detectType(-Math.abs(txAmount), rawDesc);
    }

    const merchant = detectMerchant(rawDesc);
    const category = categorize(rawDesc);
    // If the categorizer is confident it's Income, respect that
    const finalType = category === "Income" ? "income" : txType;

    results.push({
      date: parsedDate || new Date(),
      amount: txAmount,
      type: finalType,
      rawDescription: rawDesc,
      merchant,
      category,
      confidence: calcConfidence({
        dateOk: !!parsedDate,
        amountOk: txAmount > 0,
        merchantOk: merchant !== "Unknown",
        categoryOk: category !== "Review Needed",
      }),
    });
  }

  return results;
}

// ── Main dispatcher ───────────────────────────────────────────────────────────

/**
 * Parse an uploaded file and return normalised transaction array.
 * Always deletes the temp file after parsing (except on PDF_PASSWORD_REQUIRED
 * so the caller can retry with the correct password).
 *
 * @param {string} filePath      — path to uploaded temp file
 * @param {string} mimeType      — MIME type of the upload
 * @param {string} originalName  — original filename (used for extension detection)
 * @param {string} [password]    — optional PDF password
 * @returns {Promise<Array>}
 */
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
      // Default: CSV
      transactions = await parseCSV(filePath);
    }

    // Filter out rows with 0 amount (likely header echoes)
    return transactions.filter((t) => t.amount > 0);
  } catch (err) {
    if (err.code === "PDF_PASSWORD_REQUIRED") {
      passwordRequired = true;
    }
    throw err;
  } finally {
    // Clean up temp file — but NOT if we need a password retry
    if (!passwordRequired) {
      try {
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      } catch (cleanupErr) {
        console.warn("[statementParser] Failed to delete temp file:", cleanupErr.message);
      }
    }
  }
}

module.exports = { parseStatement };
