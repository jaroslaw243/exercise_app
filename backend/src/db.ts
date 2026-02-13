import Database from "better-sqlite3";
import type { Database as SqliteDatabase } from "better-sqlite3";
import path from "path";

export const db: SqliteDatabase = new Database(
  path.join(process.cwd(), "data", "app.db"),
);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");
