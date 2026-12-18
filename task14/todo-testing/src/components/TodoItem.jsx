import React from "react";

export function TodoItem({ todo, onToggle, onDelete }) {
  return (
    <li>
      <input
        type="checkbox"
        checked={Boolean(todo.completed)}
        onChange={() => onToggle?.(todo.id)}
      />
      <span>{todo.title}</span>
      <button type="button" onClick={() => onDelete?.(todo.id)}>
        Удалить
      </button>
    </li>
  );
}
