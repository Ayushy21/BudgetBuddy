import { z } from "zod";
import { ValidationError } from "../errors/httpErrors.js";
import { parseAmountToCents } from "../utils/money.js";

const expensePayloadSchema = z.object({
  amount: z.union([z.string(), z.number()]),
  category: z.string().trim().min(1, "category is required").max(80),
  description: z.string().trim().max(300).optional().default(""),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "date must be YYYY-MM-DD")
});

export function validateExpenseInput(req, _res, next) {
  const parsed = expensePayloadSchema.safeParse(req.body);

  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message || "Invalid request body";
    return next(new ValidationError(firstIssue));
  }

  let amountCents;
  try {
    amountCents = parseAmountToCents(parsed.data.amount);
  } catch (error) {
    return next(new ValidationError(error.message));
  }

  req.validatedExpense = {
    amountCents,
    category: parsed.data.category.trim(),
    description: parsed.data.description.trim(),
    date: parsed.data.date
  };

  return next();
}
