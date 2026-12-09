import { useState, useCallback, useRef } from "react";
import api from "../api/axios";
import {
  AlertIcon,
  CheckIcon,
  LockIcon,
  StatementsIcon,
  TrashIcon,
} from "./Icons";

const CATEGORIES = [
  "Food", "Travel", "Shopping", "Health", "Entertainment",
  "Utilities", "Finance", "Income", "Investment", "Other", "Review Needed",
];

function fmt(n) {
  return `₹${Number(n || 0).toLocaleString("en-IN")}`;
}

function getFileExt(filename) {
  return (filename || "").split(".").pop().toLowerCase();
}

function ConfidenceBadge({ value }) {
  const pct = Math.round((value || 0) * 100);
  const cls = pct >= 70 ? "badge-confidence" : "badge-low";
  return (
    <span className={`badge ${cls}`}>
      {pct >= 70 ? <CheckIcon size={12} /> : <AlertIcon size={12} />} {pct}%
    </span>
  );
}

function TypeBadge({ type }) {
  return (
    <span className={`badge badge-${type}`}>
      {type === "income" ? "Income" : "Expense"}
    </span>
  );
}

// ── Pagination ────────────────────────────────────────────────────────────────
function Pagination({ current, total, onChange }) {
  if (total <= 1) return null;
  return (
    <div className="pagination">
      <button
        className="page-btn"
        onClick={() => onChange(current - 1)}
        disabled={current === 1}
      >← Prev</button>

      {[...Array(total)].map((_, i) => (
        <button
          key={i}
          className={`page-btn ${current === i + 1 ? "active" : ""}`}
          onClick={() => onChange(i + 1)}
        >
          {i + 1}
        </button>
      ))}

      <button
        className="page-btn"
        onClick={() => onChange(current + 1)}
        disabled={current === total}
      >Next →</button>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────────────────────────────────────
function StatementUpload({ onImportSuccess }) {
  const [activeTab, setActiveTab] = useState("upload");

  // Upload tab state
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [parseProgress, setParseProgress] = useState(0);
  const [parseError, setParseError] = useState("");

  // PDF password state
  const [requiresPassword, setRequiresPassword] = useState(false);
  const [pdfPassword, setPdfPassword] = useState("");
  const [savedFileInfo, setSavedFileInfo] = useState(null); // { path, name, mime }

  // Preview tab state
  const [preview, setPreview] = useState([]);
  const [parseSummary, setParseSummary] = useState(null);
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState("");
  const [importResult, setImportResult] = useState(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const PER_PAGE = 8;

  // History tab state
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const dropRef = useRef(null);

  // ── File selection ──────────────────────────────────────────────────────────
  const applyFile = (f) => {
    if (!f) return;
    const ext = getFileExt(f.name);
    if (!["pdf", "csv", "xlsx", "xls"].includes(ext)) {
      setParseError("Unsupported file type. Please upload a PDF, CSV, or XLSX file.");
      return;
    }
    setParseError("");
    setFile(f);
    setPreview([]);
    setImportResult(null);
  };

  const handleFileChange = (e) => applyFile(e.target.files[0]);

  // Drag & Drop handlers
  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setDragging(true);
  }, []);
  const handleDragLeave = useCallback(() => setDragging(false), []);
  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    applyFile(e.dataTransfer.files[0]);
  }, []);

  // ── Parse ───────────────────────────────────────────────────────────────────
  const handleParse = async () => {
    if (!file) return;
    setParsing(true);
    setParseProgress(10);
    setParseError("");
    setRequiresPassword(false);
    setSavedFileInfo(null);

    // Animate progress bar during upload
    const timer = setInterval(() => {
      setParseProgress((p) => Math.min(p + 12, 88));
    }, 300);

    try {
      const formData = new FormData();
      formData.append("statement", file);

      const res = await api.post("/statements/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      clearInterval(timer);
      setParseProgress(100);

      setTimeout(() => {
        setPreview((res.data.transactions || []).map((t, idx) => ({ ...t, _rowId: idx })));
        setParseSummary(res.data.summary);
        setActiveTab("preview");
        setParsing(false);
        setParseProgress(0);
      }, 400);
    } catch (err) {
      clearInterval(timer);
      setParseProgress(0);
      setParsing(false);

      const data = err.response?.data || {};

      // Password-protected PDF
      if (data.requiresPassword) {
        setRequiresPassword(true);
        setSavedFileInfo({
          path: data.savedFilePath,
          name: data.savedFileName,
          mime: data.savedFileMime,
        });
        setParseError(""); // clear generic error — password UI takes over
        return;
      }

      setParseError(
        data.message || "Failed to parse file. Please check the format and try again."
      );
    }
  };

  // ── Retry with password (no re-upload) ─────────────────────────────────────
  const handleRetryWithPassword = async () => {
    if (!pdfPassword || !savedFileInfo) return;
    setParsing(true);
    setParseError("");

    const timer = setInterval(() => {
      setParseProgress((p) => Math.min(p + 15, 88));
    }, 250);

    try {
      const res = await api.post("/statements/retry-with-password", {
        savedFilePath: savedFileInfo.path,
        savedFileName: savedFileInfo.name,
        savedFileMime: savedFileInfo.mime,
        pdfPassword,
      });

      clearInterval(timer);
      setParseProgress(100);
      setRequiresPassword(false);
      setSavedFileInfo(null);
      setPdfPassword("");

      setTimeout(() => {
        setPreview((res.data.transactions || []).map((t, idx) => ({ ...t, _rowId: idx })));
        setParseSummary(res.data.summary);
        setActiveTab("preview");
        setParsing(false);
        setParseProgress(0);
      }, 400);
    } catch (err) {
      clearInterval(timer);
      setParseProgress(0);
      setParsing(false);

      const data = err.response?.data || {};

      if (data.requiresPassword) {
        // Wrong password — keep the form open
        setParseError("Incorrect password. Please try again.");
        return;
      }

      setParseError(data.message || "Failed to decrypt PDF.");
      setRequiresPassword(false);
    }
  };

  // ── Category & type edit in preview ─────────────────────────────────────────
  const handleCategoryChange = (rowId, newCat) => {
    setPreview((prev) =>
      prev.map((t) =>
        t._rowId === rowId
          ? {
              ...t,
              category: newCat,
              type: newCat === "Income" ? "income" : t.type,
            }
          : t
      )
    );
  };

  const handleToggleType = (rowId) => {
    setPreview((prev) =>
      prev.map((t) =>
        t._rowId === rowId
          ? {
              ...t,
              type: t.type === "income" ? "expense" : "income",
            }
          : t
      )
    );
  };

  // ── Import ──────────────────────────────────────────────────────────────────
  const handleImport = async () => {
    if (preview.length === 0) return;
    setImporting(true);
    setImportError("");

    try {
      const res = await api.post("/statements/import", {
        transactions: preview,
        fileName: file?.name || "statement",
        fileType: getFileExt(file?.name || "csv"),
      });

      setImportResult(res.data);

      // Refresh dashboard data
      if (onImportSuccess) onImportSuccess();
    } catch (err) {
      setImportError(
        err.response?.data?.message || "Import failed. Please try again."
      );
    } finally {
      setImporting(false);
    }
  };

  // ── History ─────────────────────────────────────────────────────────────────
  const loadHistory = async () => {
    setHistoryLoading(true);
    try {
      const res = await api.get("/statements/history");
      setHistory(res.data.history || []);
    } catch {
      setHistory([]);
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (tab === "history") loadHistory();
  };

  const handleDeleteBatch = async (id) => {
    if (!window.confirm("Delete this import batch and all its transactions? This cannot be undone.")) return;
    try {
      await api.delete(`/statements/${id}`);
      setHistory((h) => h.filter((b) => b._id !== id));
      if (onImportSuccess) onImportSuccess();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete batch.");
    }
  };

  // ── Reset for new import ────────────────────────────────────────────────────
  const reset = () => {
    setFile(null);
    setPreview([]);
    setParseSummary(null);
    setImportResult(null);
    setParseError("");
    setImportError("");
    setSearch("");
    setPage(1);
    setActiveTab("upload");
  };

  // ── Filtered & paginated preview ────────────────────────────────────────────
  const filtered = preview.filter((t) => {
    const q = search.toLowerCase();
    return (
      (t.merchant || "").toLowerCase().includes(q) ||
      (t.rawDescription || "").toLowerCase().includes(q) ||
      (t.category || "").toLowerCase().includes(q)
    );
  });
  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  // ═══════════════════════════════════════════════════════════════════════════
  // RENDER
  // ═══════════════════════════════════════════════════════════════════════════
  return (
    <div className="statement-card">
      <h2>Bank Statement Import</h2>
      <p className="sub-text">Upload PDF, CSV, or XLSX bank statements to extract and categorize transactions</p>

      {/* ── Tabs ── */}
      <div className="su-tabs">
        <button
          type="button"
          className={`su-tab ${activeTab === "upload" ? "active" : ""}`}
          onClick={() => handleTabChange("upload")}
        >
          Upload
        </button>
        <button
          type="button"
          className={`su-tab ${activeTab === "preview" ? "active" : ""}`}
          onClick={() => preview.length > 0 && handleTabChange("preview")}
          style={{ opacity: preview.length === 0 ? 0.45 : 1 }}
        >
          Preview {preview.length > 0 && `(${preview.length})`}
        </button>
        <button
          type="button"
          className={`su-tab ${activeTab === "history" ? "active" : ""}`}
          onClick={() => handleTabChange("history")}
        >
          History
        </button>
      </div>

      {/* ════════════════════════════════════════════════════════
          TAB 1: UPLOAD
          ════════════════════════════════════════════════════════ */}
      {activeTab === "upload" && (
        <div>
          {parseError && (
            <div className="error-banner">
              {parseError}
            </div>
          )}

          {/* ── Password-protected PDF prompt ── */}
          {requiresPassword && (
            <div style={{
              background: "var(--gold-soft)",
              border: "1px solid rgba(229, 192, 123, 0.32)",
              borderRadius: 14,
              padding: "18px 20px",
              marginBottom: 16,
            }}>
              <p style={{ color: "var(--gold)", fontWeight: 600, margin: "0 0 6px", fontSize: 14, display: "flex", alignItems: "center", gap: 6 }}>
                <LockIcon size={15} /> Password Protected PDF
              </p>
              <p style={{ color: "var(--muted)", fontSize: 13, margin: "0 0 14px" }}>
                Enter the document password to unlock and parse this statement.
              </p>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <input
                  type="password"
                  placeholder="Enter PDF password..."
                  value={pdfPassword}
                  onChange={(e) => setPdfPassword(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleRetryWithPassword()}
                  id="pdf-password-input"
                  className="field-input"
                  style={{ flex: 1, minWidth: 200 }}
                />
                <button
                  type="button"
                  className="parse-btn"
                  style={{ width: "auto", marginTop: 0, padding: "10px 20px" }}
                  onClick={handleRetryWithPassword}
                  disabled={!pdfPassword || parsing}
                  id="unlock-pdf-btn"
                >
                  {parsing ? "Unlocking..." : "Unlock & Parse"}
                </button>
              </div>
            </div>
          )}

          {/* Drop Zone */}
          <div
            ref={dropRef}
            className={`upload-zone ${dragging ? "dragging" : ""}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <input
              type="file"
              accept=".pdf,.csv,.xlsx,.xls"
              onChange={handleFileChange}
              id="statement-file-input"
            />
            <div className="upload-icon">
              <StatementsIcon size={22} />
            </div>
            <h3>Drag and drop your bank statement</h3>
            <p>or click to browse from your computer</p>
            <div className="upload-formats">
              <span className="format-badge">PDF</span>
              <span className="format-badge">CSV</span>
              <span className="format-badge">XLSX</span>
            </div>
            <p style={{ marginTop: 12, color: "var(--subtle)", fontSize: 12 }}>
              Supports SBI, HDFC, ICICI, Axis, Kotak, and Bank of Baroda statements (Max 10 MB)
            </p>
          </div>

          {/* File selected display */}
          {file && (
            <div className="file-selected">
              <span className="format-badge">{getFileExt(file.name).toUpperCase()}</span>
              <div className="file-info">
                <strong>{file.name}</strong>
                <small>{(file.size / 1024).toFixed(1)} KB</small>
              </div>
              <button type="button" className="file-remove-btn" onClick={() => setFile(null)}>
                Remove
              </button>
            </div>
          )}

          {/* Parse button */}
          <button
            type="button"
            className="parse-btn"
            onClick={handleParse}
            disabled={!file || parsing}
            id="parse-statement-btn"
          >
            {parsing ? "Parsing Statement..." : "Parse Statement"}
          </button>

          {/* Progress bar */}
          {parsing && (
            <>
              <div className="parse-progress-wrap">
                <div
                  className="parse-progress-bar"
                  style={{ width: `${parseProgress}%` }}
                />
              </div>
              <p className="parse-status-text">
                Extracting transactions · Detecting merchants · Categorizing...
              </p>
            </>
          )}
        </div>
      )}

      {/* ════════════════════════════════════════════════════════
          TAB 2: PREVIEW & IMPORT
          ════════════════════════════════════════════════════════ */}
      {activeTab === "preview" && (
        <div>
          {/* Import Success State */}
          {importResult ? (
            <div className="import-success">
              <h3>Import Complete</h3>
              <p>Your transactions have been saved and the dashboard has been updated.</p>

              <div className="import-stats">
                <div className="is-card green">
                  <div className="is-label">IMPORTED</div>
                  <div className="is-value">{importResult.imported}</div>
                </div>
                <div className="is-card amber">
                  <div className="is-label">DUPLICATES SKIPPED</div>
                  <div className="is-value">{importResult.skipped}</div>
                </div>
                <div className="is-card blue">
                  <div className="is-label">TOTAL INCOME</div>
                  <div className="is-value" style={{ fontSize: 16 }}>
                    {fmt(importResult.summary?.totalIncome)}
                  </div>
                </div>
                <div className="is-card red">
                  <div className="is-label">TOTAL EXPENSES</div>
                  <div className="is-value" style={{ fontSize: 16 }}>
                    {fmt(importResult.summary?.totalExpense)}
                  </div>
                </div>
              </div>

              {importResult.summary?.topCategory && (
                <p style={{ color: "var(--mauve)", fontSize: 13 }}>
                  Top Category: <strong>{importResult.summary.topCategory}</strong>
                </p>
              )}

              {/* Spending Insights */}
              {importResult.insights && importResult.insights.length > 0 && (
                <div className="insights-section">
                  <h4>SPENDING INSIGHTS</h4>
                  {importResult.insights.map((insight, i) => (
                    <div
                      key={i}
                      className="insight-card"
                      dangerouslySetInnerHTML={{ __html: insight }}
                    />
                  ))}
                </div>
              )}

              <button type="button" className="import-again-btn" onClick={reset}>
                Import Another Statement
              </button>
            </div>
          ) : (
            <>
              {/* Preview Summary Cards */}
              {parseSummary && (
                <div className="preview-summary">
                  <div className="ps-card">
                    <div className="ps-label">TOTAL PARSED</div>
                    <div className="ps-value">{parseSummary.total}</div>
                  </div>
                  <div className="ps-card income">
                    <div className="ps-label">INCOME</div>
                    <div className="ps-value">{fmt(parseSummary.totalIncome)}</div>
                  </div>
                  <div className="ps-card expense">
                    <div className="ps-label">EXPENSES</div>
                    <div className="ps-value">{fmt(parseSummary.totalExpense)}</div>
                  </div>
                  <div className="ps-card review">
                    <div className="ps-label">REVIEW NEEDED</div>
                    <div className="ps-value">{parseSummary.reviewNeeded}</div>
                  </div>
                </div>
              )}

              {importError && (
                <div className="error-banner">{importError}</div>
              )}

              {/* Search + Import button */}
              <div className="preview-actions">
                <input
                  type="text"
                  placeholder="Search merchant, description or category..."
                  value={search}
                  className="preview-search"
                  onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                />
                <button
                  type="button"
                  className="import-btn"
                  onClick={handleImport}
                  disabled={importing || preview.length === 0}
                  id="import-all-btn"
                >
                  {importing ? "Importing..." : `Import All (${preview.length})`}
                </button>
              </div>

              {/* Preview Table */}
              <div className="preview-table-wrap">
                <table className="preview-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Merchant</th>
                      <th>Description</th>
                      <th>Amount</th>
                      <th>Type</th>
                      <th>Category</th>
                      <th>Confidence</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginated.length === 0 ? (
                      <tr>
                        <td colSpan={7} style={{ textAlign: "center", color: "#475569", padding: 24 }}>
                          No transactions match your search.
                        </td>
                      </tr>
                    ) : (
                      paginated.map((t) => {
                        const isLowConf = (t.confidence || 0) < 0.7;
                        return (
                          <tr
                            key={t._rowId}
                            className={isLowConf ? "low-confidence" : ""}
                          >
                            <td style={{ whiteSpace: "nowrap" }}>
                              {t.date
                                ? new Date(t.date).toLocaleDateString("en-IN", {
                                    day: "2-digit", month: "short", year: "numeric"
                                  })
                                : "—"}
                            </td>
                            <td style={{ fontWeight: 500, color: "#e2e8f0" }}>
                              {t.merchant || "—"}
                            </td>
                            <td
                              style={{
                                color: "#64748b",
                                fontSize: 12,
                                maxWidth: 200,
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                              }}
                              title={t.rawDescription}
                            >
                              {t.rawDescription || "—"}
                            </td>
                            <td style={{ fontWeight: 600, whiteSpace: "nowrap" }}>
                              {fmt(t.amount)}
                            </td>
                            <td>
                              <button
                                type="button"
                                onClick={() => handleToggleType(t._rowId)}
                                title="Click to toggle Income / Expense"
                                style={{ cursor: "pointer" }}
                              >
                                <TypeBadge type={t.type} />
                              </button>
                            </td>
                            <td>
                              <select
                                className="category-select"
                                value={t.category}
                                onChange={(e) => handleCategoryChange(t._rowId, e.target.value)}
                              >
                                {CATEGORIES.map((c) => (
                                  <option key={c} value={c}>{c}</option>
                                ))}
                              </select>
                            </td>
                            <td><ConfidenceBadge value={t.confidence} /></td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              <Pagination
                current={page}
                total={totalPages}
                onChange={setPage}
              />
            </>
          )}
        </div>
      )}

      {/* ════════════════════════════════════════════════════════
          TAB 3: IMPORT HISTORY
          ════════════════════════════════════════════════════════ */}
      {activeTab === "history" && (
        <div>
          {historyLoading ? (
            <div className="skeleton-box" style={{ height: 140, marginTop: 10 }} />
          ) : history.length === 0 ? (
            <div className="history-empty">
              <p>No imports yet. Upload your first bank statement above.</p>
            </div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table className="history-table">
                <thead>
                  <tr>
                    <th>File Name</th>
                    <th>Type</th>
                    <th>Upload Date</th>
                    <th>Imported</th>
                    <th>Skipped</th>
                    <th>Total Amount</th>
                    <th>Top Category</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((batch) => (
                    <tr key={batch._id}>
                      <td style={{ fontWeight: 500 }}>
                        {batch.fileName}
                      </td>
                      <td>
                        <span className="format-badge">
                          {batch.fileType?.toUpperCase()}
                        </span>
                      </td>
                      <td style={{ whiteSpace: "nowrap", color: "var(--muted)" }}>
                        {new Date(batch.uploadedAt).toLocaleDateString("en-IN", {
                          day: "2-digit", month: "short", year: "numeric",
                        })}
                      </td>
                      <td className="tabular" style={{ color: "var(--mint)", fontWeight: 600 }}>
                        {batch.importedCount}
                      </td>
                      <td className="tabular" style={{ color: "var(--gold)" }}>
                        {batch.skippedCount}
                      </td>
                      <td className="tabular">{fmt(batch.totalAmount)}</td>
                      <td style={{ color: "var(--mauve)" }}>
                        {batch.topCategory || "—"}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="delete-batch-btn"
                          onClick={() => handleDeleteBatch(batch._id)}
                          id={`delete-batch-${batch._id}`}
                          style={{ display: "inline-flex", alignItems: "center", gap: 4 }}
                        >
                          <TrashIcon size={12} /> Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default StatementUpload;