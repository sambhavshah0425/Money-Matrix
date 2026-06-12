import React from "react";

function Topbar({ onAddClick }) {
  const now = new Date();
  const month = now.toLocaleString("default", { month: "long" });
  const year = now.getFullYear();
  const hour = now.getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="hero-section">
      {/* LEFT: greeting */}
      <div className="hero-left">
        <h1 className="hero-title">
          {greeting}!
        </h1>
        <p className="hero-sub">Here's what's happening with your finances today.</p>
      </div>

      {/* RIGHT: actions */}
      <div className="hero-right">
        {/* Date selector */}
        <button className="topbar-date-btn">
          <span>{month} {year}</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <path d="M16 2v4M8 2v4M3 10h18" />
          </svg>
        </button>

        {/* Search */}
        <button className="topbar-icon-btn" aria-label="Search">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <path d="M21 21l-4.35-4.35" />
          </svg>
        </button>

        {/* Notifications */}
        <button className="topbar-icon-btn topbar-notif-btn" aria-label="Notifications">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 8a6 6 0 00-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 01-3.46 0" />
          </svg>
          <span className="notif-dot" />
        </button>

        {/* Avatar */}
        <div className="topbar-avatar">S</div>

        {/* Add transaction */}
        <button className="topbar-add-btn" onClick={onAddClick}>
          <span>+</span>
          <span>Add Transaction</span>
        </button>
      </div>
    </div>
  );
}

export default Topbar;