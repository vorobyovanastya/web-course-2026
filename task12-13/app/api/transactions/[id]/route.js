import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

function parseId(raw) {
  if (!/^\d+$/.test(String(raw || ""))) return null;
  return Number(raw);
}

export async function GET(_request, context) {
  const id = parseId(context?.params?.id);
  if (!id) {
    return NextResponse.json({ error: "Некорректный ID" }, { status: 400 });
  }

  const db = getDb();
  const row = db
    .prepare(
      `SELECT
        t.id, t.amount, t.category_id, t.date, t.comment,
        c.name AS category_name, c.type AS category_type
       FROM transactions t
       JOIN categories c ON c.id = t.category_id
       WHERE t.id = ?`
    )
    .get(id);

  if (!row) {
    return NextResponse.json({ error: "Операция не найдена" }, { status: 404 });
  }

  return NextResponse.json(row);
}

export async function PUT(request, context) {
  const id = parseId(context?.params?.id);
  if (!id) {
    return NextResponse.json({ error: "Некорректный ID" }, { status: 400 });
  }

  const body = await request.json();
  const amount = Number(body?.amount);
  const categoryId = Number(body?.category_id);
  const date = String(body?.date || "").trim();
  const comment = String(body?.comment || "").trim();

  if (!Number.isFinite(amount) || amount <= 0 || !Number.isInteger(categoryId) || categoryId <= 0 || !date) {
    return NextResponse.json({ error: "Некорректные данные" }, { status: 400 });
  }

  const db = getDb();
  const category = db.prepare("SELECT id FROM categories WHERE id = ?").get(categoryId);
  if (!category) {
    return NextResponse.json({ error: "Категория не найдена" }, { status: 404 });
  }

  const info = db
    .prepare("UPDATE transactions SET amount = ?, category_id = ?, date = ?, comment = ? WHERE id = ?")
    .run(amount, categoryId, date, comment, id);

  if (info.changes === 0) {
    return NextResponse.json({ error: "Операция не найдена" }, { status: 404 });
  }

  const updated = db
    .prepare(
      `SELECT
        t.id, t.amount, t.category_id, t.date, t.comment,
        c.name AS category_name, c.type AS category_type
       FROM transactions t
       JOIN categories c ON c.id = t.category_id
       WHERE t.id = ?`
    )
    .get(id);

  return NextResponse.json(updated);
}

export async function DELETE(_request, context) {
  const id = parseId(context?.params?.id);
  if (!id) {
    return NextResponse.json({ error: "Некорректный ID" }, { status: 400 });
  }

  const db = getDb();
  const info = db.prepare("DELETE FROM transactions WHERE id = ?").run(id);
  if (info.changes === 0) {
    return NextResponse.json({ error: "Операция не найдена" }, { status: 404 });
  }

  return NextResponse.json({ deleted: true, id });
}
