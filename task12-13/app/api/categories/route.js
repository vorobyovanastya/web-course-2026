import { NextResponse } from 'next/server';
import getDb from '@/lib/db';

export async function GET() {
  try {
    const db = await getDb();
    const rows = db.prepare('SELECT * FROM categories ORDER BY id DESC').all();
    return NextResponse.json(rows);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const db = await getDb();
    const { name, type } = await request.json();
    const info = db
      .prepare('INSERT INTO categories (name, type) VALUES (?, ?)')
      .run(name, type);
    return NextResponse.json({ id: info.lastInsertRowid, name, type }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
