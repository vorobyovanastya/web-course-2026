function filterTodos(todos, filter = "all") {
  if (!Array.isArray(todos)) return [];
  if (filter === "active") return todos.filter((t) => !t.completed);
  if (filter === "completed") return todos.filter((t) => t.completed);
  return [...todos];
}

function sortTodosByPriority(todos) {
  const rank = { high: 0, medium: 1, low: 2 };
  return [...todos].sort((a, b) => (rank[a.priority] ?? 99) - (rank[b.priority] ?? 99));
}

module.exports = { filterTodos, sortTodosByPriority };
