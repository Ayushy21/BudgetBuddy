import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { initializeDatabase } from "./db/index.js";

async function bootstrap() {
  const dbDir = path.dirname(env.DB_PATH);
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  await initializeDatabase();

  const app = createApp();
  app.listen(env.PORT, () => {
    // Keep startup log minimal and explicit for ops visibility.
    console.log(`Expense API listening on http://localhost:${env.PORT}`);
  });
}

bootstrap().catch((error) => {
  console.error("Failed to start server", error);
  process.exit(1);
});
