"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

export default function HomePage() {
  const [items, setItems] = useState([]);
  const [totals, setTotals] = useState({ income: 0, expense: 0, balance: 0 });
  const [categories, setCategories] = useState([]);
  const [selectedType, setSelectedType] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const qs = new URLSearchParams();
      if (selectedType) qs.set("type", selectedType);
      if (selectedCategory) qs.set("category_id", selectedCategory);

      const [txResp, catResp] = await Promise.all([
        fetch(`/api/transactions?${qs.toString()}`, { cache: "no-store" }),
        fetch("/api/categories", { cache: "no-store" })
      ]);

      if (!txResp.ok || !catResp.ok) {
        throw new Error("Не удалось загрузить данные с сервера");
      }

      const txPayload = await txResp.json();
      const catPayload = await catResp.json();

      setItems(Array.isArray(txPayload.transactions) ? txPayload.transactions : []);
      if (txPayload.totals) {
        setTotals(txPayload.totals);
      }
      setCategories(Array.isArray(catPayload) ? catPayload : []);
    } catch (err) {
      setError(err.message || "Ошибка загрузки");
    } finally {
      setLoading(false);
    }
  }, [selectedType, selectedCategory]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  return (
    <>
      <section className="stats-grid">
        <div className="panel">
          <span className="stat-label">Всего доходов</span>
          <span className="stat-value income-text">+{Number(totals.income).toFixed(2)}</span>
        </div>
        <div className="panel">
          <span className="stat-label">Всего расходов</span>
          <span className="stat-value expense-text">-{Number(totals.expense).toFixed(2)}</span>
        </div>
        <div className="panel">
          <span className="stat-label">Общий баланс</span>
          <span className={`stat-value ${totals.balance >= 0 ? "income-text" : "expense-text"}`}>
            {Number(totals.balance).toFixed(2)}
          </span>
        </div>
      </section>

      <section className="panel">
        <div className="filter-bar">
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            aria-label="Фильтр по типу"
          >
            <option value="">Все типы</option>
            <option value="income">Доходы</option>
            <option value="expense">Расходы</option>
          </select>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            aria-label="Фильтр по категории"
          >
            <option value="">Все категории</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
      </section>

      <section className="panel">
        <h2>История операций</h2>
        {error && <div className="error-box" style={{ marginTop: 10 }}>{error}</div>}
        {loading ? (
          <p className="muted" style={{ marginTop: 10 }}>Загрузка...</p>
        ) : items.length === 0 ? (
          <p className="muted" style={{ marginTop: 10 }}>Записей по выбранным фильтрам нет.</p>
        ) : (
          items.map((tx) => {
            const isIncome = tx.category_type === "income";
            return (
              <div key={tx.id} className="tx-row">
                <Link href={`/transaction/${tx.id}`} className="tx-link">
                  <div>
                    <strong>{tx.category_name}</strong>
                    <div className="muted">
                      {tx.date}
                      {tx.comment ? ` · ${tx.comment}` : ""}
                    </div>
                  </div>
                  <strong className={isIncome ? "income-text" : "expense-text"}>
                    {isIncome ? "+" : "-"}
                    {Number(tx.amount).toFixed(2)}
                  </strong>
                </Link>
              </div>
            );
          })
        )}
      </section>
    </>
  );
}
