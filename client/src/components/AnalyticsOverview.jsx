import React, { useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, Legend,
} from "recharts";

const PIE_COLORS = ["#22d3ee","#a855f7","#f59e0b","#22c55e","#ef4444","#3b82f6"];

function AnalyticsOverview({ transactions }) {
  // Monthly bar data
  const monthlyData = useMemo(() => {
    const map = {};
    transactions.forEach((t) => {
      const m = new Date(t.date).toLocaleString("default", { month: "short" });
      if (!map[m]) map[m] = { month: m, income: 0, expense: 0 };
      if (t.type === "income") map[m].income += t.amount;
      else map[m].expense += t.amount;
    });
    return Object.values(map).slice(-6);
  }, [transactions]);

  // Category pie data
  const pieData = useMemo(() => {
    const map = {};
    transactions.forEach((t) => {
      if (t.type === "expense") {
        map[t.category] = (map[t.category] || 0) + t.amount;
      }
    });
    const total = Object.values(map).reduce((a, b) => a + b, 0);
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, value]) => ({
        name,
        value,
        pct: total > 0 ? Math.round((value / total) * 100) : 0,
      }));
  }, [transactions]);

  const totalPie = pieData.reduce((s, d) => s + d.value, 0);

  const tooltip = {
    contentStyle: {
      background: "rgba(7,15,30,.95)",
      border: "1px solid rgba(56,189,248,.3)",
      borderRadius: "12px",
      color: "#fff",
      fontSize: "13px",
    },
    cursor: { fill: "rgba(56,189,248,.06)" },
  };

  return (
    <section className="section">
      <div className="section-header">
        <h2 className="section-title">Analytics Overview</h2>
        <select className="section-select">
          <option>This Year</option>
          <option>Last 6 Months</option>
          <option>This Month</option>
        </select>
      </div>

      <div className="analytics-grid">
        {/* Income vs Expenses */}
        <div className="analytics-card">
          <div className="analytics-card-header">
            <span className="analytics-card-title">Income vs Expenses</span>
            <div className="analytics-legend">
              <span className="leg-dot" style={{ background: "#22c55e" }} /> Income
              <span className="leg-dot" style={{ background: "#ef4444" }} /> Expenses
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={monthlyData} barGap={4} barCategoryGap="30%">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.06)" vertical={false} />
              <XAxis dataKey="month" stroke="#64748b" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis stroke="#64748b" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip {...tooltip} />
              <defs>
                <linearGradient id="incG" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#22c55e" />
                  <stop offset="100%" stopColor="#16a34a" stopOpacity=".7" />
                </linearGradient>
                <linearGradient id="expG" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ef4444" />
                  <stop offset="100%" stopColor="#dc2626" stopOpacity=".7" />
                </linearGradient>
              </defs>
              <Bar dataKey="income" fill="url(#incG)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expense" fill="url(#expG)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Expense by Category */}
        <div className="analytics-card">
          <div className="analytics-card-header">
            <span className="analytics-card-title">Expense by Category</span>
          </div>
          <div className="pie-wrap">
            <div className="pie-chart-container">
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie
                    data={pieData.length ? pieData : [{ name: "None", value: 1 }]}
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="pie-center-label">
                <div className="pie-total">₹{(totalPie / 1000).toFixed(0)}K</div>
                <div className="pie-total-sub">Total</div>
              </div>
            </div>
            <div className="pie-legend">
              {pieData.map((d, i) => (
                <div key={i} className="pie-legend-row">
                  <span className="pie-dot" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                  <span className="pie-legend-name">{d.name}</span>
                  <span className="pie-legend-pct">{d.pct}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Monthly Trend */}
        <div className="analytics-card">
          <div className="analytics-card-header">
            <span className="analytics-card-title">Monthly Trend</span>
            <div className="analytics-legend">
              <span className="leg-dot" style={{ background: "#00C2FF" }} /> Income
              <span className="leg-dot" style={{ background: "#ef4444" }} /> Expenses
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.06)" vertical={false} />
              <XAxis dataKey="month" stroke="#64748b" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis stroke="#64748b" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip {...tooltip} />
              <defs>
                <linearGradient id="lineInc" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#00C2FF" stopOpacity=".3" />
                  <stop offset="100%" stopColor="#00C2FF" stopOpacity="0" />
                </linearGradient>
              </defs>
              <Line type="monotone" dataKey="income" stroke="#00C2FF" strokeWidth={2.5}
                dot={{ fill: "#00C2FF", r: 3 }} activeDot={{ r: 5 }} />
              <Line type="monotone" dataKey="expense" stroke="#ef4444" strokeWidth={2.5}
                dot={{ fill: "#ef4444", r: 3 }} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}

export default AnalyticsOverview;
