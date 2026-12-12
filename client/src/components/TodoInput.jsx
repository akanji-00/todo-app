export default function TodoInput() {
  return (
    <div className="card new-todo">
      <span className="check__box" aria-hidden="true" />
      <input type="text" placeholder="Create a new todo…" aria-label="New todo" />
    </div>
  );
}