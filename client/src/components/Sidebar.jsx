import { useState } from "react";
import {
  BrandMark,
  DashboardIcon,
  TransactionsIcon,
  AnalyticsIcon,
  BudgetIcon,
  StatementsIcon,
  ReportsIcon,
  SettingsIcon,
  LogoutIcon,
} from "./Icons";

function Sidebar({
  onDashboardClick,
  onTransactionClick,
  onAnalyticsClick,
  onBudgetClick,
  onStatementClick,
  onReportsClick,
  onSettingsClick,
  onLogout,
  mobileOpen,
  onCloseMobile,
}) {
  const [active, setActive] = useState("dashboard");

  const items = [
    { key: "dashboard", label: "Dashboard", Icon: DashboardIcon, onClick: onDashboardClick },
    { key: "transactions", label: "Transactions", Icon: TransactionsIcon, onClick: onTransactionClick },
    { key: "analytics", label: "Analytics", Icon: AnalyticsIcon, onClick: onAnalyticsClick },
    { key: "budget", label: "Budgets", Icon: BudgetIcon, onClick: onBudgetClick },
    { key: "statements", label: "Statements", Icon: StatementsIcon, onClick: onStatementClick },
    { key: "reports", label: "Reports", Icon: ReportsIcon, onClick: onReportsClick },
  ];

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    } else {
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("user");
      window.location.reload();
    }
  };

  return (
    <>
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(9, 7, 9, 0.72)",
            zIndex: 250,
          }}
        />
      )}
      <aside className={`sidebar${mobileOpen ? " sidebar-mobile-open" : ""}`} aria-label="Primary navigation">
        <div>
          <div className="sidebar-logo">
            <div className="sidebar-logo-icon">
              <BrandMark size={18} />
            </div>
            <span className="sidebar-logo-text">Money Matrix</span>
            {mobileOpen && (
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation"
                style={{ color: "var(--muted)", fontSize: 16 }}
              >
                ✕
              </button>
            )}
          </div>

          <nav className="sidebar-nav">
            {items.map((item) => {
              const NavIcon = item.Icon;
              return (
                <button
                  key={item.key}
                  type="button"
                  className={`sidebar-nav-item${active === item.key ? " active" : ""}`}
                  onClick={() => {
                    setActive(item.key);
                    item.onClick?.();
                    onCloseMobile?.();
                  }}
                >
                  <span className="sidebar-nav-icon">
                    <NavIcon size={17} />
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-footer">
          <button
            type="button"
            className="sidebar-nav-item"
            onClick={() => {
              onSettingsClick?.();
              onCloseMobile?.();
            }}
          >
            <span className="sidebar-nav-icon">
              <SettingsIcon size={17} />
            </span>
            <span>Settings</span>
          </button>
          <button type="button" className="sidebar-logout-btn" onClick={handleLogout}>
            <LogoutIcon size={17} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
