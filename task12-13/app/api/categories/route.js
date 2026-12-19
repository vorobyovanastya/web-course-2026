import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET() {
  try {
    const db = getDb();
    const rows = db.prepare("SELECT id, name, type FROM categories ORDER BY id ASC").all();
    return NextResponse.json(rows);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const name = String(body?.name || "").trim();
    const type = body?.type === "income" ? "income" : body?.type === "expense" ? "expense" : null;

    if (!name || !type) {
      return NextResponse.json({ error: "Укажите название и тип категории" }, { status: 400 });
    }

    const db = getDb();
    const existing = db.prepare("SELECT id, name, type FROM categories WHERE name = ?").get(name);
    if (existing) {
      return NextResponse.json(existing, { status: 200 });
    }

    const info = db.prepare("INSERT INTO categories (name, type) VALUES (?, ?)").run(name, type);
    const created = db
      .prepare("SELECT id, name, type FROM categories WHERE id = ?")
      .get(Number(info.lastInsertRowid));

    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
