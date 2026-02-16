import { ValidationError } from "../errors/httpErrors.js";
import { createExpenseIdempotent, getExpenses } from "../services/expenseService.js";
import { parseIdempotencyKey } from "../utils/idempotency.js";

export async function createExpense(req, res, next) {
  try {
    const idempotencyKey = parseIdempotencyKey(req.headers);

    if (!idempotencyKey) {
      throw new ValidationError("Idempotency-Key header is required and must be at least 8 characters");
    }

    const result = await createExpenseIdempotent({
      payload: req.validatedExpense,
      idempotencyKey
    });

    if (result.replayed) {
      res.setHeader("Idempotency-Replayed", "true");
    }

    return res.status(result.statusCode).json(result.data);
  } catch (error) {
    return next(error);
  }
}

export async function listExpenses(req, res, next) {
  try {
    const category = typeof req.query.category === "string" ? req.query.category.trim() : "";
    const sort = req.query.sort === "date_desc" ? "date_desc" : "created_desc";

    const expenses = await getExpenses({ category: category || null, sort });
    return res.json(expenses);
  } catch (error) {
    return next(error);
  }
}
