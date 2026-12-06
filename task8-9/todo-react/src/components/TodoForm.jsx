import { useState } from 'react';

export function TodoForm({ onAddTodo }) {
  const [title, setTitle] = useState('');
  const [completed, setCompleted] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;

    onAddTodo(trimmed, completed);
    setTitle('');
    setCompleted(false);
  }

  return (
    <form onSubmit={handleSubmit} className="todo-form">
      <input
        type="text"
        placeholder="Новая задача..."
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      <select
        aria-label="Статус новой задачи"
        value={completed ? 'completed' : 'active'}
        onChange={(e) => setCompleted(e.target.value === 'completed')}
      >
        <option value="active">Невыполненная</option>
        <option value="completed">Выполненная</option>
      </select>

      <button type="submit">Добавить</button>
    </form>
  );
}
