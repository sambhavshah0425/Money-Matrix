import React from "react";

function BudgetTracker({ transactions }) {
  const budgetLimits = {
    Food:      10000,
    Transport:  5000,
    Shopping:   8000,
    Others:     3500,
  };

  const icons = {
    Food: "🍔", Transport: "🚌", Shopping: "🛍️", Others: "⚡",
  };

  const colors = {
    Food:      { bar: "linear-gradient(90deg,#22d3ee,#22c55e)", glow: "rgba(34,197,94,.4)" },
    Transport: { bar: "linear-gradient(90deg,#f59e0b,#ef4444)", glow: "rgba(245,158,11,.4)" },
    Shopping:  { bar: "linear-gradient(90deg,#a855f7,#6366f1)", glow: "rgba(168,85,247,.4)" },
    Others:    { bar: "linear-gradient(90deg,#f59e0b,#ef4444)", glow: "rgba(239,68,68,.4)" },
  };

  const totals = {};
  transactions.forEach((t) => {
    if (t.type === "expense") {
      totals[t.category] = (totals[t.category] || 0) + Number(t.amount);
    }
  });

  const now = new Date();
  const monthYear = now.toLocaleString("default", { month: "long", year: "numeric" });

  return (
    <section className="section">
      <div className="section-header">
        <div>
          <h2 className="section-title">Budget Tracker</h2>
          <span className="section-subtitle">{monthYear}</span>
        </div>
        <button className="section-link">View all budgets →</button>
      </div>

      <div className="budget-grid">
        {Object.keys(budgetLimits).map((cat) => {
          const spent = totals[cat] || 0;
          const limit = budgetLimits[cat];
          const pct = Math.min((spent / limit) * 100, 100);
          const exceeded = spent > limit;
          const c = exceeded
            ? { bar: "linear-gradient(90deg,#ef4444,#f87171)", glow: "rgba(239,68,68,.4)" }
            : colors[cat] || colors.Others;

          return (
            <div key={cat} className="budget-card-new">
              <div className="budget-card-top">
                <div className="budget-cat-name">
                  <span className="budget-cat-icon">{icons[cat]}</span>
                  <span>{cat}</span>
                </div>
                <div className="budget-amounts">
                  ₹{spent.toLocaleString("en-IN")} / ₹{limit.toLocaleString("en-IN")}
                </div>
              </div>

              <div className="budget-bar-track">
                <div
                  className="budget-bar-fill"
                  style={{
                    width: `${pct}%`,
                    background: c.bar,
                    boxShadow: `0 0 8px ${c.glow}`,
                  }}
                />
              </div>

              <div className="budget-card-bottom">
                <span style={{ color: exceeded ? "#ef4444" : "#94a3b8" }}>
                  {pct.toFixed(0)}%{exceeded ? " exceeded" : " used"}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default BudgetTracker;