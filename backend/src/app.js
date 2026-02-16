import express from "express";
import cors from "cors";
import { expenseRouter } from "./routes/expenseRoutes.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: "1mb" }));

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.use("/api", expenseRouter);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
