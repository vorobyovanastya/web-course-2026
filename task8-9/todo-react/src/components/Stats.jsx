export function Stats({ totalCount, completedCount, activeCount }) {
  return (
    <div className="stats">
      <span>Всего: {totalCount}</span>
      <span>Выполнено: {completedCount}</span>
      <span>Осталось: {activeCount}</span>
    </div>
  );
}
