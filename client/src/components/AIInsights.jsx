import { useMemo, useState } from "react";
import { normalizeCategory } from "../utils/categories";

function AIInsights({
  transactions = [],
  budgets = [],
  selectedMonth = "all",
  onReviewClick,
}) {
  const [showAllModal, setShowAllModal] = useState(false);

  const analysis = useMemo(() => {
    const now = new Date();
    const curKey =
      selectedMonth && selectedMonth !== "all"
        ? selectedMonth
        : `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

    const [cy, cm] = curKey.split("-").map(Number);
    const prevDate = new Date(cy, cm - 2, 1);
    const prevKey = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, "0")}`;

    let curExpense = 0;
    let prevExpense = 0;
    const catTotals = {};
    const curCatTotals = {};
    const merchantCounts = {};
    let reviewCount = 0;

    transactions.forEach((t) => {
      const amt = Number(t.amount) || 0;
      const d = new Date(t.date || t.createdAt);
      const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const normCat = normalizeCategory(t.category);

      if (t.category === "Review Needed") reviewCount += 1;

      if (ym === curKey && t.type === "expense") {
        curExpense += amt;
        curCatTotals[normCat] = (curCatTotals[normCat] || 0) + amt;
      } else if (ym === prevKey && t.type === "expense") {
        prevExpense += amt;
      }

      if (t.type === "expense") {
        catTotals[normCat] = (catTotals[normCat] || 0) + amt;
        const mName = (t.merchant || t.description || "").trim();
        if (mName) {
          if (!merchantCounts[mName]) merchantCounts[mName] = { count: 0, total: 0 };
          merchantCounts[mName].count += 1;
          merchantCounts[mName].total += amt;
        }
      }
    });

    const topCategories = Object.entries(catTotals).sort((a, b) => b[1] - a[1]);
    const topMerchants = Object.entries(merchantCounts).sort((a, b) => b[1].total - a[1].total);
    const exceededBudgets = budgets.filter(
      (b) => (curCatTotals[normalizeCategory(b.category)] || 0) > b.limit
    );

    const spendDeltaPct =
      prevExpense > 0
        ? Math.round(((curExpense - prevExpense) / prevExpense) * 100)
        : null;

    let headlineText =
      "Move beyond guesswork with spending insights built directly from your real ledger.";
    if (exceededBudgets.length > 0) {
      headlineText = `${exceededBudgets[0].category} exceeded its monthly budget. Review category limits and recent charges.`;
    } else if (reviewCount > 0) {
      headlineText = `${reviewCount} imported transaction${reviewCount > 1 ? "s" : ""} need category review for cleaner reports.`;
    } else if (spendDeltaPct !== null) {
      headlineText =
        spendDeltaPct <= 0
          ? `Monthly spending is down ${Math.abs(spendDeltaPct)}% compared to prior month.`
          : `Monthly spending is up ${spendDeltaPct}% compared to prior month.`;
    } else if (topCategories[0]) {
      headlineText = `${topCategories[0][0]} is your highest category at ₹${topCategories[0][1].toLocaleString("en-IN")}.`;
    }

    return {
      headlineText,
      topCategories,
      topMerchants,
      exceededBudgets,
      reviewCount,
    };
  }, [transactions, budgets, selectedMonth]);

  return (
    <>
      <div className="obsidian-card-cta">
        <div className="card-title">Decisions Powered by Data</div>
        <p className="card-subtitle" style={{ maxWidth: 280, lineHeight: 1.55 }}>
          {analysis.headlineText}
        </p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
          <button
            type="button"
            className="mauve-cta-btn"
            onClick={() => setShowAllModal(true)}
          >
            Explore Smart Insights
          </button>
          {analysis.reviewCount > 0 && (
            <button
              type="button"
              className="mini-pill"
              style={{ color: "var(--gold)" }}
              onClick={onReviewClick}
            >
              Review {analysis.reviewCount} item{analysis.reviewCount > 1 ? "s" : ""}
            </button>
          )}
        </div>
      </div>

      {showAllModal && (
        <div className="mm-modal-overlay" onClick={() => setShowAllModal(false)}>
          <div className="mm-modal" style={{ maxWidth: 540 }} onClick={(e) => e.stopPropagation()}>
            <div className="mm-modal-header">
              <h3>Smart Financial Breakdown</h3>
              <button type="button" onClick={() => setShowAllModal(false)}>✕</button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <p className="card-subtitle" style={{ marginBottom: 8 }}>TOP EXPENSE CATEGORIES</p>
                {analysis.topCategories.length === 0 ? (
                  <p className="card-subtitle">No expense transactions recorded yet.</p>
                ) : (
                  analysis.topCategories.slice(0, 6).map(([cat, amt]) => (
                    <div key={cat} className="insight-item" style={{ display: "flex", justifyContent: "space-between" }}>
                      <span>{cat}</span>
                      <strong className="tabular">₹{amt.toLocaleString("en-IN")}</strong>
                    </div>
                  ))
                )}
              </div>
              <div>
                <p className="card-subtitle" style={{ marginBottom: 8 }}>TOP MERCHANTS</p>
                {analysis.topMerchants.length === 0 ? (
                  <p className="card-subtitle">No merchant data available yet.</p>
                ) : (
                  analysis.topMerchants.slice(0, 5).map(([name, info]) => (
                    <div key={name} className="insight-item" style={{ display: "flex", justifyContent: "space-between" }}>
                      <span>{name} ({info.count} txn{info.count > 1 ? "s" : ""})</span>
                      <strong className="tabular">₹{info.total.toLocaleString("en-IN")}</strong>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default AIInsights;
