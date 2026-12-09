import { useMemo, useState } from "react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { normalizeCategory } from "../utils/categories";

const PIE_COLORS = [
  "#C8A2B8",
  "#6EE7B7",
  "#E5C07B",
  "#F28B82",
  "#9EC5AB",
  "#968D93",
];

function AnalyticsOverview({ transactions = [] }) {
  const [range, setRange] = useState("1Y");
  const [mode, setMode] = useState("area");

  const filteredTxns = useMemo(() => {
    const now = new Date();
    const curYear = now.getFullYear();
    const curMonth = now.getMonth();

    return transactions.filter((t) => {
      const d = new Date(t.date || t.createdAt);
      if (isNaN(d.getTime())) return false;
      if (range === "1M") {
        return d.getFullYear() === curYear && d.getMonth() === curMonth;
      }
      if (range === "3M") {
        return d >= new Date(curYear, curMonth - 2, 1);
      }
      if (range === "6M") {
        return d >= new Date(curYear, curMonth - 5, 1);
      }
      if (range === "1Y") {
        return d >= new Date(curYear, curMonth - 11, 1);
      }
      return true;
    });
  }, [transactions, range]);

  const seriesData = useMemo(() => {
    const map = {};
    filteredTxns.forEach((t) => {
      const d = new Date(t.date || t.createdAt);
      const key =
        range === "1M"
          ? d.toISOString().split("T")[0]
          : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const label =
        range === "1M"
          ? d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" })
          : d.toLocaleString("default", { month: "short", year: "2-digit" });

      if (!map[key]) {
        map[key] = { key, label, income: 0, expense: 0, net: 0 };
      }
      const amt = Number(t.amount) || 0;
      if (t.type === "income") {
        map[key].income += amt;
        map[key].net += amt;
      } else {
        map[key].expense += amt;
        map[key].net -= amt;
      }
    });

    return Object.values(map).sort((a, b) => a.key.localeCompare(b.key));
  }, [filteredTxns, range]);

  const pieData = useMemo(() => {
    const map = {};
    filteredTxns.forEach((t) => {
      if (t.type === "expense") {
        const cat = normalizeCategory(t.category);
        map[cat] = (map[cat] || 0) + (Number(t.amount) || 0);
      }
    });
    const total = Object.values(map).reduce((a, b) => a + b, 0);
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, value]) => ({
        name,
        value: Number(value.toFixed(2)),
        pct: total > 0 ? Math.round((value / total) * 100) : 0,
      }));
  }, [filteredTxns]);

  const totalPie = pieData.reduce((s, d) => s + d.value, 0);

  const tooltipStyle = {
    contentStyle: {
      background: "#0e0c0e",
      border: "1px solid rgba(200, 162, 184, 0.35)",
      borderRadius: "12px",
      color: "#f6f2f4",
      fontSize: "12px",
    },
    formatter: (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`,
  };

  return (
    <div className="obsidian-card">
      <div className="card-head" style={{ flexWrap: "wrap", gap: 12 }}>
        <div>
          <h2 className="card-title">Cashflow Performance</h2>
          <span className="card-subtitle">
            {mode === "area"
              ? "Net cashflow & expense trend across selected period"
              : mode === "bars"
              ? "Income vs expenses comparison"
              : `Expense breakdown across ${pieData.length} categories`}
          </span>
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          <div className="mini-pill-tabs">
            {[
              { id: "area", label: "Cashflow" },
              { id: "bars", label: "Income vs Spend" },
              { id: "categories", label: "Categories" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`mini-pill${mode === tab.id ? " active" : ""}`}
                onClick={() => setMode(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="mini-pill-tabs">
            {["1M", "3M", "6M", "ALL", "1Y"].map((r) => (
              <button
                key={r}
                type="button"
                className={`mini-pill${range === r ? " active" : ""}`}
                onClick={() => setRange(r)}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      </div>

      {seriesData.length === 0 ? (
        <div className="txn-empty" style={{ padding: "56px 16px" }}>
          No transactions recorded in this timeframe yet.
        </div>
      ) : mode === "area" ? (
        <ResponsiveContainer width="100%" height={240}>
          <AreaChart data={seriesData}>
            <defs>
              <linearGradient id="mauveArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#C8A2B8" stopOpacity={0.34} />
                <stop offset="100%" stopColor="#C8A2B8" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
            <XAxis dataKey="label" stroke="#968d93" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis stroke="#968d93" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip {...tooltipStyle} />
            <Area
              type="monotone"
              dataKey="net"
              name="Net Cashflow"
              stroke="#C8A2B8"
              strokeWidth={2}
              fill="url(#mauveArea)"
              activeDot={{ r: 5, fill: "#f6f2f4", stroke: "#C8A2B8", strokeWidth: 2 }}
            />
            <Area
              type="monotone"
              dataKey="expense"
              name="Expenses"
              stroke="#F28B82"
              strokeWidth={1.75}
              fill="none"
              strokeDasharray="4 4"
            />
          </AreaChart>
        </ResponsiveContainer>
      ) : mode === "bars" ? (
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={seriesData} barGap={6} barCategoryGap="28%">
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
            <XAxis dataKey="label" stroke="#968d93" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis stroke="#968d93" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip {...tooltipStyle} />
            <Bar dataKey="income" name="Income" fill="#6EE7B7" radius={[4, 4, 0, 0]} />
            <Bar dataKey="expense" name="Expenses" fill="#F28B82" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      ) : pieData.length === 0 ? (
        <div className="txn-empty" style={{ padding: "56px 16px" }}>
          No expense categories in this timeframe.
        </div>
      ) : (
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: 32, padding: "12px 0" }}>
          <div style={{ width: 200, height: 200, position: "relative" }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={86}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip {...tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                pointerEvents: "none",
              }}
            >
              <span className="tabular" style={{ fontSize: 16, fontWeight: 600 }}>
                ₹{Math.round(totalPie).toLocaleString("en-IN")}
              </span>
              <span style={{ fontSize: 11, color: "var(--muted)" }}>Total Spend</span>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px 24px", minWidth: 240 }}>
            {pieData.map((d, i) => (
              <div key={d.name} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 999,
                    background: PIE_COLORS[i % PIE_COLORS.length],
                    flexShrink: 0,
                  }}
                />
                <span style={{ color: "var(--muted)", flex: 1 }}>{d.name}</span>
                <span className="tabular" style={{ fontWeight: 600 }}>{d.pct}%</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default AnalyticsOverview;
