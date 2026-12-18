'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';

export default function TransactionDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const [tx, setTx] = useState(null);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      fetch(`/api/transactions/${id}`).then(async (r) => ({ ok: r.ok, data: await r.json() })),
      fetch('/api/categories').then((r) => r.json()),
    ]).then(([txRes, cats]) => {
      setCategories(cats);
      if (!txRes.ok) setError(txRes.data.error || 'Не найдено');
      else setTx(txRes.data);
    });
  }, [id]);

  async function handleSave(e) {
    e.preventDefault();
    const res = await fetch(`/api/transactions/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        amount: tx.amount,
        category_id: tx.category_id,
        date: tx.date,
        comment: tx.comment || '',
      }),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error || 'Ошибка обновления');
    setTx(data);
    router.push('/');
  }

  async function handleDelete() {
    const res = await fetch(`/api/transactions/${id}`, { method: 'DELETE' });
    if (res.ok) router.push('/');
    else setError('Ошибка удаления');
  }

  if (error) return <p style={{ color: 'crimson' }}>{error}</p>;
  if (!tx) return <p>Загрузка...</p>;

  return (
    <div>
      <h1>Операция #{tx.id}</h1>
      <p>Категория: <b>{tx.category_name}</b> ({tx.type})</p>

      <form onSubmit={handleSave} style={{ display: 'grid', gap: 10, maxWidth: 400 }}>
        <input
          type="number"
          step="0.01"
          value={tx.amount}
          onChange={(e) => setTx({ ...tx, amount: e.target.value })}
          required
        />
        <select
          value={tx.category_id}
          onChange={(e) => setTx({ ...tx, category_id: Number(e.target.value) })}
        >
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <input
          type="date"
          value={tx.date}
          onChange={(e) => setTx({ ...tx, date: e.target.value })}
          required
        />
        <input
          type="text"
          value={tx.comment || ''}
          onChange={(e) => setTx({ ...tx, comment: e.target.value })}
        />
        <button type="submit">Сохранить изменения</button>
      </form>

      <button onClick={handleDelete} style={{ marginTop: 16, color: 'crimson' }}>
        Удалить операцию
      </button>
    </div>
  );
}
