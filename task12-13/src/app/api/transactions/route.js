import { NextResponse } from 'next/server';
import db from '../../../../lib/db';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get('category_id');
    const type = searchParams.get('type');
    const from = searchParams.get('from');
    const to = searchParams.get('to');

    let sql = `
      SELECT t.id, t.amount, t.category_id, t.date, t.comment,
             c.name AS category_name, c.type
      FROM transactions t
      JOIN categories c ON c.id = t.category_id
      WHERE 1=1
    `;
    const params = [];

    if (categoryId) {
      sql += ' AND t.category_id = ?';
      params.push(Number(categoryId));
    }
    if (type) {
      sql += ' AND c.type = ?';
      params.push(type);
    }
    if (from) {
      sql += ' AND t.date >= ?';
      params.push(from);
    }
    if (to) {
      sql += ' AND t.date <= ?';
      params.push(to);
    }

    sql += ' ORDER BY t.date DESC, t.id DESC';
    const rows = db.prepare(sql).all(...params);
    return NextResponse.json(rows);
  } catch {
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const amount = Number(body.amount);
    const categoryId = Number(body.category_id);
    const date = String(body.date || '').trim();
    const comment = String(body.comment || '').trim();

    if (!amount || amount <= 0 || !categoryId || !date) {
      return NextResponse.json(
        { error: 'Заполните сумму (> 0), категорию и дату' },
        { status: 400 }
      );
    }

    const cat = db.prepare('SELECT id FROM categories WHERE id = ?').get(categoryId);
    if (!cat) {
      return NextResponse.json({ error: 'Категория не найдена' }, { status: 400 });
    }

    const info = db
      .prepare('INSERT INTO transactions (amount, category_id, date, comment) VALUES (?, ?, ?, ?)')
      .run(amount, categoryId, date, comment);

    const created = db
      .prepare(`
        SELECT t.id, t.amount, t.category_id, t.date, t.comment,
               c.name AS category_name, c.type
        FROM transactions t
        JOIN categories c ON c.id = t.category_id
        WHERE t.id = ?
      `)
      .get(info.lastInsertRowid);

    return NextResponse.json(created, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 });
  }
}
