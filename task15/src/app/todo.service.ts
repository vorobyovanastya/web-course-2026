import { Injectable } from '@angular/core';

export interface TodoItem {
  id: number;
  title: string;
  completed: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class TodoService {
  private readonly storageKey = 'todo_angular_items_v1';
  private todos: TodoItem[] = this.load();

  getTodos(): TodoItem[] {
    return this.todos;
  }

  addTodo(title: string): void {
    const trimmed = title.trim();
    if (!trimmed) return;

    this.todos.push({
      id: Date.now(),
      title: trimmed,
      completed: false,
    });
    this.save();
  }

  toggleTodo(id: number): void {
    const item = this.todos.find((t) => t.id === id);
    if (!item) return;
    item.completed = !item.completed;
    this.save();
  }

  deleteTodo(id: number): void {
    this.todos = this.todos.filter((t) => t.id !== id);
    this.save();
  }

  private load(): TodoItem[] {
    try {
      const raw = localStorage.getItem(this.storageKey);
      return raw ? (JSON.parse(raw) as TodoItem[]) : [];
    } catch {
      return [];
    }
  }

  private save(): void {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.todos));
    } catch {
      // Игнорируем ошибки доступа к storage
    }
  }
}
