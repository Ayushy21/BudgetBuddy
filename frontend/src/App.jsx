import { useEffect, useMemo, useState } from "react";
import { createExpense, fetchExpenses } from "./api/client";
import { ExpenseForm } from "./components/ExpenseForm";
import { CategorySummary, ExpenseTable, VisibleTotal } from "./components/ExpenseTable";
import "./styles.css";

const PENDING_KEY = "expense_pending_submission";

const CATEGORY_ICONS = {
  Food: "🍽️",
  Transport: "🚗",
  Utilities: "⚡",
  Housing: "🏠",
  Health: "🏥",
  Shopping: "🛍️",
  Other: "📌"
};

function getUniqueCategories(expenses) {
  return Array.from(new Set(expenses.map((item) => item.category))).sort();
}

function buildIdempotencyKey() {
  if (window.crypto?.randomUUID) {
    return window.crypto.randomUUID();
  }

  return `expense-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export default function App() {
  const [expenses, setExpenses] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadExpenses(nextCategory = categoryFilter) {
    setError("");
    setIsLoading(true);

    try {
      const data = await fetchExpenses({
        category: nextCategory,
        sort: "date_desc"
      });
      setExpenses(data);
    } catch (loadError) {
      setError(loadError.message || "Failed to load expenses.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadExpenses();
  }, []);

  useEffect(() => {
    const pendingRaw = sessionStorage.getItem(PENDING_KEY);
    if (!pendingRaw) {
      return;
    }

    let pending;
    try {
      pending = JSON.parse(pendingRaw);
    } catch {
      sessionStorage.removeItem(PENDING_KEY);
      return;
    }

    (async () => {
      try {
        await createExpense(pending.payload, pending.idempotencyKey);
      } catch {
        // Keep pending item so user can retry on next attempt.
        return;
      }

      sessionStorage.removeItem(PENDING_KEY);
      await loadExpenses();
    })();
  }, []);

  async function handleCreateExpense(payload) {
    setIsSubmitting(true);

    const idempotencyKey = buildIdempotencyKey();
    sessionStorage.setItem(PENDING_KEY, JSON.stringify({ payload, idempotencyKey }));

    try {
      await createExpense(payload, idempotencyKey);
      sessionStorage.removeItem(PENDING_KEY);
      await loadExpenses();
    } finally {
      setIsSubmitting(false);
    }
  }

  const categories = useMemo(() => getUniqueCategories(expenses), [expenses]);

  return (
    <main className="app-shell">
      <section className="header">
        <h1>BudgetBuddy</h1>
        <p>Smart expense tracking with instant insights in Indian Rupees</p>
      </section>

      <ExpenseForm onSubmit={handleCreateExpense} isSubmitting={isSubmitting} />

      <section className="controls panel">
        <h2>📊 Filters</h2>
        <div className="control-row">
          <label>
            Category
            <select
              value={categoryFilter}
              onChange={(event) => {
                const next = event.target.value;
                setCategoryFilter(next);
                loadExpenses(next);
              }}
            >
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {CATEGORY_ICONS[category]} {category}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <VisibleTotal expenses={expenses} />
      <CategorySummary expenses={expenses} />
      <ExpenseTable expenses={expenses} isLoading={isLoading} error={error} />
    </main>
  );
}
