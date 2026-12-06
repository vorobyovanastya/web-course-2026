import { useState, useEffect, useMemo, useCallback } from 'react';
import { TodoForm } from './components/TodoForm';
import { Filters } from './components/Filters';
import { SortSelect } from './components/SortSelect';
import { Stats } from './components/Stats';
import { TodoList } from './components/TodoList';
import './index.css';

const STORAGE_KEY = 'todo_react_items_v1';

const DEFAULT_TODOS = [
  {
    id: crypto.randomUUID(),
    title: 'Разобраться с компонентами и props в React',
    completed: true,
    createdAt: Date.now() - 60000,
  },
  {
    id: crypto.randomUUID(),
    title: 'Собрать Todo-list на Vite',
    completed: false,
    createdAt: Date.now(),
  },
];

const FILTER_OPTIONS = [
  { id: 'all', label: 'Все' },
  { id: 'active', label: 'Активные' },
  { id: 'completed', label: 'Выполненные' },
];

const FILTER_PREDICATES = {
  all: () => true,
  active: (todo) => !todo.completed,
  completed: (todo) => todo.completed,
};

const SORT_OPTIONS = [
  { id: 'newest', label: 'Сначала новые' },
  { id: 'oldest', label: 'Сначала старые' },
  { id: 'title', label: 'По алфавиту' },
  { id: 'activeFirst', label: 'Сначала активные' },
];

const SORT_COMPARATORS = {
  newest: (a, b) => b.createdAt - a.createdAt,
  oldest: (a, b) => a.createdAt - b.createdAt,
  title: (a, b) => a.title.localeCompare(b.title, 'ru'),
  activeFirst: (a, b) => Number(a.completed) - Number(b.completed) || b.createdAt - a.createdAt,
};

function loadInitialTodos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_TODOS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_TODOS;
  } catch {
    return DEFAULT_TODOS;
  }
}

export function App() {
  const [todos, setTodos] = useState(loadInitialTodos);
  const [activeFilter, setActiveFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    } catch {
      // Игнорируем ошибки переполнения или приватного режима
    }
  }, [todos]);

  const handleAddTodo = useCallback((title, completed) => {
    const newTodo = {
      id: crypto.randomUUID(),
      title,
      completed,
      createdAt: Date.now(),
    };
    setTodos((prev) => [newTodo, ...prev]);
  }, []);

  const handleToggleTodo = useCallback((id) => {
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  }, []);

  const handleDeleteTodo = useCallback((id) => {
    setTodos((prev) => prev.filter((todo) => todo.id !== id));
  }, []);

  const handleEditTodo = useCallback((id, newTitle) => {
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id ? { ...todo, title: newTitle } : todo
      )
    );
  }, []);

  const visibleTodos = useMemo(() => {
    const predicate = FILTER_PREDICATES[activeFilter] ?? FILTER_PREDICATES.all;
    const comparator = SORT_COMPARATORS[sortBy] ?? SORT_COMPARATORS.newest;
    return todos.filter(predicate).slice().sort(comparator);
  }, [todos, activeFilter, sortBy]);

  const stats = useMemo(() => {
    const totalCount = todos.length;
    const completedCount = todos.filter((t) => t.completed).length;
    const activeCount = totalCount - completedCount;
    return { totalCount, completedCount, activeCount };
  }, [todos]);

  return (
    <main className="app">
      <h1>Todo-list</h1>

      <TodoForm onAddTodo={handleAddTodo} />

      <div className="toolbar">
        <Filters
          activeFilter={activeFilter}
          onChangeFilter={setActiveFilter}
          options={FILTER_OPTIONS}
        />

        <SortSelect
          sortBy={sortBy}
          onChangeSort={setSortBy}
          options={SORT_OPTIONS}
        />
      </div>

      <Stats
        totalCount={stats.totalCount}
        completedCount={stats.completedCount}
        activeCount={stats.activeCount}
      />

      <TodoList
        todos={visibleTodos}
        onToggle={handleToggleTodo}
        onDelete={handleDeleteTodo}
        onEdit={handleEditTodo}
      />
    </main>
  );
}

export default App;
