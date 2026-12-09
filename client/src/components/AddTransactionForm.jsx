import { useState } from "react";
import { TRANSACTION_CATEGORIES } from "../utils/categories";

const FORM_CATEGORIES = TRANSACTION_CATEGORIES.filter((c) => c !== "Review Needed");

function AddTransactionForm({ form, setForm, handleAdd, onCancel, submitting }) {
  const [error, setError] = useState("");

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const num = Number(form.amount);
    if (!Number.isFinite(num) || num <= 0) {
      setError("Please enter a valid positive amount.");
      return;
    }

    if (!form.category) {
      setError("Please select a category.");
      return;
    }

    try {
      await handleAdd(e);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save transaction.");
    }
  };

  return (
    <div className="mm-modal-overlay" onClick={onCancel}>
      <div className="mm-modal" onClick={(e) => e.stopPropagation()}>
        <div className="mm-modal-header">
          <div>
            <h3>Add Transaction</h3>
            <span className="card-subtitle">Record a real income or expense entry</span>
          </div>
          {onCancel && (
            <button type="button" onClick={onCancel} aria-label="Close modal">
              ✕
            </button>
          )}
        </div>

        {error && <div className="error-banner">{error}</div>}

        <div className="type-toggle">
          <button
            type="button"
            className={form.type === "expense" ? "active expense" : ""}
            onClick={() =>
              setForm({
                ...form,
                type: "expense",
                category: form.category === "Income" ? "Food" : form.category,
              })
            }
          >
            Expense
          </button>

          <button
            type="button"
            className={form.type === "income" ? "active income" : ""}
            onClick={() =>
              setForm({
                ...form,
                type: "income",
                category: "Income",
              })
            }
          >
            Income
          </button>
        </div>

        <form onSubmit={onSubmit}>
          <div className="form-grid">
            <div className="field-group">
              <label className="field-label">AMOUNT (₹)</label>
              <input
                className="field-input"
                type="number"
                min="0.01"
                step="any"
                placeholder="0.00"
                value={form.amount || ""}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                required
              />
            </div>

            <div className="field-group">
              <label className="field-label">DATE</label>
              <input
                className="field-input"
                type="date"
                value={form.date || ""}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </div>

            <div className="field-group">
              <label className="field-label">CATEGORY</label>
              <select
                className="field-select"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                <option value="">Select...</option>
                {FORM_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="field-group">
              <label className="field-label">PAYMENT MODE</label>
              <select
                className="field-select"
                value={form.paymentMode || "UPI"}
                onChange={(e) => setForm({ ...form, paymentMode: e.target.value })}
              >
                <option value="UPI">UPI</option>
                <option value="Card">Card</option>
                <option value="Bank">Bank</option>
                <option value="Cash">Cash</option>
                <option value="NetBanking">NetBanking</option>
              </select>
            </div>
          </div>

          <div className="field-group">
            <label className="field-label">DESCRIPTION / MERCHANT</label>
            <input
              className="field-input"
              placeholder="e.g. Swiggy dinner or Monthly salary"
              value={form.description || ""}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? "Saving..." : "Save Transaction"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AddTransactionForm;
