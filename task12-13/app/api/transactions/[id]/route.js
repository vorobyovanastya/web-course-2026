import { NextResponse } from 'next/server';
import getDb from '@/lib/db';

export async function DELETE(_request, context) {
  try {
    const db = await getDb();
    const { id } = await context.params;
    const info = db.prepare('DELETE FROM transactions WHERE id = ?').run(Number(id));
    return NextResponse.json({ deleted: info.changes > 0 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
