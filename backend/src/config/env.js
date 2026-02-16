import path from "node:path";

function normalizeDbPath(rawPath) {
  if (path.isAbsolute(rawPath)) {
    return rawPath;
  }
  return path.resolve(process.cwd(), rawPath);
}

export const env = {
  PORT: Number(process.env.PORT || 4000),
  NODE_ENV: process.env.NODE_ENV || "development",
  DB_PATH: normalizeDbPath(process.env.DB_PATH || "./data/expenses.db")
};
