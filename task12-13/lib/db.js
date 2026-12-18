import fs from "node:fs";
import path from "node:path";
import initSqlJs from "sql.js";

const globalForDb = globalThis;

function findWasmPath() {
  const candidates = [
    path.join(process.cwd(), "node_modules/sql.js/dist/sql-wasm.wasm"),
    path.join(process.cwd(), "task12-13/node_modules/sql.js/dist/sql-wasm.wasm"),
    path.join(process.cwd(), ".next/server/chunks/sql-wasm.wasm"),
    path.join(process.cwd(), "task12-13/.next/server/chunks/sql-wasm.wasm"),
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }

  throw new Error("sql-wasm.wasm not found: " + candidates.join(", "));
}

function getDbFilePath() {
  if (process.env.VERCEL) {
    return "/tmp/zen-money.sqlite";
  }
  return path.join(process.cwd(), "data", "zen-money.sqlite");
}

function initSchema(db) {
  db.run(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      type TEXT NOT NULL CHECK (type IN ('income', 'expense'))
    );
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      amount REAL NOT NULL,
      type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
      category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  const existing = db.exec("SELECT COUNT(*) AS cnt FROM categories;");
  const count = existing?.[0]?.values?.[0]?.[0] ?? 0;

  if (count === 0) {
    db.run(`
      INSERT INTO categories (name, type) VALUES
        ('Salary', 'income'),
        ('Freelance', 'income'),
        ('Groceries', 'expense'),
        ('Transport', 'expense'),
        ('Cafe', 'expense');
    `);
  }
}

export async function getDb() {
  if (globalForDb.__zenMoneyDb) {
    return globalForDb.__zenMoneyDb;
  }

  const wasmPath = findWasmPath();
  const wasmBinary = fs.readFileSync(wasmPath);
  const SQL = await initSqlJs({ wasmBinary });

  const dbFilePath = getDbFilePath();
  let db;

  if (fs.existsSync(dbFilePath)) {
    db = new SQL.Database(fs.readFileSync(dbFilePath));
  } else {
    db = new SQL.Database();
  }

  initSchema(db);
  saveDb(db);

  globalForDb.__zenMoneyDb = db;
  return db;
}

export function saveDb(db) {
  const dbFilePath = getDbFilePath();
  fs.mkdirSync(path.dirname(dbFilePath), { recursive: true });
  fs.writeFileSync(dbFilePath, Buffer.from(db.export()));
}

export function queryAll(db, sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}
