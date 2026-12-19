"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function AddRecordPage() {
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [comment, setComment] = useState("");
  const [newCatName, setNewCatName] = useState("");
  const [newCatType, setNewCatType] = useState("expense");
  const [error, setError] = useState("");

  async function loadCategories(selectId = null) {
    const resp = await fetch("/api/categories", { cache: "no-store" });
    const data = await resp.json();
    if (Array.isArray(data)) {
      setCategories(data);
      if (selectId) {
        setCategoryId(String(selectId));
      } else if (data.length > 0 && !categoryId) {
        setCategoryId(String(data[0].id));
      }
    }
  }

  useEffect(() => {
    loadCategories();
  }, []);

  async function handleAddCategory(e) {
    e.preventDefault();
    setError("");
    const trimmed = newCatName.trim();
    if (!trimmed) return;

    const resp = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: trimmed, type: newCatType })
    });
    const payload = await resp.json();
    if (!resp.ok) {
      setError(payload.error || "Не удалось создать категорию");
      return;
    }
    setNewCatName("");
    await loadCategories(payload.id);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0 || !categoryId || !date) {
      setError("Проверьте сумму, категорию и дату");
      return;
    }

    const resp = await fetch("/api/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: numericAmount,
        category_id: Number(categoryId),
        date,
        comment: comment.trim()
      })
    });

    const payload = await resp.json();
    if (!resp.ok) {
      setError(payload.error || "Не удалось сохранить операцию");
      return;
    }

    router.push("/");
  }

  return (
    <>
      <section className="panel">
        <h2>Добавить операцию</h2>
        {error && <div className="error-box" style={{ marginTop: 10 }}>{error}</div>}
        <form className="stack-form" style={{ marginTop: 12 }} onSubmit={handleSubmit}>
          <input
            type="number"
            step="0.01"
            min="0.01"
            placeholder="Сумма"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            required
          >
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name} ({cat.type === "income" ? "доход" : "расход"})
              </option>
            ))}
          </select>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="Комментарий (необязательно)"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
          <button type="submit">Сохранить операцию</button>
        </form>
      </section>

      <section className="panel">
        <h3>Новая категория</h3>
        <form className="filter-bar" style={{ marginTop: 10 }} onSubmit={handleAddCategory}>
          <input
            type="text"
            placeholder="Название категории"
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            required
          />
          <select value={newCatType} onChange={(e) => setNewCatType(e.target.value)}>
            <option value="expense">Расход</option>
            <option value="income">Доход</option>
          </select>
          <button type="submit">Создать</button>
        </form>
      </section>
    </>
  );
}
