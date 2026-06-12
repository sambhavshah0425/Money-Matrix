import React, { useState } from "react";

function TablePreview({ transactions }) {

  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 5;

  // 🔍 FILTER
  const filtered = transactions.filter((t) =>
    (t.description || "").toLowerCase().includes(search.toLowerCase()) ||
    (t.category || "").toLowerCase().includes(search.toLowerCase())
  );

  // 📄 PAGINATION LOGIC
  const totalPages = Math.ceil(filtered.length / itemsPerPage);

  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedData = filtered.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  return (
    <div className="glass-card" style={{ marginTop: "20px" }}>
      <h3>📊 Transactions Preview</h3>

      {/* 🔍 SEARCH */}
      <input
        type="text"
        className="field-input"
        placeholder="🔍 Search category or description..."
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setCurrentPage(1); // reset page on search
        }}
        style={{ marginBottom: "16px" }}
      />

      <div className="table-wrap">
        <table className="premium-table">

          <thead>
            <tr>
              {["Amount", "Type", "Category", "Date", "Description"].map((h) => (
                <th key={h}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {paginatedData.length === 0 ? (
              <tr className="empty-row">
                <td colSpan="5">
                  😕 No matching transactions
                </td>
              </tr>
            ) : (
              paginatedData.map((t, i) => (
                <tr key={i}>
                  <td>₹{t.amount}</td>

                  <td style={{ color: t.type === "income" ? "#22c55e" : "#ef4444" }}>
                    {t.type}
                  </td>

                  <td>{t.category}</td>

                  <td>
                    {new Date(t.date).toISOString().split("T")[0]}
                  </td>

                  <td>
                    {t.description || "-"}
                  </td>
                </tr>
              ))
            )}
          </tbody>

        </table>
      </div>

      {/* 🔥 PAGINATION UI */}
      {totalPages > 1 && (
        <div className="pagination">
          {/* PREV */}
          <button
            onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            className="btn-ghost"
          >
            Prev
          </button>

          {/* PAGE NUMBERS */}
          {[...Array(totalPages)].map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentPage(i + 1)}
              className={`btn-ghost${currentPage === i + 1 ? " active" : ""}`}
            >
              {i + 1}
            </button>
          ))}

          {/* NEXT */}
          <button
            onClick={() =>
              setCurrentPage((p) => Math.min(p + 1, totalPages))
            }
            className="btn-ghost"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default TablePreview;