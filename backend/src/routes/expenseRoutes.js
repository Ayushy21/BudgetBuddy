import { Router } from "express";
import { createExpense, listExpenses } from "../controllers/expenseController.js";
import { validateExpenseInput } from "../middleware/validateExpense.js";

export const expenseRouter = Router();

expenseRouter.post("/expenses", validateExpenseInput, createExpense);
expenseRouter.get("/expenses", listExpenses);
