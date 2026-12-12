const OPTIONS = ["All", "Active", "Completed"];

export default function Filters({ active = "All", className = "" }) {
  return (
    <div className={`filters ${className}`} role="group" aria-label="Filter todos">
      {OPTIONS.map((name) => (
        <button key={name} aria-pressed={name === active}>{name}</button>
      ))}
    </div>
  );
}