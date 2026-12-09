import { useMemo, useState } from "react";
import {
  EXPENSE_CATEGORIES,
  getCategoryMeta,
  normalizeCategory,
  formatINR,
} from "../utils/categories";
import { ArrowUpRightIcon, CategoryIcon, EditIcon, TrashIcon } from "./Icons";

function BudgetTracker({
  transactions = [],
  budgets = [],
  selectedMonth = "all",
  onSaveBudget,
  onDeleteBudget,
}) {
  const [showModal, setShowModal] = useState(false);
  const [showAllBudgets, setShowAllBudgets] = useState(false);
  const [category, setCategory] = useState("Food");
  const [limit, setLimit] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const now = new Date();
  const activeMonthKey =
    selectedMonth && selectedMonth !== "all"
      ? selectedMonth
      : `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  const [ay, am] = activeMonthKey.split("-").map(Number);
  const monthYearLabel = new Date(ay, am - 1, 1).toLocaleString("default", {
    month: "short",
    year: "numeric",
  });

  const monthlyTotals = useMemo(() => {
    const totals = {};
    transactions.forEach((t) => {
      if (t.type !== "expense") return;
      const d = new Date(t.date || t.createdAt);
      const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      if (ym !== activeMonthKey) return;
      const normCat = normalizeCategory(t.category);
      totals[normCat] = (totals[normCat] || 0) + (Number(t.amount) || 0);
    });
    return totals;
  }, [transactions, activeMonthKey]);

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    const num = Number(limit);
    if (!Number.isFinite(num) || num <= 0) {
      setError("Enter a budget limit greater than 0.");
      return;
    }
    setSaving(true);
    try {
      await onSaveBudget?.({ category, limit: num });
      setLimit("");
      setShowModal(false);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save budget.");
    } finally {
      setSaving(false);
    }
  };

  const openEdit = (b) => {
    setCategory(b.category);
    setLimit(String(b.limit));
    setError("");
    setShowModal(true);
  };

  const displayedBudgets = showAllBudgets ? budgets : budgets.slice(0, 4);

  return (
    <div className="obsidian-card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <div>
        <div className="card-head">
          <div>
            <h2 className="card-title">Budgets &amp; Summary</h2>
            <span className="card-subtitle">{monthYearLabel}</span>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            <button
              type="button"
              className="mini-pill"
              onClick={() => {
                setError("");
                setLimit("");
                setShowModal(true);
              }}
            >
              + Set
            </button>
            {budgets.length > 4 && (
              <button
                type="button"
                className="mini-pill"
                onClick={() => setShowAllBudgets((v) => !v)}
              >
                {showAllBudgets ? "Top 4" : "See all"} <ArrowUpRightIcon size={12} />
              </button>
            )}
          </div>
        </div>

        {budgets.length === 0 ? (
          <div className="txn-empty" style={{ padding: "36px 12px" }}>
            <p style={{ marginBottom: 12 }}>
              No monthly budgets set for {monthYearLabel}.
            </p>
            <button
              type="button"
              className="mauve-cta-btn"
              onClick={() => setShowModal(true)}
            >
              Create First Budget
            </button>
          </div>
        ) : (
          <div className="budget-mini-grid">
            {displayedBudgets.map((b) => {
              const normCat = normalizeCategory(b.category);
              const spent = monthlyTotals[normCat] || 0;
              const rawPct = (spent / b.limit) * 100;
              const pct = Math.min(rawPct, 100);
              const exceeded = spent > b.limit;
              const warning = !exceeded && rawPct >= 80;
              const meta = getCategoryMeta(normCat);
              const statusColor = exceeded
                ? "var(--rose)"
                : warning
                ? "var(--gold)"
                : "var(--mint)";

              return (
                <div key={b._id} className="budget-mini-card">
                  <div className="budget-mini-top">
                    <div>
                      <div className="budget-mini-amount tabular">
                        ₹ {formatINR(spent)}
                      </div>
                      <div className="budget-mini-status" style={{ color: statusColor }}>
                        {exceeded
                          ? `Over ₹${formatINR(b.limit)}`
                          : `${rawPct.toFixed(0)}% of ₹${formatINR(b.limit)}`}
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 4 }}>
                      <button
                        type="button"
                        onClick={() => openEdit(b)}
                        title="Edit budget"
                        style={{ color: "var(--muted)", padding: 2 }}
                      >
                        <EditIcon size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteBudget?.(b._id)}
                        title="Delete budget"
                        style={{ color: "var(--muted)", padding: 2 }}
                      >
                        <TrashIcon size={12} />
                      </button>
                    </div>
                  </div>

                  <div>
                    <div className="budget-bar-track" style={{ marginBottom: 8 }}>
                      <div
                        className="budget-bar-fill"
                        style={{
                          width: `${pct}%`,
                          background: exceeded
                            ? "var(--rose)"
                            : warning
                            ? "var(--gold)"
                            : "var(--mauve)",
                        }}
                      />
                    </div>
                    <div className="budget-mini-foot">
                      <span>{b.category}</span>
                      <span style={{ color: meta.color }}>
                        <CategoryIcon kind={meta.kind} size={14} />
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {showModal && (
        <div className="mm-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="mm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="mm-modal-header">
              <h3>Set Monthly Budget</h3>
              <button type="button" onClick={() => setShowModal(false)}>✕</button>
            </div>
            {error && <div className="error-banner">{error}</div>}
            <form onSubmit={handleSave}>
              <div className="field-group">
                <label>CATEGORY</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)}>
                  {EXPENSE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="field-group">
                <label>MONTHLY LIMIT (₹)</label>
                <input
                  type="number"
                  min="1"
                  step="any"
                  placeholder="e.g. 12000"
                  value={limit}
                  onChange={(e) => setLimit(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn-primary" disabled={saving}>
                {saving ? "Saving..." : "Save Budget"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default BudgetTracker;
