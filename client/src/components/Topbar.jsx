import { useState, useRef, useEffect } from "react";
import { BellIcon, SearchIcon, SettingsIcon, PlusIcon } from "./Icons";

function Topbar({
  user,
  alerts = [],
  searchQuery = "",
  onSearchChange,
  onOverviewClick,
  onStatementClick,
  onAddClick,
  onSettingsClick,
  onAlertAction,
  onOpenMobileMenu,
}) {
  const [showNotifs, setShowNotifs] = useState(false);
  const [activePill, setActivePill] = useState("overview");
  const notifRef = useRef(null);

  useEffect(() => {
    const onDocClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifs(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const displayName = user?.name?.trim() || "there";
  const firstName = displayName.split(/\s+/)[0];
  const initial = firstName.charAt(0).toUpperCase() || "U";

  return (
    <>
      <div className="hero-section">
        <div className="hero-left">
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
          >
            ☰
          </button>
          <div>
            <h1 className="hero-title">
              Welcome, <span className="hero-name-accent">{firstName}</span>
            </h1>
            <p className="hero-sub">Here&apos;s your financial overview</p>
          </div>
        </div>

        <div className="hero-right">
          <div ref={notifRef} style={{ position: "relative" }}>
            <button
              type="button"
              className="circle-icon-btn"
              aria-label="Notifications"
              onClick={() => setShowNotifs((v) => !v)}
            >
              <BellIcon size={17} />
              {alerts.length > 0 && <span className="notif-dot" />}
            </button>

            {showNotifs && (
              <div className="notif-popover">
                <div className="notif-popover-head">
                  Alerts ({alerts.length})
                </div>
                {alerts.length === 0 ? (
                  <p className="notif-empty">All caught up. No pending alerts.</p>
                ) : (
                  <div className="notif-list">
                    {alerts.map((a, i) => (
                      <button
                        key={i}
                        type="button"
                        className={`notif-item notif-${a.level || "info"}`}
                        onClick={() => {
                          setShowNotifs(false);
                          onAlertAction?.(a.section);
                        }}
                      >
                        <strong>{a.title}</strong>
                        <span>{a.detail}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            className="circle-icon-btn"
            aria-label="Settings"
            onClick={onSettingsClick}
          >
            <SettingsIcon size={17} />
          </button>

          <button
            type="button"
            className="user-chip"
            onClick={onSettingsClick}
            title="Account & Settings"
          >
            <div className="user-avatar">{initial}</div>
            <div className="user-meta">
              <span className="user-name">{displayName}</span>
              <span className="user-email">{user?.email || "Manage profile"}</span>
            </div>
          </button>
        </div>
      </div>

      {/* Action Pill Row + Search */}
      <div className="action-toolbar">
        <div className="pill-group">
          <button
            type="button"
            className={`pill-btn${activePill === "overview" ? " active" : ""}`}
            onClick={() => {
              setActivePill("overview");
              onOverviewClick?.();
            }}
          >
            Overview
          </button>
          <button
            type="button"
            className={`pill-btn${activePill === "import" ? " active" : ""}`}
            onClick={() => {
              setActivePill("import");
              onStatementClick?.();
            }}
          >
            Import Statement
          </button>
          <button
            type="button"
            className="pill-btn primary"
            onClick={onAddClick}
          >
            <PlusIcon size={14} />
            <span>Add Transaction</span>
          </button>
        </div>

        <div className="pill-search-wrap">
          <span className="pill-search-icon">
            <SearchIcon size={15} />
          </span>
          <input
            type="text"
            className="pill-search-input"
            placeholder="Search transactions, merchants, or categories..."
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            aria-label="Search transactions"
          />
        </div>
      </div>
    </>
  );
}

export default Topbar;
