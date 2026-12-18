import { NextResponse } from 'next/server';
import db from '../../../../../lib/db';

function parseId(rawId) {
  const id = Number(rawId);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function GET(_request, context) {
  try {
    const { id: rawId } = await context.params;
    const id = parseId(rawId);
    if (!id) return NextResponse.json({ error: 'Некорректный id' }, { status: 400 });

    const row = db
      .prepare(`
        SELECT t.id, t.amount, t.category_id, t.date, t.comment,
               c.name AS category_name, c.type
        FROM transactions t
        JOIN categories c ON c.id = t.category_id
        WHERE t.id = ?
      `)
      .get(id);

    if (!row) return NextResponse.json({ error: 'Операция не найдена' }, { status: 404 });
    return NextResponse.json(row);
  } catch {
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 });
  }
}

export async function PUT(request, context) {
  try {
    const { id: rawId } = await context.params;
    const id = parseId(rawId);
    if (!id) return NextResponse.json({ error: 'Некорректный id' }, { status: 400 });

    const exists = db.prepare('SELECT id FROM transactions WHERE id = ?').get(id);
    if (!exists) return NextResponse.json({ error: 'Операция не найдена' }, { status: 404 });

    const body = await request.json();
    const amount = Number(body.amount);
    const categoryId = Number(body.category_id);
    const date = String(body.date || '').trim();
    const comment = String(body.comment || '').trim();

    if (!amount || amount <= 0 || !categoryId || !date) {
      return NextResponse.json({ error: 'Неверные данные операции' }, { status: 400 });
    }

    db.prepare(`
      UPDATE transactions
      SET amount = ?, category_id = ?, date = ?, comment = ?
      WHERE id = ?
    `).run(amount, categoryId, date, comment, id);

    const updated = db
      .prepare(`
        SELECT t.id, t.amount, t.category_id, t.date, t.comment,
               c.name AS category_name, c.type
        FROM transactions t
        JOIN categories c ON c.id = t.category_id
        WHERE t.id = ?
      `)
      .get(id);

    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 });
  }
}

export async function DELETE(_request, context) {
  try {
    const { id: rawId } = await context.params;
    const id = parseId(rawId);
    if (!id) return NextResponse.json({ error: 'Некорректный id' }, { status: 400 });

    const info = db.prepare('DELETE FROM transactions WHERE id = ?').run(id);
    if (info.changes === 0) {
      return NextResponse.json({ error: 'Операция не найдена' }, { status: 404 });
    }

    return NextResponse.json({ deleted: true, id });
  } catch {
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 });
  }
}
