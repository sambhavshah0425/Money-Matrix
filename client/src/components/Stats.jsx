import { useMemo } from "react";
import { formatINR } from "../utils/categories";

function formatMonthShort(ym) {
  if (ym === "all") return "All Time";
  const [y, m] = ym.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleString("default", {
    month: "short",
    year: "2-digit",
  });
}

function Stats({
  transactions = [],
  summary,
  selectedMonth = "all",
  onSelectMonth,
  monthOptions = [],
}) {
  const metrics = useMemo(() => {
    let totalIncome = 0;
    let totalExpense = 0;

    transactions.forEach((t) => {
      const amt = Number(t.amount) || 0;
      if (t.type === "income") totalIncome += amt;
      else totalExpense += amt;
    });

    const balance =
      selectedMonth === "all" && transactions.length === 0 && summary
        ? summary.balance || 0
        : totalIncome - totalExpense;

    const now = new Date();
    const activeKey =
      selectedMonth !== "all"
        ? selectedMonth
        : `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

    let monthIncome = 0;
    let monthExpense = 0;
    transactions.forEach((t) => {
      const d = new Date(t.date || t.createdAt);
      const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      if (ym !== activeKey) return;
      if (t.type === "income") monthIncome += Number(t.amount) || 0;
      else monthExpense += Number(t.amount) || 0;
    });

    const monthSavings = monthIncome - monthExpense;
    const savingsRate =
      monthIncome > 0 ? Math.round((monthSavings / monthIncome) * 100) : null;

    return {
      totalIncome,
      totalExpense,
      balance,
      monthSavings,
      savingsRate,
    };
  }, [transactions, summary, selectedMonth]);

  return (
    <div className="obsidian-card-glow">
      <div className="card-head">
        <div>
          <span className="card-subtitle">Total Balance</span>
        </div>
        <select
          className="pill-select"
          value={selectedMonth}
          onChange={(e) => onSelectMonth?.(e.target.value)}
          aria-label="Filter balance by month"
        >
          <option value="all">All Time</option>
          {monthOptions.map((ym) => (
            <option key={ym} value={ym}>
              {formatMonthShort(ym)}
            </option>
          ))}
        </select>
      </div>

      <div className="balance-amount tabular">
        {metrics.balance < 0 ? "-" : ""}₹ {formatINR(Math.abs(metrics.balance), true)}
      </div>

      <div className="card-subtitle">
        {transactions.length === 0
          ? "Add or import transactions to track your balance"
          : `Across ${transactions.length} recorded transaction${transactions.length === 1 ? "" : "s"}`}
      </div>

      <div className="metric-strip">
        <div className="metric-mini">
          <span className="metric-mini-label">Income</span>
          <span className="metric-mini-val tabular" style={{ color: "var(--mint)" }}>
            +₹{formatINR(metrics.totalIncome)}
          </span>
        </div>
        <div className="metric-mini">
          <span className="metric-mini-label">Expenses</span>
          <span className="metric-mini-val tabular" style={{ color: "var(--rose)" }}>
            -₹{formatINR(metrics.totalExpense)}
          </span>
        </div>
        <div className="metric-mini">
          <span className="metric-mini-label">Month Savings</span>
          <span
            className="metric-mini-val tabular"
            style={{ color: metrics.monthSavings >= 0 ? "var(--mauve)" : "var(--rose)" }}
          >
            {metrics.savingsRate !== null
              ? `${metrics.savingsRate}%`
              : `₹${formatINR(metrics.monthSavings)}`}
          </span>
        </div>
      </div>
    </div>
  );
}

export default Stats;
