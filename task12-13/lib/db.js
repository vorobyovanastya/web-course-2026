import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const globalForDb = globalThis;

function findFile(relPaths) {
  const roots = [process.cwd(), path.join(process.cwd(), "task12-13")];
  for (const root of roots) {
    for (const rel of relPaths) {
      const full = path.join(root, rel);
      if (fs.existsSync(full)) return full;
    }
  }
  return null;
}

function loadInitSqlJs() {
  const jsPath = findFile([
    "node_modules/sql.js/dist/sql-wasm.js",
    ".next/server/chunks/sql-wasm.js",
  ]);
  if (!jsPath) {
    throw new Error("sql-wasm.js not found");
  }

  const code = fs.readFileSync(jsPath, "utf8");
  const sandbox = {
    module: { exports: {} },
    exports: {},
    require,
    console,
    process,
    Buffer,
    __dirname: path.dirname(jsPath),
    __filename: jsPath,
  };
  sandbox.exports = sandbox.module.exports;

  vm.runInNewContext(code, sandbox, { filename: jsPath });

  const exported = sandbox.module.exports;
  if (typeof exported === "function") return exported;
  if (exported && typeof exported.default === "function") return exported.default;
  if (typeof sandbox.initSqlJs === "function") return sandbox.initSqlJs;

  throw new Error("initSqlJs not found in sql-wasm.js");
}

function getDbFilePath() {
  if (process.env.VERCEL) {
    return "/tmp/zen-money.sqlite";
  }
  return path.join(process.cwd(), "data", "zen-money.sqlite");
}

function initSchema(rawDb) {
  rawDb.run(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      type TEXT NOT NULL CHECK (type IN ('income', 'expense'))
    );
  `);

  rawDb.run(`
    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      amount REAL NOT NULL,
      category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
      date TEXT,
      comment TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  const existing = rawDb.exec("SELECT COUNT(*) AS cnt FROM categories;");
  const count = existing?.[0]?.values?.[0]?.[0] ?? 0;

  if (count === 0) {
    rawDb.run(`
      INSERT INTO categories (name, type) VALUES
        ('Salary', 'income'),
        ('Freelance', 'income'),
        ('Groceries', 'expense'),
        ('Transport', 'expense'),
        ('Cafe', 'expense');
    `);
  }
}

export function saveDb(rawDb) {
  const dbFilePath = getDbFilePath();
  fs.mkdirSync(path.dirname(dbFilePath), { recursive: true });
  fs.writeFileSync(dbFilePath, Buffer.from(rawDb.export()));
}

function wrapDb(rawDb) {
  return {
    raw: rawDb,
    exec(sql) {
      rawDb.run(sql);
      saveDb(rawDb);
    },
    prepare(sql) {
      return {
        all(...params) {
          const stmt = rawDb.prepare(sql);
          if (params.length > 0) stmt.bind(params);
          const rows = [];
          while (stmt.step()) {
            rows.push(stmt.getAsObject());
          }
          stmt.free();
          return rows;
        },
        run(...params) {
          rawDb.run(sql, params);
          const info = rawDb.exec("SELECT last_insert_rowid() AS id, changes() AS changes;");
          const lastInsertRowid = info?.[0]?.values?.[0]?.[0] ?? null;
          const changes = info?.[0]?.values?.[0]?.[1] ?? 0;
          saveDb(rawDb);
          return { lastInsertRowid, changes };
        },
      };
    },
  };
}

export async function getDb() {
  if (globalForDb.__zenMoneyDbWrapper) {
    return globalForDb.__zenMoneyDbWrapper;
  }

  const initSqlJs = loadInitSqlJs();
  const wasmPath = findFile([
    "node_modules/sql.js/dist/sql-wasm.wasm",
    ".next/server/chunks/sql-wasm.wasm",
  ]);
  if (!wasmPath) {
    throw new Error("sql-wasm.wasm not found");
  }

  const wasmBinary = fs.readFileSync(wasmPath);
  const SQL = await initSqlJs({ wasmBinary });

  const dbFilePath = getDbFilePath();
  const rawDb = fs.existsSync(dbFilePath)
    ? new SQL.Database(fs.readFileSync(dbFilePath))
    : new SQL.Database();

  initSchema(rawDb);
  saveDb(rawDb);

  const wrapper = wrapDb(rawDb);
  globalForDb.__zenMoneyDbWrapper = wrapper;
  return wrapper;
}

export default getDb;
