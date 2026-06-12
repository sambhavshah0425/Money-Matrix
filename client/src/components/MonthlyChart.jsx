import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer
} from "recharts";

function MonthlyChart({ transactions }) {
  const monthlyData = {};

  transactions.forEach((t) => {
    const date = new Date(t.date);
    const month = date.toLocaleString("default", { month: "short" });

    if (!monthlyData[month]) {
      monthlyData[month] = { month, income: 0, expense: 0 };
    }

    if (t.type === "income") {
      monthlyData[month].income += t.amount;
    } else {
      monthlyData[month].expense += t.amount;
    }
  });

  const chartData = Object.values(monthlyData);

  return (
    <div className="card glass-card" style={{ marginTop: "20px" }}>
      <h3>Income vs Expenses</h3>
      <p className="glass-sub">
        Monthly comparison — 2026
      </p>

      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData} barGap={8}>
          
          {/* Grid */}
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />

          {/* X Axis */}
          <XAxis 
            dataKey="month" 
            stroke="#94a3b8"
            tick={{ fontSize: 12 }}
          />

          {/* Y Axis */}
          <YAxis 
            stroke="#94a3b8"
            tick={{ fontSize: 12 }}
          />

          {/* Tooltip */}
          <Tooltip
            contentStyle={{
              backgroundColor: "rgba(2,6,23,0.9)",
              border: "1px solid rgba(56,189,248,0.4)",
              borderRadius: "12px",
              backdropFilter: "blur(8px)",
              color: "white",
            }}
            cursor={{ fill: "rgba(56,189,248,0.08)" }}
          />

          {/* 💚 Income */}
          <Bar
            dataKey="income"
            radius={[6, 6, 0, 0]}
            fill="url(#incomeGradient)"
          />

          {/* ❤️ Expense */}
          <Bar
            dataKey="expense"
            radius={[6, 6, 0, 0]}
            fill="url(#expenseGradient)"
          />

          {/* 🔥 Gradients */}
          <defs>
            <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22c55e" stopOpacity={1}/>
              <stop offset="100%" stopColor="#16a34a" stopOpacity={0.7}/>
            </linearGradient>

            <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ef4444" stopOpacity={1}/>
              <stop offset="100%" stopColor="#dc2626" stopOpacity={0.7}/>
            </linearGradient>
          </defs>

        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default MonthlyChart;