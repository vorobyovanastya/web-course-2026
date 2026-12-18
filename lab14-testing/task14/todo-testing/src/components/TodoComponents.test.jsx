import React from "react";
import { describe, test, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { TodoForm } from "./TodoForm";
import { TodoItem } from "./TodoItem";

describe("Todo React components (Vitest + RTL)", () => {
  test("TodoForm рендерится и содержит поле ввода и кнопку", () => {
    render(<TodoForm onAdd={vi.fn()} />);
    expect(screen.getByPlaceholderText("Новая задача")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Добавить" })).toBeTruthy();
  });

  test("при вводе текста и клике на Добавить вызывается onAdd с введённой строкой", () => {
    const onAdd = vi.fn();
    render(<TodoForm onAdd={onAdd} />);

    const input = screen.getByPlaceholderText("Новая задача");
    fireEvent.change(input, { target: { value: "Сдать лабу 14" } });
    fireEvent.click(screen.getByRole("button", { name: "Добавить" }));

    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(onAdd).toHaveBeenCalledWith("Сдать лабу 14");
  });

  test("TodoItem при клике на Удалить вызывает onDelete с правильным id", () => {
    const onDelete = vi.fn();
    render(
      <TodoItem
        todo={{ id: 42, title: "Проверить тесты", completed: false }}
        onDelete={onDelete}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Удалить" }));

    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(onDelete).toHaveBeenCalledWith(42);
  });
});
