import React from "react";

const actions = [
  {
    icon: "+",
    iconBg: "linear-gradient(135deg,#00C2FF,#3B82F6)",
    title: "Add Transaction",
    desc: "Record income or expense",
    grad: "linear-gradient(135deg,rgba(0,194,255,.12),rgba(59,130,246,.08))",
    border: "rgba(0,194,255,.25)",
  },
  {
    icon: "☁",
    iconBg: "linear-gradient(135deg,#22c55e,#16a34a)",
    title: "Import Statement",
    desc: "Upload your bank statement",
    grad: "linear-gradient(135deg,rgba(34,197,94,.12),rgba(22,163,74,.08))",
    border: "rgba(34,197,94,.25)",
  },
  {
    icon: "📊",
    iconBg: "linear-gradient(135deg,#a855f7,#7C3AED)",
    title: "View Reports",
    desc: "Monthly & yearly reports",
    grad: "linear-gradient(135deg,rgba(168,85,247,.12),rgba(124,58,237,.08))",
    border: "rgba(168,85,247,.25)",
  },
  {
    icon: "🍕",
    iconBg: "linear-gradient(135deg,#f59e0b,#d97706)",
    title: "Analytics",
    desc: "Detailed financial insights",
    grad: "linear-gradient(135deg,rgba(245,158,11,.12),rgba(217,119,6,.08))",
    border: "rgba(245,158,11,.25)",
  },
];

function QuickActions({ onAddClick, onStatementClick, onReportsClick, onAnalyticsClick }) {
  const handlers = [onAddClick, onStatementClick, onReportsClick, onAnalyticsClick];

  return (
    <section className="section">
      <div className="section-header">
        <h2 className="section-title">Quick Actions</h2>
        <button className="section-link">All Actions →</button>
      </div>
      <div className="quick-actions-grid">
        {actions.map((a, i) => (
          <button
            key={i}
            className="qa-card"
            style={{ background: a.grad, border: `1px solid ${a.border}` }}
            onClick={handlers[i]}
          >
            <div className="qa-icon" style={{ background: a.iconBg }}>
              {a.icon}
            </div>
            <div className="qa-title">{a.title}</div>
            <div className="qa-desc">{a.desc}</div>
            <div className="qa-arrow">→</div>
          </button>
        ))}
      </div>
    </section>
  );
}

export default QuickActions;
