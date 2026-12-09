import { useMemo, useState } from "react";
import {
  TRANSACTION_CATEGORIES,
  getCategoryMeta,
  normalizeCategory,
  formatINR,
} from "../utils/categories";
import { ArrowUpRightIcon, CategoryIcon, EditIcon, TrashIcon } from "./Icons";

export function RecentTransactionsCard({
  transactions = [],
  onSeeAll,
  onEditClick,
}) {
  const [tab, setTab] = useState("all");

  const items = useMemo(() => {
    return [...transactions]
      .sort((a, b) => new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt))
      .filter((t) => tab === "all" || t.type === tab)
      .slice(0, 4);
  }, [transactions, tab]);

  return (
    <div className="obsidian-card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <div>
        <div className="card-head">
          <h2 className="card-title">Recent Transactions</h2>
          {onSeeAll && (
            <button type="button" className="mini-pill" onClick={onSeeAll}>
              See all <ArrowUpRightIcon size={12} />
            </button>
          )}
        </div>

        <div className="mini-pill-tabs" style={{ marginBottom: 12 }}>
          {[
            { id: "all", label: "All" },
            { id: "income", label: "Income" },
            { id: "expense", label: "Expense" },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              className={`mini-pill${tab === f.id ? " active" : ""}`}
              onClick={() => setTab(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>

        {items.length === 0 ? (
          <div className="txn-empty" style={{ padding: "36px 12px" }}>
            No matching transactions yet.
          </div>
        ) : (
          <div className="compact-txn-list">
            {items.map((t) => {
              const meta = getCategoryMeta(t.category);
              const isIncome = t.type === "income";
              const d = new Date(t.date || t.createdAt);
              const dateLabel = isNaN(d.getTime())
                ? "—"
                : d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });

              return (
                <div
                  key={t._id}
                  className="compact-txn-row"
                  onClick={() => onEditClick?.(t)}
                  style={{ cursor: onEditClick ? "pointer" : "default" }}
                >
                  <div className="compact-txn-left">
                    <div className="txn-icon-circle" style={{ color: meta.color }}>
                      <CategoryIcon kind={meta.kind} size={15} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div className="txn-merchant-name">
                        {t.merchant || t.description || normalizeCategory(t.category)}
                      </div>
                      <div className="txn-sub-meta">
                        {normalizeCategory(t.category)} · {dateLabel}
                      </div>
                    </div>
                  </div>
                  <div className="compact-txn-right tabular">
                    <div className={isIncome ? "txn-amt-pos" : "txn-amt-neg"}>
                      {isIncome ? "+" : "-"}₹{formatINR(t.amount, true)}
                    </div>
                    <div className="txn-sub-meta">{t.paymentMode || "Bank"}</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function TransactionList({
  transactions = [],
  handleDelete,
  handleUpdate,
  searchQuery = "",
  onSearchChange,
  externalCategoryFilter = "all",
  onClearExternalFilter,
  editingTxn,
  onSetEditingTxn,
}) {
  const [typeFilter, setTypeFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [showAll, setShowAll] = useState(false);
  const [page, setPage] = useState(1);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState("");

  const activeCategoryFilter =
    externalCategoryFilter !== "all" ? externalCategoryFilter : categoryFilter;

  const reviewCount = useMemo(
    () => transactions.filter((t) => t.category === "Review Needed").length,
    [transactions]
  );

  const availableCategories = useMemo(() => {
    const set = new Set(transactions.map((t) => normalizeCategory(t.category)));
    return Array.from(set).sort();
  }, [transactions]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...transactions]
      .sort((a, b) => new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt))
      .filter((t) => {
        if (typeFilter !== "all" && t.type !== typeFilter) return false;
        if (activeCategoryFilter !== "all") {
          const norm = normalizeCategory(t.category);
          if (norm !== activeCategoryFilter && t.category !== activeCategoryFilter) {
            return false;
          }
        }
        if (q) {
          const hay = [
            t.merchant,
            t.description,
            t.rawDescription,
            t.category,
            t.paymentMode,
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
  }, [transactions, searchQuery, typeFilter, activeCategoryFilter]);

  const PER_PAGE = 12;
  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const displayed = showAll
    ? filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)
    : filtered.slice(0, 6);

  const submitEdit = async (e) => {
    e.preventDefault();
    setEditError("");
    const num = Number(editingTxn.amount);
    if (!Number.isFinite(num) || num <= 0) {
      setEditError("Amount must be greater than 0.");
      return;
    }
    setSavingEdit(true);
    try {
      await handleUpdate?.(editingTxn._id, {
        type: editingTxn.type,
        amount: num,
        category: editingTxn.category,
        merchant: editingTxn.merchant,
        description: editingTxn.description,
        paymentMode: editingTxn.paymentMode,
        date: editingTxn.date,
      });
      onSetEditingTxn?.(null);
    } catch (err) {
      setEditError(err.response?.data?.message || "Failed to update transaction.");
    } finally {
      setSavingEdit(false);
    }
  };

  return (
    <div className="section-block">
      <div className="section-header">
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <h2 className="section-title">
            {showAll ? `All Transactions (${filtered.length})` : "Transactions Ledger"}
          </h2>
          {reviewCount > 0 && (
            <button
              type="button"
              className="mini-pill"
              style={{ color: "var(--gold)", borderColor: "rgba(229, 192, 123, 0.35)" }}
              onClick={() => {
                onClearExternalFilter?.();
                setCategoryFilter(
                  activeCategoryFilter === "Review Needed" ? "all" : "Review Needed"
                );
                setShowAll(true);
                setPage(1);
              }}
            >
              {reviewCount} need{reviewCount === 1 ? "s" : ""} review
            </button>
          )}
        </div>

        <button
          type="button"
          className="pill-btn"
          onClick={() => {
            setShowAll((s) => !s);
            setPage(1);
          }}
        >
          {showAll ? "Show recent 6" : `View all (${filtered.length})`}
        </button>
      </div>

      <div className="txn-filter-bar">
        <input
          type="text"
          className="preview-search"
          placeholder="Filter by merchant, description, category, or mode..."
          value={searchQuery}
          onChange={(e) => {
            onSearchChange?.(e.target.value);
            setPage(1);
          }}
        />
        <select
          className="pill-select"
          value={typeFilter}
          onChange={(e) => {
            setTypeFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by type"
        >
          <option value="all">All Types</option>
          <option value="expense">Expenses</option>
          <option value="income">Income</option>
        </select>
        <select
          className="pill-select"
          value={activeCategoryFilter}
          onChange={(e) => {
            onClearExternalFilter?.();
            setCategoryFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by category"
        >
          <option value="all">All Categories</option>
          {availableCategories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <div className="txn-table-card">
        <div className="txn-table-head">
          <span>Merchant</span>
          <span>Category</span>
          <span>Type</span>
          <span>Amount</span>
          <span>Date</span>
          <span style={{ textAlign: "right" }}>Actions</span>
        </div>

        {displayed.length === 0 ? (
          <div className="txn-empty">
            {transactions.length === 0
              ? "No transactions yet. Add a transaction or import a bank statement below."
              : "No transactions match your current filters."}
          </div>
        ) : (
          displayed.map((t) => {
            const meta = getCategoryMeta(t.category);
            const isIncome = t.type === "income";
            const date = new Date(t.date || t.createdAt);
            const dateStr = isNaN(date.getTime())
              ? "—"
              : date.toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              });

            return (
              <div key={t._id} className="txn-table-row">
                <div className="compact-txn-left" title={t.rawDescription || t.description || ""}>
                  <div className="txn-icon-circle" style={{ color: meta.color }}>
                    <CategoryIcon kind={meta.kind} size={15} />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div className="txn-merchant-name">
                      {t.merchant || t.description || normalizeCategory(t.category)}
                    </div>
                    <div className="txn-sub-meta">{t.paymentMode || "Bank"}</div>
                  </div>
                </div>

                <div style={{ fontSize: 13, color: t.category === "Review Needed" ? "var(--gold)" : "var(--muted)" }}>
                  {normalizeCategory(t.category)}
                </div>

                <div>
                  <span className={`txn-type-badge ${isIncome ? "income" : "expense"}`}>
                    {isIncome ? "Income" : "Expense"}
                  </span>
                </div>

                <div className={`tabular ${isIncome ? "txn-amt-pos" : "txn-amt-neg"}`}>
                  {isIncome ? "+" : "-"}₹{formatINR(t.amount, true)}
                </div>

                <div style={{ fontSize: 12, color: "var(--muted)" }}>{dateStr}</div>

                <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                  <button
                    type="button"
                    className="icon-action-btn"
                    title="Edit transaction"
                    onClick={() => {
                      setEditError("");
                      onSetEditingTxn?.({
                        _id: t._id,
                        type: t.type,
                        amount: String(t.amount),
                        category:
                          t.category === "Review Needed"
                            ? "Review Needed"
                            : normalizeCategory(t.category),
                        merchant: t.merchant || "",
                        description: t.description || "",
                        paymentMode: t.paymentMode || "Bank",
                        date: t.date ? new Date(t.date).toISOString().split("T")[0] : "",
                      });
                    }}
                  >
                    <EditIcon size={13} />
                  </button>
                  <button
                    type="button"
                    className="icon-action-btn danger"
                    title="Delete transaction"
                    onClick={() => {
                      if (window.confirm("Delete this transaction?")) {
                        handleDelete(t._id);
                      }
                    }}
                  >
                    <TrashIcon size={13} />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {showAll && totalPages > 1 && (
        <div className="pagination">
          <button
            type="button"
            className="page-btn"
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
          >
            ← Prev
          </button>
          <span style={{ fontSize: 12, color: "var(--muted)", padding: "0 8px" }}>
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            className="page-btn"
            disabled={page === totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next →
          </button>
        </div>
      )}

      {editingTxn && (
        <div className="mm-modal-overlay" onClick={() => onSetEditingTxn?.(null)}>
          <div className="mm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="mm-modal-header">
              <h3>Edit Transaction</h3>
              <button type="button" onClick={() => onSetEditingTxn?.(null)}>✕</button>
            </div>
            {editError && <div className="error-banner">{editError}</div>}
            <form onSubmit={submitEdit}>
              <div className="type-toggle">
                <button
                  type="button"
                  className={editingTxn.type === "expense" ? "active expense" : ""}
                  onClick={() => onSetEditingTxn({ ...editingTxn, type: "expense" })}
                >
                  Expense
                </button>
                <button
                  type="button"
                  className={editingTxn.type === "income" ? "active income" : ""}
                  onClick={() => onSetEditingTxn({ ...editingTxn, type: "income" })}
                >
                  Income
                </button>
              </div>
              <div className="form-grid">
                <div className="field-group">
                  <label>AMOUNT (₹)</label>
                  <input
                    type="number"
                    min="0.01"
                    step="any"
                    value={editingTxn.amount}
                    onChange={(e) => onSetEditingTxn({ ...editingTxn, amount: e.target.value })}
                    required
                  />
                </div>
                <div className="field-group">
                  <label>DATE</label>
                  <input
                    type="date"
                    value={editingTxn.date}
                    onChange={(e) => onSetEditingTxn({ ...editingTxn, date: e.target.value })}
                    required
                  />
                </div>
                <div className="field-group">
                  <label>CATEGORY</label>
                  <select
                    value={editingTxn.category}
                    onChange={(e) => onSetEditingTxn({ ...editingTxn, category: e.target.value })}
                  >
                    {TRANSACTION_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="field-group">
                  <label>PAYMENT MODE</label>
                  <select
                    value={editingTxn.paymentMode}
                    onChange={(e) => onSetEditingTxn({ ...editingTxn, paymentMode: e.target.value })}
                  >
                    <option value="UPI">UPI</option>
                    <option value="Card">Card</option>
                    <option value="Bank">Bank</option>
                    <option value="Cash">Cash</option>
                    <option value="NetBanking">NetBanking</option>
                  </select>
                </div>
              </div>
              <div className="field-group">
                <label>MERCHANT / PAYEE</label>
                <input
                  type="text"
                  value={editingTxn.merchant}
                  onChange={(e) => onSetEditingTxn({ ...editingTxn, merchant: e.target.value })}
                  placeholder="e.g. Swiggy"
                />
              </div>
              <div className="field-group">
                <label>DESCRIPTION</label>
                <input
                  type="text"
                  value={editingTxn.description}
                  onChange={(e) => onSetEditingTxn({ ...editingTxn, description: e.target.value })}
                  placeholder="Transaction notes"
                />
              </div>
              <button type="submit" className="btn-primary" disabled={savingEdit}>
                {savingEdit ? "Saving..." : "Save Changes"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default TransactionList;
