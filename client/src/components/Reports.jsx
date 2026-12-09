import { useMemo, useState } from "react";
import { normalizeCategory } from "../utils/categories";
import { AnalyticsIcon, BudgetIcon, ReportsIcon, StatementsIcon } from "./Icons";

function csvEscape(val) {
  const str = String(val ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function triggerCSVDownload(filename, headers, rows) {
  const lines = [headers.map(csvEscape).join(","), ...rows.map((r) => r.map(csvEscape).join(","))];
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function Reports({ transactions = [], selectedMonth = "all" }) {
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [notice, setNotice] = useState("");

  const now = new Date();
  const currentYear = now.getFullYear();
  const activeMonthKey =
    selectedMonth && selectedMonth !== "all"
      ? selectedMonth
      : `${currentYear}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  const [ay, am] = activeMonthKey.split("-").map(Number);
  const monthLabel = new Date(ay, am - 1, 1).toLocaleString("default", {
    month: "long",
    year: "numeric",
  });

  const exportTransactionsCSV = (list, filename) => {
    if (!list.length) {
      setNotice("No matching transactions to export for this report.");
      return;
    }
    setNotice("");
    const headers = ["Date", "Merchant", "Description", "Category", "Type", "Payment Mode", "Amount (INR)"];
    const rows = list.map((t) => [
      new Date(t.date || t.createdAt).toISOString().split("T")[0],
      t.merchant || "",
      t.description || t.rawDescription || "",
      normalizeCategory(t.category),
      t.type,
      t.paymentMode || "Bank",
      Number(t.amount).toFixed(2),
    ]);
    triggerCSVDownload(filename, headers, rows);
  };

  const handleMonthlyReport = () => {
    const list = transactions.filter((t) => {
      const d = new Date(t.date || t.createdAt);
      const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      return ym === activeMonthKey;
    });
    exportTransactionsCSV(list, `money-matrix-${activeMonthKey}.csv`);
  };

  const handleYearlyReport = () => {
    const list = transactions.filter(
      (t) => new Date(t.date || t.createdAt).getFullYear() === currentYear
    );
    exportTransactionsCSV(list, `money-matrix-${currentYear}.csv`);
  };

  const handleCategoryReport = () => {
    if (!transactions.length) {
      setNotice("No transactions available to summarize by category.");
      return;
    }
    setNotice("");
    const map = {};
    transactions.forEach((t) => {
      const cat = normalizeCategory(t.category);
      if (!map[cat]) map[cat] = { income: 0, expense: 0, count: 0 };
      if (t.type === "income") map[cat].income += Number(t.amount) || 0;
      else map[cat].expense += Number(t.amount) || 0;
      map[cat].count += 1;
    });
    const headers = ["Category", "Transactions", "Total Income (INR)", "Total Expense (INR)", "Net (INR)"];
    const rows = Object.entries(map)
      .sort((a, b) => b[1].expense - a[1].expense)
      .map(([cat, s]) => [
        cat,
        s.count,
        s.income.toFixed(2),
        s.expense.toFixed(2),
        (s.income - s.expense).toFixed(2),
      ]);
    triggerCSVDownload("money-matrix-category-summary.csv", headers, rows);
  };

  const customFiltered = useMemo(() => {
    return transactions.filter((t) => {
      const d = new Date(t.date || t.createdAt);
      if (typeFilter !== "all" && t.type !== typeFilter) return false;
      if (fromDate && d < new Date(fromDate)) return false;
      if (toDate) {
        const end = new Date(toDate);
        end.setHours(23, 59, 59, 999);
        if (d > end) return false;
      }
      return true;
    });
  }, [transactions, fromDate, toDate, typeFilter]);

  const cards = [
    {
      Icon: ReportsIcon,
      title: "Monthly Report",
      sub: monthLabel,
      action: "Download CSV →",
      onClick: handleMonthlyReport,
    },
    {
      Icon: AnalyticsIcon,
      title: "Yearly Report",
      sub: String(currentYear),
      action: "Download CSV →",
      onClick: handleYearlyReport,
    },
    {
      Icon: BudgetIcon,
      title: "Category Report",
      sub: "All categories breakdown",
      action: "Download CSV →",
      onClick: handleCategoryReport,
    },
    {
      Icon: StatementsIcon,
      title: "Custom Report",
      sub: "Select date range",
      action: "Configure →",
      onClick: () => {
        setNotice("");
        setShowCustomModal(true);
      },
    },
  ];

  return (
    <div className="section-block">
      <div className="section-header">
        <h2 className="section-title">Reports &amp; Exports</h2>
        <button
          type="button"
          className="pill-btn"
          onClick={() => exportTransactionsCSV(transactions, "money-matrix-all-transactions.csv")}
        >
          Export all ({transactions.length})
        </button>
      </div>

      {notice && <div className="error-banner">{notice}</div>}

      <div className="reports-grid">
        {cards.map((r, i) => {
          const CardIcon = r.Icon;
          return (
            <button key={i} type="button" className="report-card" onClick={r.onClick}>
              <div className="report-card-icon">
                <CardIcon size={18} />
              </div>
              <div className="report-card-title">{r.title}</div>
              <div className="report-card-sub">{r.sub}</div>
              <span className="report-card-action">{r.action}</span>
            </button>
          );
        })}
      </div>

      {showCustomModal && (
        <div className="mm-modal-overlay" onClick={() => setShowCustomModal(false)}>
          <div className="mm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="mm-modal-header">
              <h3>Custom Date Range Export</h3>
              <button type="button" onClick={() => setShowCustomModal(false)}>✕</button>
            </div>
            <div className="form-grid">
              <div className="field-group">
                <label>FROM DATE</label>
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                />
              </div>
              <div className="field-group">
                <label>TO DATE</label>
                <input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                />
              </div>
            </div>
            <div className="field-group">
              <label>TYPE</label>
              <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
                <option value="all">All (Income and Expense)</option>
                <option value="expense">Expenses Only</option>
                <option value="income">Income Only</option>
              </select>
            </div>
            <p className="card-subtitle" style={{ marginBottom: 12 }}>
              Matching transactions: <strong style={{ color: "var(--ink)" }}>{customFiltered.length}</strong>
            </p>
            <button
              type="button"
              className="btn-primary"
              disabled={customFiltered.length === 0}
              onClick={() => {
                exportTransactionsCSV(customFiltered, "money-matrix-custom-report.csv");
                setShowCustomModal(false);
              }}
            >
              Download Custom CSV
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Reports;
