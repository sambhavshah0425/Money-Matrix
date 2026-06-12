import React from "react";

// AI-style insight cards
function AIInsights({ transactions, data }) {
  const totalIncome = data?.totalIncome || 0;
  const totalExpense = data?.totalExpense || 0;
  const balance = data?.balance || 0;

  // Category totals for insights
  const catTotals = {};
  transactions.forEach((t) => {
    if (t.type === "expense") {
      catTotals[t.category] = (catTotals[t.category] || 0) + Number(t.amount);
    }
  });

  const topCat = Object.entries(catTotals).sort((a, b) => b[1] - a[1])[0];
  const foodSpend = catTotals["Food"] || 0;

  const insights = [
    {
      icon: "📈",
      iconBg: "linear-gradient(135deg,#22c55e,#16a34a)",
      grad: "linear-gradient(135deg,rgba(34,197,94,.12),rgba(22,163,74,.05))",
      border: "rgba(34,197,94,.2)",
      title: foodSpend > 0
        ? `Food spending ${foodSpend > 5000 ? "increased" : "tracked"}`
        : "Track your spending",
      sub: foodSpend > 0
        ? `₹${foodSpend.toLocaleString("en-IN")} this month`
        : "Import a statement to begin",
      note: "Compared to last month",
    },
    {
      icon: "🛍️",
      iconBg: "linear-gradient(135deg,#f59e0b,#d97706)",
      grad: "linear-gradient(135deg,rgba(245,158,11,.12),rgba(217,119,6,.05))",
      border: "rgba(245,158,11,.2)",
      title: totalExpense > totalIncome
        ? "Budget exceeded"
        : "Budget on track",
      sub: totalExpense > totalIncome
        ? `Over by ₹${Math.abs(totalExpense - totalIncome).toLocaleString("en-IN")}`
        : "Well within budget",
      note: "This month",
    },
    {
      icon: "🚗",
      iconBg: "linear-gradient(135deg,#a855f7,#7C3AED)",
      grad: "linear-gradient(135deg,rgba(168,85,247,.12),rgba(124,58,237,.05))",
      border: "rgba(168,85,247,.2)",
      title: topCat
        ? `${topCat[0]} is your most used`
        : "No expenses yet",
      sub: topCat
        ? `You spent ₹${topCat[1].toLocaleString("en-IN")} this month`
        : "Start tracking expenses",
      note: "Top spending category",
    },
    {
      icon: "💰",
      iconBg: "linear-gradient(135deg,#00C2FF,#3B82F6)",
      grad: "linear-gradient(135deg,rgba(0,194,255,.12),rgba(59,130,246,.05))",
      border: "rgba(0,194,255,.2)",
      title: balance > 0
        ? `You saved ₹${balance.toLocaleString("en-IN")}`
        : "Balance is negative",
      sub: balance > 0 ? "more than last month" : "Review your spending",
      note: balance > 0 ? "Great job! Keep it up 🎉" : "Try to reduce expenses",
    },
  ];

  return (
    <section className="section">
      <div className="section-header">
        <h2 className="section-title">AI Insights</h2>
        <button className="section-link">View all insights →</button>
      </div>
      <div className="ai-insights-grid">
        {insights.map((ins, i) => (
          <div
            key={i}
            className="ai-insight-card"
            style={{ background: ins.grad, border: `1px solid ${ins.border}` }}
          >
            <div className="ai-insight-icon" style={{ background: ins.iconBg }}>
              {ins.icon}
            </div>
            <div className="ai-insight-title">{ins.title}</div>
            <div className="ai-insight-sub">{ins.sub}</div>
            <div className="ai-insight-note">{ins.note}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default AIInsights;
