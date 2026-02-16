import crypto from "node:crypto";
import { getDb } from "../db/index.js";
import { ConflictError } from "../errors/httpErrors.js";
import { stableHash } from "../utils/idempotency.js";
import { centsToAmountString } from "../utils/money.js";

function mapExpenseRow(row) {
  return {
    id: row.id,
    amount: centsToAmountString(row.amount_cents),
    category: row.category,
    description: row.description || "",
    date: row.expense_date,
    created_at: row.created_at
  };
}

export async function createExpenseIdempotent({ payload, idempotencyKey }) {
  const db = await getDb();
  const requestHash = stableHash(payload);

  await db.exec("BEGIN IMMEDIATE TRANSACTION;");

  try {
    const existing = await db.get(
      `SELECT request_hash, status_code, response_body
       FROM idempotency_keys
       WHERE key = ?`,
      [idempotencyKey]
    );

    if (existing) {
      if (existing.request_hash !== requestHash) {
        throw new ConflictError("Idempotency key already used with a different payload");
      }

      await db.exec("COMMIT;");
      return {
        replayed: true,
        statusCode: existing.status_code,
        data: JSON.parse(existing.response_body)
      };
    }

    const expenseId = crypto.randomUUID();

    await db.run(
      `INSERT INTO expenses (id, amount_cents, category, description, expense_date)
       VALUES (?, ?, ?, ?, ?)`,
      [expenseId, payload.amountCents, payload.category, payload.description, payload.date]
    );

    const created = await db.get(
      `SELECT id, amount_cents, category, description, expense_date, created_at
       FROM expenses
       WHERE id = ?`,
      [expenseId]
    );

    const responseData = mapExpenseRow(created);

    await db.run(
      `INSERT INTO idempotency_keys (key, request_hash, status_code, response_body, expense_id)
       VALUES (?, ?, ?, ?, ?)`,
      [idempotencyKey, requestHash, 201, JSON.stringify(responseData), expenseId]
    );

    await db.exec("COMMIT;");

    return {
      replayed: false,
      statusCode: 201,
      data: responseData
    };
  } catch (error) {
    await db.exec("ROLLBACK;");
    throw error;
  }
}

export async function getExpenses({ category, sort }) {
  const db = await getDb();

  const whereClauses = [];
  const params = [];

  if (category) {
    whereClauses.push("category = ?");
    params.push(category);
  }

  const whereSQL = whereClauses.length ? `WHERE ${whereClauses.join(" AND ")}` : "";
  const orderSQL = sort === "date_desc" ? "ORDER BY expense_date DESC, created_at DESC" : "ORDER BY created_at DESC";

  const rows = await db.all(
    `SELECT id, amount_cents, category, description, expense_date, created_at
     FROM expenses
     ${whereSQL}
     ${orderSQL}`,
    params
  );

  return rows.map(mapExpenseRow);
}
