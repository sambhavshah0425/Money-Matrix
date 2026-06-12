import React from "react";

const REPORT_CARDS = [
  {
    icon: "📅",
    iconBg: "linear-gradient(135deg,#00C2FF,#3B82F6)",
    title: "Monthly Report",
    sub: "June 2026",
    action: "Download →",
    grad: "linear-gradient(135deg,rgba(0,194,255,.12),rgba(59,130,246,.06))",
    border: "rgba(0,194,255,.2)",
  },
  {
    icon: "📊",
    iconBg: "linear-gradient(135deg,#22c55e,#16a34a)",
    title: "Yearly Report",
    sub: "2026",
    action: "Download →",
    grad: "linear-gradient(135deg,rgba(34,197,94,.12),rgba(22,163,74,.06))",
    border: "rgba(34,197,94,.2)",
  },
  {
    icon: "🍕",
    iconBg: "linear-gradient(135deg,#f59e0b,#d97706)",
    title: "Category Report",
    sub: "All Categories",
    action: "Download →",
    grad: "linear-gradient(135deg,rgba(245,158,11,.12),rgba(217,119,6,.06))",
    border: "rgba(245,158,11,.2)",
  },
  {
    icon: "📆",
    iconBg: "linear-gradient(135deg,#a855f7,#7C3AED)",
    title: "Custom Report",
    sub: "Select Range",
    action: "Generate →",
    grad: "linear-gradient(135deg,rgba(168,85,247,.12),rgba(124,58,237,.06))",
    border: "rgba(168,85,247,.2)",
  },
];

function Reports({ transactions }) {
  const downloadCSV = () => {
    if (!transactions.length) { alert("No data to export"); return; }
    const headers = ["Amount", "Type", "Category", "Date", "Description"];
    const rows = transactions.map((t) => [
      t.amount, t.type, t.category,
      new Date(t.date).toLocaleDateString(),
      t.description || "",
    ]);
    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "transactions.csv";
    a.click();
  };

  return (
    <section className="section">
      <div className="section-header">
        <h2 className="section-title">Reports</h2>
        <button className="section-link">View all reports →</button>
      </div>

      <div className="reports-grid">
        {REPORT_CARDS.map((r, i) => (
          <div
            key={i}
            className="report-card"
            style={{ background: r.grad, border: `1px solid ${r.border}` }}
            onClick={i === 0 ? downloadCSV : undefined}
          >
            <div className="report-card-icon" style={{ background: r.iconBg }}>
              {r.icon}
            </div>
            <div className="report-card-title">{r.title}</div>
            <div className="report-card-sub">{r.sub}</div>
            <button className="report-card-action">{r.action}</button>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Reports;