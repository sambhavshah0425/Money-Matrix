import React from "react";

const fmt = (n) =>
  Number(n || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const MERCHANT_ICONS = {
  Swiggy: { icon: "🍔", bg: "rgba(255,140,0,.2)" },
  Salary: { icon: "💼", bg: "rgba(34,197,94,.2)" },
  Amazon: { icon: "📦", bg: "rgba(245,158,11,.2)" },
  Uber:   { icon: "🚗", bg: "rgba(0,194,255,.2)" },
  Refund: { icon: "↩", bg: "rgba(168,85,247,.2)" },
  default:{ icon: "💳", bg: "rgba(56,189,248,.15)" },
};

const CAT_ICONS = {
  Food: "🍔", Income: "💼", Shopping: "🛍️", Transport: "🚗",
  Others: "⚡", Entertainment: "🎬", Bills: "📄", "Review Needed": "🔍",
};

function TransactionList({ transactions, handleDelete }) {
  const recent = [...transactions]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 6);

  return (
    <section className="section">
      <div className="section-header">
        <h2 className="section-title">Recent Transactions</h2>
        <button className="section-link">View all transactions →</button>
      </div>

      <div className="txn-table-card">
        {/* Table header */}
        <div className="txn-table-head">
          <span>Merchant</span>
          <span>Category</span>
          <span>Type</span>
          <span>Amount</span>
          <span>Date</span>
          <span></span>
        </div>

        {/* Rows */}
        {recent.length === 0 ? (
          <div className="txn-empty">No transactions yet</div>
        ) : (
          recent.map((t) => {
            const mKey = Object.keys(MERCHANT_ICONS).find(k =>
              (t.merchant || t.description || "").toLowerCase().includes(k.toLowerCase())
            ) || "default";
            const m = MERCHANT_ICONS[mKey];
            const catIcon = CAT_ICONS[t.category] || "💳";
            const isIncome = t.type === "income";
            const date = new Date(t.date);
            const dateStr = date.toLocaleDateString("en-IN", {
              day: "2-digit", month: "short", year: "numeric"
            });

            return (
              <div key={t._id} className="txn-table-row">
                {/* Merchant */}
                <div className="txn-merchant-cell">
                  <div className="txn-merchant-icon" style={{ background: m.bg }}>
                    {m.icon}
                  </div>
                  <span className="txn-merchant-name">
                    {t.merchant || t.description || t.category}
                  </span>
                </div>

                {/* Category */}
                <div className="txn-cat-cell">
                  <span className="txn-cat-icon">{catIcon}</span>
                  <span>{t.category}</span>
                </div>

                {/* Type badge */}
                <div>
                  <span className={`txn-type-badge ${isIncome ? "income" : "expense"}`}>
                    {isIncome ? "Income" : "Expense"}
                  </span>
                </div>

                {/* Amount */}
                <div className={`txn-amount-cell ${isIncome ? "income" : "expense"}`}>
                  {isIncome ? "+" : "-"}₹{fmt(t.amount)}
                </div>

                {/* Date */}
                <div className="txn-date-cell">{dateStr}</div>

                {/* Delete */}
                <button className="txn-delete-btn" onClick={() => handleDelete(t._id)}>✕</button>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}

export default TransactionList;