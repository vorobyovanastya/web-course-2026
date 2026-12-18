'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AddPage() {
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [comment, setComment] = useState('');
  const [catName, setCatName] = useState('');
  const [catType, setCatType] = useState('expense');
  const [error, setError] = useState('');

  async function loadCategories() {
    const res = await fetch('/api/categories');
    const data = await res.json();
    setCategories(data);
    if (data[0] && !categoryId) setCategoryId(String(data[0].id));
  }

  useEffect(() => {
    loadCategories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleAddTransaction(e) {
    e.preventDefault();
    setError('');
    const res = await fetch('/api/transactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount, category_id: categoryId, date, comment }),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error || 'Ошибка сохранения');
    router.push('/');
  }

  async function handleAddCategory(e) {
    e.preventDefault();
    setError('');
    const res = await fetch('/api/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: catName, type: catType }),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error || 'Ошибка создания категории');
    setCatName('');
    await loadCategories();
    setCategoryId(String(data.id));
  }

  return (
    <div>
      <h1>Добавить операцию</h1>
      {error && <p style={{ color: 'crimson' }}>{error}</p>}

      <form onSubmit={handleAddTransaction} style={{ display: 'grid', gap: 10, maxWidth: 400 }}>
        <input
          type="number"
          step="0.01"
          placeholder="Сумма"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
        />
        <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} ({c.type})
            </option>
          ))}
        </select>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        <input
          type="text"
          placeholder="Комментарий"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
        <button type="submit">Сохранить</button>
      </form>

      <h2 style={{ marginTop: 32 }}>Новая категория</h2>
      <form onSubmit={handleAddCategory} style={{ display: 'flex', gap: 8 }}>
        <input
          type="text"
          placeholder="Название"
          value={catName}
          onChange={(e) => setCatName(e.target.value)}
          required
        />
        <select value={catType} onChange={(e) => setCatType(e.target.value)}>
          <option value="expense">Расход</option>
          <option value="income">Доход</option>
        </select>
        <button type="submit">Создать</button>
      </form>
    </div>
  );
}
