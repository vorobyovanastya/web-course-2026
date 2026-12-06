export function SortSelect({ sortBy, onChangeSort, options }) {
  return (
    <div className="sort-box">
      <label htmlFor="sort-select">Сортировка:</label>
      <select
        id="sort-select"
        value={sortBy}
        onChange={(e) => onChangeSort(e.target.value)}
      >
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
