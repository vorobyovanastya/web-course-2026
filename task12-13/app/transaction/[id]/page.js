"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

export default function TransactionDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const txId = params?.id;

  const [tx, setTx] = useState(null);
  const [categories, setCategories] = useState([]);
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [date, setDate] = useState("");
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [state, setState] = useState("loading");

  useEffect(() => {
    if (!txId) return;
    let active = true;

    async function load() {
      try {
        const [txResp, catResp] = await Promise.all([
          fetch(`/api/transactions/${txId}`, { cache: "no-store" }),
          fetch("/api/categories", { cache: "no-store" })
        ]);
        if (!txResp.ok) {
          if (active) setState("missing");
          return;
        }
        const txData = await txResp.json();
        const catData = catResp.ok ? await catResp.json() : [];

        if (!active) return;
        setTx(txData);
        setCategories(Array.isArray(catData) ? catData : []);
        setAmount(String(txData.amount));
        setCategoryId(String(txData.category_id));
        setDate(txData.date);
        setComment(txData.comment || "");
        setState("ready");
      } catch {
        if (active) setState("missing");
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [txId]);

  async function handleSave(e) {
    e.preventDefault();
    setError("");
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError("Сумма должна быть больше нуля");
      return;
    }

    const resp = await fetch(`/api/transactions/${txId}`, {
      method: "PUT",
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
      setError(payload.error || "Ошибка обновления");
      return;
    }
    router.push("/");
  }

  async function handleDelete() {
    setError("");
    const resp = await fetch(`/api/transactions/${txId}`, { method: "DELETE" });
    if (!resp.ok) {
      setError("Не удалось удалить запись");
      return;
    }
    router.push("/");
  }

  if (state === "loading") return <p className="muted">Загрузка...</p>;
  if (state === "missing") return <p className="error-box">Операция не найдена.</p>;

  return (
    <section className="panel">
      <h2>Операция #{tx.id}</h2>
      {error && <div className="error-box" style={{ marginTop: 10 }}>{error}</div>}
      <form className="stack-form" style={{ marginTop: 12 }} onSubmit={handleSave}>
        <input
          type="number"
          step="0.01"
          min="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
        />
        <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name} ({cat.type === "income" ? "доход" : "расход"})
            </option>
          ))}
        </select>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        <input
          type="text"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Комментарий"
        />
        <div className="filter-bar">
          <button type="submit">Сохранить изменения</button>
          <button type="button" className="danger-btn" onClick={handleDelete}>
            Удалить операцию
          </button>
        </div>
      </form>
    </section>
  );
}
