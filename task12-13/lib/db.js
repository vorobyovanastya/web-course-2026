import Database from "better-sqlite3";
import fs from "fs";
import path from "path";

const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const dbFile = isServerless
  ? path.join("/tmp", "zen-money-v2.sqlite")
  : path.join(process.cwd(), "zen-money-v2.sqlite");

const globalState = globalThis;

function seedDefaultCategories(db) {
  const row = db.prepare("SELECT COUNT(*) AS total FROM categories").get();
  if (row.total > 0) return;

  const stmt = db.prepare("INSERT INTO categories (name, type) VALUES (?, ?)");
  const defaults = [
    ["Стипендия / Доход", "income"],
    ["Питание", "expense"],
    ["Проезд", "expense"],
    ["Подписки и быт", "expense"]
  ];
  for (const [name, type] of defaults) {
    stmt.run(name, type);
  }
}

export function getDb() {
  if (!globalState.__zenMoneyDbInstance) {
    fs.mkdirSync(path.dirname(dbFile), { recursive: true });
    const db = new Database(dbFile);
    db.pragma("journal_mode = WAL");
    db.pragma("foreign_keys = ON");

    db.exec(`
      CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE,
        type TEXT NOT NULL CHECK(type IN ('income', 'expense'))
      );

      CREATE TABLE IF NOT EXISTS transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        amount REAL NOT NULL CHECK(amount > 0),
        category_id INTEGER NOT NULL,
        date TEXT NOT NULL,
        comment TEXT NOT NULL DEFAULT '',
        FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT
      );
    `);

    seedDefaultCategories(db);
    globalState.__zenMoneyDbInstance = db;
  }

  return globalState.__zenMoneyDbInstance;
}
