import { PieChart, Pie, Cell, Tooltip, Legend } from "recharts";

function Chart({ data }) {
  const chartData = [
    { name: "Income", value: data.totalIncome },
    { name: "Expense", value: data.totalExpense },
  ];

  const COLORS = ["#22c55e", "#ef4444"];

  return (
    <div className="card glass-card" style={{ marginTop: "20px", textAlign: "center" }}>
  <h3>Overview</h3>

  <PieChart width={350} height={280}>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          outerRadius={80}
          dataKey="value"
          isAnimationActive={true}
animationDuration={800}
        >
          {chartData.map((entry, index) => (
            <Cell key={index} fill={COLORS[index]} />
          ))}
        </Pie>

       <Tooltip
  contentStyle={{
    backgroundColor: "rgba(2,6,23,0.9)",
    border: "1px solid rgba(56,189,248,0.4)",
    borderRadius: "12px",
    backdropFilter: "blur(8px)",
    color: "white",
  }}
/>
       <Legend
  wrapperStyle={{
    color: "white",
    marginTop: "10px",
  }}
/>
      </PieChart>
    </div>
  );
}

export default Chart;