'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [filters, setFilters] = useState({ type: '', category_id: '', from: '', to: '' });
  const [error, setError] = useState('');

  async function loadTransactions(nextFilters = filters) {
    setError('');
    const params = new URLSearchParams();
    if (nextFilters.type) params.set('type', nextFilters.type);
    if (nextFilters.category_id) params.set('category_id', nextFilters.category_id);
    if (nextFilters.from) params.set('from', nextFilters.from);
    if (nextFilters.to) params.set('to', nextFilters.to);

    const qs = params.toString();
    const res = await fetch('/api/transactions' + (qs ? `?${qs}` : ''));
    const data = await res.json();
    if (!res.ok) return setError(data.error || 'Ошибка загрузки');
    setItems(data);
  }

  useEffect(() => {
    fetch('/api/categories')
      .then((r) => r.json())
      .then(setCategories)
      .catch(() => setError('Не удалось загрузить категории'));
    loadTransactions({ type: '', category_id: '', from: '', to: '' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const income = items.filter((i) => i.type === 'income').reduce((s, i) => s + i.amount, 0);
  const expense = items.filter((i) => i.type === 'expense').reduce((s, i) => s + i.amount, 0);

  function updateFilter(key, value) {
    const next = { ...filters, [key]: value };
    setFilters(next);
    loadTransactions(next);
  }

  return (
    <div>
      <h1>Zen-Money</h1>
      {error && <p style={{ color: 'crimson' }}>{error}</p>}

      <div style={{ display: 'flex', gap: 24, marginBottom: 16 }}>
        <div>Доходы: <b>{income}</b></div>
        <div>Расходы: <b>{expense}</b></div>
        <div>Баланс: <b>{income - expense}</b></div>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
        <select value={filters.type} onChange={(e) => updateFilter('type', e.target.value)}>
          <option value="">Все типы</option>
          <option value="income">Доход</option>
          <option value="expense">Расход</option>
        </select>

        <select
          value={filters.category_id}
          onChange={(e) => updateFilter('category_id', e.target.value)}
        >
          <option value="">Все категории</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>

        <input type="date" value={filters.from} onChange={(e) => updateFilter('from', e.target.value)} />
        <input type="date" value={filters.to} onChange={(e) => updateFilter('to', e.target.value)} />
      </div>

      <ul>
        {items.map((t) => (
          <li key={t.id} style={{ marginBottom: 8 }}>
            <Link href={`/transaction/${t.id}`}>
              <b>{t.date}</b> — {t.category_name} ({t.type === 'income' ? '+' : '-'}{t.amount})
              {t.comment ? ` — ${t.comment}` : ''}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
