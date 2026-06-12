import React, { useRef } from "react";

// Mini sparkline using SVG path
function Sparkline({ color, up = true }) {
  const points = up
    ? "0,40 15,35 30,38 45,28 60,20 75,15 90,10 105,5 120,2"
    : "0,5 15,10 30,8 45,20 60,25 75,22 90,32 105,38 120,42";
  return (
    <svg width="120" height="44" viewBox="0 0 120 44" fill="none">
      <defs>
        <linearGradient id={`spark-${color}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.4" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* fill area under line */}
      <polyline
        points={`0,44 ${points} 120,44`}
        fill={`url(#spark-${color})`}
      />
    </svg>
  );
}

const fmt = (n) =>
  Number(n || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

function Stats({ data }) {
  const cards = [
    {
      label: "Total Balance",
      value: data.balance,
      trend: "+12.5%",
      trendUp: true,
      color: "#00C2FF",
      borderColor: "#38bdf8",
      glowColor: "rgba(56,189,248,0.3)",
      icon: "💰",
      sparkColor: "#00C2FF",
    },
    {
      label: "Total Income",
      value: data.totalIncome,
      trend: "+16.2%",
      trendUp: true,
      color: "#22c55e",
      borderColor: "#22c55e",
      glowColor: "rgba(34,197,94,0.3)",
      icon: "📈",
      sparkColor: "#22c55e",
    },
    {
      label: "Total Expenses",
      value: data.totalExpense,
      trend: "-5.4%",
      trendUp: false,
      color: "#ef4444",
      borderColor: "#ef4444",
      glowColor: "rgba(239,68,68,0.3)",
      icon: "💸",
      sparkColor: "#ef4444",
    },
    {
      label: "Monthly Savings",
      value: data.balance,
      trend: "+28.7%",
      trendUp: true,
      color: "#a855f7",
      borderColor: "#a855f7",
      glowColor: "rgba(168,85,247,0.3)",
      icon: "🏦",
      sparkColor: "#a855f7",
    },
  ];

  return (
    <div className="stats-grid">
      {cards.map((c, i) => (
        <div
          key={i}
          className="stat-card-new"
          style={{
            "--card-border": c.borderColor,
            "--card-glow": c.glowColor,
          }}
        >
          {/* Top row: label + icon */}
          <div className="sc-top">
            <p className="sc-label">{c.label.toUpperCase()}</p>
            <span className="sc-icon">{c.icon}</span>
          </div>

          {/* Amount */}
          <div className="sc-amount" style={{ color: "white" }}>
            ₹{fmt(c.value)}
          </div>

          {/* Trend */}
          <div className="sc-trend" style={{ color: c.trendUp ? "#22c55e" : "#ef4444" }}>
            {c.trendUp ? "▲" : "▼"} {c.trend} from last month
          </div>

          {/* Mini sparkline */}
          <div className="sc-spark">
            <Sparkline color={c.sparkColor} up={c.trendUp} />
          </div>
        </div>
      ))}
    </div>
  );
}

export default Stats;