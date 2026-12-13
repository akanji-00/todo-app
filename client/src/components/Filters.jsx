import { FILTERS } from "../hooks/useTodos";

export default function Filters({ active, onChange, className = "" }) {
  return (
    <div className={`filters ${className}`} role="group" aria-label="Filter todos">
      {FILTERS.map((name) => (
        <button
          key={name}
          onClick={() => onChange(name)}
          aria-pressed={name === active}
        >
          {name}
        </button>
      ))}
    </div>
  );
}