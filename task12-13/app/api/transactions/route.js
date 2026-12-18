import { NextResponse } from 'next/server';
import getDb from '@/lib/db';

export async function GET() {
  try {
    const db = await getDb();
    const rows = db
      .prepare(
        `SELECT t.*, c.name AS category_name, c.type AS category_type
         FROM transactions t
         LEFT JOIN categories c ON c.id = t.category_id
         ORDER BY t.date DESC, t.id DESC`
      )
      .all();
    return NextResponse.json(rows);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const db = await getDb();
    const { amount, category_id, date, comment } = await request.json();
    const info = db
      .prepare(
        'INSERT INTO transactions (amount, category_id, date, comment) VALUES (?, ?, ?, ?)'
      )
      .run(amount, category_id, date, comment ?? null);
    return NextResponse.json(
      { id: info.lastInsertRowid, amount, category_id, date, comment: comment ?? null },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
