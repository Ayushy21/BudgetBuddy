function formatCurrency(amountString) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR"
  }).format(Number(amountString));
}

const CATEGORY_ICONS = {
  Food: "🍽️",
  Transport: "🚗",
  Utilities: "⚡",
  Housing: "🏠",
  Health: "🏥",
  Shopping: "🛍️",
  Other: "📌"
};

export function ExpenseTable({ expenses, isLoading, error }) {
  if (isLoading) {
    return (
      <div className="panel">
        <h2>📋 Expenses</h2>
        <p>Loading expenses...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="panel">
        <h2>📋 Expenses</h2>
        <p className="error-text">{error}</p>
      </div>
    );
  }

  if (!expenses.length) {
    return (
      <div className="panel">
        <h2>📋 Expenses</h2>
        <p style={{ color: "#a0aec0", marginTop: "10px" }}>No expenses found. Start adding expenses to track your spending!</p>
      </div>
    );
  }

  return (
    <div className="panel">
      <h2>📋 Expenses</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Category</th>
              <th>Description</th>
              <th className="numeric">Amount</th>
            </tr>
          </thead>
          <tbody>
            {expenses.map((expense) => (
              <tr key={expense.id}>
                <td>{expense.date}</td>
                <td><span className="category-icon">{CATEGORY_ICONS[expense.category]}</span>{expense.category}</td>
                <td>{expense.description || "-"}</td>
                <td className="numeric">{formatCurrency(expense.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function VisibleTotal({ expenses }) {
  const total = expenses.reduce((sum, expense) => sum + Number(expense.amount), 0);

  return (
    <div className="panel total-panel">
      <h2>💚 Visible Total</h2>
      <p>
        {new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR"
        }).format(total)}
      </p>
    </div>
  );
}

export function CategorySummary({ expenses }) {
  const grouped = expenses.reduce((acc, expense) => {
    acc[expense.category] = (acc[expense.category] || 0) + Number(expense.amount);
    return acc;
  }, {});

  const entries = Object.entries(grouped).sort((a, b) => b[1] - a[1]);

  return (
    <div className="panel">
      <h2>📊 Spending by Category</h2>
      {entries.length === 0 ? (
        <p style={{ color: "#a0aec0", marginTop: "10px" }}>No data yet. Add your first expense!</p>
      ) : (
        <ul className="summary-list">
          {entries.map(([category, value]) => (
            <li key={category}>
              <span>
                <span className="category-icon">{CATEGORY_ICONS[category]}</span>
                {category}
              </span>
              <strong>
                {new Intl.NumberFormat("en-IN", {
                  style: "currency",
                  currency: "INR"
                }).format(value)}
              </strong>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
