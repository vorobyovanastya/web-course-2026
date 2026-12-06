export function Filters({ activeFilter, onChangeFilter, options }) {
  return (
    <div className="filters">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          className={activeFilter === option.id ? 'active' : ''}
          onClick={() => onChangeFilter(option.id)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
