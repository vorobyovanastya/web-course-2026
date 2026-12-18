import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TodoItem, TodoService } from './todo.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  newTitle = '';

  constructor(private readonly todoService: TodoService) {}

  get todos(): TodoItem[] {
    return this.todoService.getTodos();
  }

  add(): void {
    this.todoService.addTodo(this.newTitle);
    this.newTitle = '';
  }

  toggle(id: number): void {
    this.todoService.toggleTodo(id);
  }

  remove(id: number): void {
    this.todoService.deleteTodo(id);
  }
}
