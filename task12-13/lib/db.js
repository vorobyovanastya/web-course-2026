import fs from 'fs';
import path from 'path';
import initSqlJs from 'sql.js';

const globalForDb = globalThis;

function createStatementAdapter(sqlDb, sql, save) {
  const normalizeParams = (params) => {
    if (params.length === 1 && Array.isArray(params[0])) {
      return params[0];
    }
    return params;
  };

  const queryAll = (...params) => {
    const stmt = sqlDb.prepare(sql);
    try {
      const bound = normalizeParams(params);
      if (bound.length > 0) {
        stmt.bind(bound);
      }
      const rows = [];
      while (stmt.step()) {
        rows.push(stmt.getAsObject());
      }
      return rows;
    } finally {
      stmt.free();
    }
  };

  return {
    all(...params) {
      return queryAll(...params);
    },
    get(...params) {
      const rows = queryAll(...params);
      return rows[0];
    },
    run(...params) {
      const bound = normalizeParams(params);
      sqlDb.run(sql, bound);

      const changesRes = sqlDb.exec('SELECT changes() AS changes');
      const changes = changesRes[0]?.values?.[0]?.[0] ?? 0;

      const lastIdRes = sqlDb.exec('SELECT last_insert_rowid() AS id');
      const lastInsertRowid = lastIdRes[0]?.values?.[0]?.[0] ?? 0;

      save();
      return { changes, lastInsertRowid };
    },
  };
}

async function createDb() {
  const dbPath = path.join(process.cwd(), 'database.sqlite');
  const isVercel = Boolean(process.env.VERCEL);
  const persistToDisk = !isVercel;

  const wasmPath = path.join(process.cwd(), 'node_modules', 'sql.js', 'dist', 'sql-wasm.wasm');
  const SQL = await initSqlJs(
    fs.existsSync(wasmPath) ? { locateFile: () => wasmPath } : undefined
  );

  const sqlDb = fs.existsSync(dbPath)
    ? new SQL.Database(fs.readFileSync(dbPath))
    : new SQL.Database();

  const save = () => {
    if (!persistToDisk) return;
    try {
      fs.writeFileSync(dbPath, Buffer.from(sqlDb.export()));
    } catch {
      // На Vercel файловая система read-only / временная
    }
  };

  const db = {
    exec(sql) {
      sqlDb.exec(sql);
      save();
    },
    prepare(sql) {
      return createStatementAdapter(sqlDb, sql, save);
    },
  };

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

  const row = db.prepare('SELECT COUNT(*) AS count FROM categories').get();
  if ((row?.count ?? 0) === 0) {
    db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)').run('Еда', 'expense');
    db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)').run('Транспорт', 'expense');
    db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)').run('Зарплата', 'income');
  }

  return db;
}

export async function getDb() {
  if (!globalForDb.__zenMoneyDbPromise) {
    globalForDb.__zenMoneyDbPromise = createDb();
  }
  return globalForDb.__zenMoneyDbPromise;
}

export default getDb;
