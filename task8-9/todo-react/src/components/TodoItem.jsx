import { useState } from 'react';

export function TodoItem({ todo, onToggle, onDelete, onEdit }) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(todo.title);

  function handleSaveEdit(e) {
    e.preventDefault();
    const trimmed = draftTitle.trim();
    if (!trimmed) return;
    if (onEdit) {
      onEdit(todo.id, trimmed);
    }
    setIsEditing(false);
  }

  return (
    <li className={`todo-item ${todo.completed ? 'completed' : ''}`}>
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={() => onToggle(todo.id)}
      />

      {isEditing ? (
        <form onSubmit={handleSaveEdit} className="inline-edit">
          <input
            type="text"
            value={draftTitle}
            onChange={(e) => setDraftTitle(e.target.value)}
          />
          <button type="submit">Сохранить</button>
          <button
            type="button"
            onClick={() => {
              setDraftTitle(todo.title);
              setIsEditing(false);
            }}
          >
            Отмена
          </button>
        </form>
      ) : (
        <>
          <span className="todo-title">{todo.title}</span>
          {onEdit && (
            <button
              type="button"
              onClick={() => {
                setDraftTitle(todo.title);
                setIsEditing(true);
              }}
            >
              Ред.
            </button>
          )}
        </>
      )}

      <button type="button" onClick={() => onDelete(todo.id)}>
        Удалить
      </button>
    </li>
  );
}
