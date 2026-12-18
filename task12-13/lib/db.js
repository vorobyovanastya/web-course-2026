import path from 'path';
import Database from 'better-sqlite3';

const globalForDb = globalThis;

function createDb() {
  const dbPath = path.join(process.cwd(), 'database.sqlite');
  const db = new Database(dbPath);

  db.exec(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('income', 'expense'))
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      amount REAL NOT NULL,
      category_id INTEGER NOT NULL,
      date TEXT NOT NULL,
      comment TEXT,
      FOREIGN KEY (category_id) REFERENCES categories(id)
    );
  `);

  const { count } = db.prepare('SELECT COUNT(*) AS count FROM categories').get();
  if (count === 0) {
    db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)').run('Еда', 'expense');
    db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)').run('Транспорт', 'expense');
    db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)').run('Зарплата', 'income');
  }

  return db;
}

const db = globalForDb.__zenMoneyDb || createDb();
if (process.env.NODE_ENV !== 'production') {
  globalForDb.__zenMoneyDb = db;
}

export default db;
