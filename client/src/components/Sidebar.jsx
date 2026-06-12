import React, { useState } from "react";

const Icon = ({ d, size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

const ICONS = {
  dashboard: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
  analytics: "M3 3v18h18M7 16l4-4 3 3 5-6",
  transactions: "M17 1l4 4-4 4M21 5H9M7 23l-4-4 4-4M3 19h12",
  budget: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
  insights: "M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z",
  statements: "M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12",
  reports: "M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
  investments: "M13 7h8m0 0v8m0-8l-8 8-4-4-6 6",
  settings: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z",
  logout: "M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1",
};

function Sidebar({
  onTransactionClick,
  onAnalyticsClick,
  onReportsClick,
  onListClick,
  onInfoClick,
  onInvestmentsClick,
  onStatementClick,
  activeSection,
}) {
  const [active, setActive] = useState("dashboard");

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    window.location.reload();
  };

  const items = [
    { key: "dashboard", label: "Dashboard", onClick: null },
    { key: "analytics", label: "Analytics", onClick: onAnalyticsClick },
    { key: "transactions", label: "Transactions", onClick: onTransactionClick },
    { key: "budget", label: "Budget", onClick: onListClick },
    { key: "insights", label: "Insights", onClick: onInfoClick },
    { key: "statements", label: "Statements", onClick: onStatementClick },
    { key: "reports", label: "Reports", onClick: onReportsClick },
    { key: "investments", label: "Investments", onClick: onInvestmentsClick },
    { key: "settings", label: "Settings", onClick: null },
  ];

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M12 2L2 7l10 5 10-5-10-5z" stroke="#00C2FF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M2 17l10 5 10-5" stroke="#00C2FF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M2 12l10 5 10-5" stroke="#7C3AED" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <span className="sidebar-logo-text">Money Matrix</span>
        <button className="sidebar-more-btn">⋯</button>
      </div>

      {/* Nav */}
      <nav className="sidebar-nav">
        {items.map((item) => (
          <button
            key={item.key}
            className={`sidebar-nav-item${active === item.key ? " active" : ""}`}
            onClick={() => {
              setActive(item.key);
              item.onClick?.();
            }}
          >
            <span className="sidebar-nav-icon">
              <Icon d={ICONS[item.key]} />
            </span>
            <span className="sidebar-nav-label">{item.label}</span>
          </button>
        ))}
      </nav>

      {/* User + Logout */}
      <div className="sidebar-footer">
        <div className="sidebar-user-chip">
          <div className="sidebar-avatar">S</div>
          <div className="sidebar-user-info">
            <span className="sidebar-user-name">Sambhav</span>
            <span className="sidebar-user-email">sambhav@example.com</span>
          </div>
          <button className="sidebar-chevron">›</button>
        </div>
        <button className="sidebar-logout-btn" onClick={handleLogout}>
          <Icon d={ICONS.logout} size={16} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;