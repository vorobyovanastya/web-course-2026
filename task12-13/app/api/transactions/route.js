import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET(request) {
  try {
    const db = getDb();
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get("category_id");
    const type = searchParams.get("type");

    let sql = `
      SELECT
        t.id,
        t.amount,
        t.category_id,
        t.date,
        t.comment,
        c.name AS category_name,
        c.type AS category_type
      FROM transactions t
      JOIN categories c ON c.id = t.category_id
      WHERE 1 = 1
    `;
    const params = [];

    if (categoryId && /^\d+$/.test(categoryId)) {
      sql += " AND t.category_id = ?";
      params.push(Number(categoryId));
    }
    if (type === "income" || type === "expense") {
      sql += " AND c.type = ?";
      params.push(type);
    }

    sql += " ORDER BY t.date DESC, t.id DESC";
    const transactions = db.prepare(sql).all(...params);

    const aggRows = db
      .prepare(
        `SELECT c.type, COALESCE(SUM(t.amount), 0) AS total
         FROM transactions t
         JOIN categories c ON c.id = t.category_id
         GROUP BY c.type`
      )
      .all();

    let income = 0;
    let expense = 0;
    for (const r of aggRows) {
      if (r.type === "income") income = Number(r.total);
      if (r.type === "expense") expense = Number(r.total);
    }

    return NextResponse.json({
      transactions,
      totals: {
        income,
        expense,
        balance: income - expense
      }
    });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const amount = Number(body?.amount);
    const categoryId = Number(body?.category_id);
    const date = String(body?.date || "").trim();
    const comment = String(body?.comment || "").trim();

    if (!Number.isFinite(amount) || amount <= 0 || !Number.isInteger(categoryId) || categoryId <= 0 || !date) {
      return NextResponse.json({ error: "Некорректные поля операции" }, { status: 400 });
    }

    const db = getDb();
    const category = db.prepare("SELECT id FROM categories WHERE id = ?").get(categoryId);
    if (!category) {
      return NextResponse.json({ error: "Категория не найдена" }, { status: 404 });
    }

    const info = db
      .prepare("INSERT INTO transactions (amount, category_id, date, comment) VALUES (?, ?, ?, ?)")
      .run(amount, categoryId, date, comment);

    const created = db
      .prepare(
        `SELECT
          t.id, t.amount, t.category_id, t.date, t.comment,
          c.name AS category_name, c.type AS category_type
         FROM transactions t
         JOIN categories c ON c.id = t.category_id
         WHERE t.id = ?`
      )
      .get(Number(info.lastInsertRowid));

    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
