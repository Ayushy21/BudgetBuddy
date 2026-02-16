import { useMemo, useState } from "react";

const defaultForm = {
  amount: "",
  category: "",
  description: "",
  date: new Date().toISOString().slice(0, 10)
};

const CATEGORY_ICONS = {
  Food: "🍽️",
  Transport: "🚗",
  Utilities: "⚡",
  Housing: "🏠",
  Health: "🏥",
  Shopping: "🛍️",
  Other: "📌"
};

export function ExpenseForm({ onSubmit, isSubmitting }) {
  const [form, setForm] = useState(defaultForm);
  const [error, setError] = useState("");

  const categoryOptions = useMemo(
    () => ["Food", "Transport", "Utilities", "Housing", "Health", "Shopping", "Other"],
    []
  );

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!form.amount || Number(form.amount) < 0) {
      setError("Amount must be a non-negative value.");
      return;
    }

    if (!form.category.trim()) {
      setError("Category is required.");
      return;
    }

    if (!form.date) {
      setError("Date is required.");
      return;
    }

    try {
      await onSubmit({
        amount: form.amount,
        category: form.category,
        description: form.description,
        date: form.date
      });

      setForm((prev) => ({
        ...defaultForm,
        date: prev.date
      }));
    } catch (submitError) {
      setError(submitError.message || "Failed to add expense.");
    }
  }

  return (
    <form className="panel" onSubmit={handleSubmit}>
      <h2>💵 Add Expense</h2>
      <div className="form-grid">
        <label>
          Amount (₹)
          <input
            type="number"
            min="0"
            step="0.01"
            value={form.amount}
            onChange={(e) => updateField("amount", e.target.value)}
            required
          />
        </label>

        <label>
          Category
          <select value={form.category} onChange={(e) => updateField("category", e.target.value)} required>
            <option value="">Select category</option>
            {categoryOptions.map((option) => (
              <option key={option} value={option}>
                {CATEGORY_ICONS[option]} {option}
              </option>
            ))}
          </select>
        </label>

        <label>
          Date
          <input type="date" value={form.date} onChange={(e) => updateField("date", e.target.value)} required />
        </label>

        <label className="description-field">
          Description
          <input
            type="text"
            maxLength={300}
            value={form.description}
            onChange={(e) => updateField("description", e.target.value)}
            placeholder="Optional note"
          />
        </label>
      </div>

      {error ? <p className="error-text">{error}</p> : null}

      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Saving..." : "Add Expense"}
      </button>
    </form>
  );
}
