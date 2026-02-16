# Expense Tracker

A production-quality minimal full-stack Expense Tracker built with `Node.js + Express`, `SQLite`, and `React`.

## Architecture

```text
budgetbuddy-expense-tracker/
  backend/
    src/
      app.js
      server.js
      config/env.js
      controllers/expenseController.js
      db/index.js
      errors/httpErrors.js
      middleware/errorHandler.js
      middleware/validateExpense.js
      routes/expenseRoutes.js
      services/expenseService.js
      utils/idempotency.js
      utils/money.js
    package.json
    .env.example
  frontend/
    src/
      api/client.js
      components/ExpenseForm.jsx
      components/ExpenseTable.jsx
      App.jsx
      main.jsx
      styles.css
    package.json
    .env.example
  README.md
```

## Why SQLite

- SQLite is a strong fit for a personal finance app MVP: lightweight, ACID-compliant, and zero external infrastructure.
- It handles transactional guarantees we need for idempotent writes and duplicate-submit protection.
- Tradeoff: for multi-instance high-concurrency cloud deployments, move to Postgres later. The service layer is structured so that swap is straightforward.

## Backend Design Decisions

1. Money safety: `amount` is persisted as `amount_cents` integer, never as floating-point.
2. Idempotency: `POST /expenses` requires `Idempotency-Key` and stores request hash + response in an `idempotency_keys` table.
3. Duplicate submit/network retry handling: if same key + same payload reappears, API returns the exact stored response safely.
4. Validation: strict request validation with `zod`; negative amounts rejected.
5. Clean layering: routes -> controller -> service -> db utilities.

## API

### POST `/expenses`

Creates an expense idempotently.

Headers:
- `Content-Type: application/json`
- `Idempotency-Key: <unique-key-per-user-action>`

Body:

```json
{
  "amount": "12.50",
  "category": "Food",
  "description": "Lunch",
  "date": "2026-02-16"
}
```

Validation rules:
- `amount` required, non-negative, max 2 decimals
- `category` required
- `date` required ISO date (`YYYY-MM-DD`)

### GET `/expenses?category=Food&sort=date_desc`

Returns expenses, with optional category filter and sort by newest date.

## Setup

### 1) Install dependencies

```bash
npm install --prefix backend
npm install --prefix frontend
```

### 2) Configure env

```bash
copy backend/.env.example backend/.env
copy frontend/.env.example frontend/.env
```

### 3) Run backend

```bash
npm run dev:backend
```

Backend defaults to `http://localhost:4000`.

### 4) Run frontend

```bash
npm run dev:frontend
```

Frontend defaults to `http://localhost:5173`.

## Deployment

### Backend on Render

1. Create a new Web Service from the backend folder.
2. Build command: `npm install`
3. Start command: `npm run start`
4. Set env vars: `PORT`, `DB_PATH`.
5. Use a persistent disk for SQLite file path (example `/var/data/expenses.db`).

### Frontend on Vercel

1. Import frontend project.
2. Build command: `npm run build`
3. Output directory: `dist`
4. Add env var: `VITE_API_BASE_URL=https://<your-render-backend>/api`

## Tradeoffs

- SQLite keeps deployment simple and reliable for single-instance workloads.
- `Idempotency-Key` is mandatory for correctness under retries.
- API returns amount as decimal string to avoid precision drift.

## Future improvements

- Add authentication and multi-user tenancy.
- Add per-category analytics endpoint.
- Add E2E tests (Playwright) and CI pipeline.
