import TodoItem from "./TodoItem";
import Filters from "./Filters";

export default function TodoList({
  todos,
  itemsLeft,
  hasCompleted,
  filter,
  onFilterChange,
  onToggle,
  onDelete,
  onClearCompleted,
}) {
  return (
    <>
      <div className="card">
        {todos.length === 0 ? (
          <p className="empty">Nothing here yet.</p>
        ) : (
          <ul>
            {todos.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onToggle={onToggle}
                onDelete={onDelete}
              />
            ))}
          </ul>
        )}
        <div className="list-footer">
          <span>
            {itemsLeft} {itemsLeft === 1 ? "item" : "items"} left
          </span>
          <Filters className="filters--desktop" active={filter} onChange={onFilterChange} />
          <button onClick={onClearCompleted} disabled={!hasCompleted}>
            Clear Completed
          </button>
        </div>
      </div>
      <Filters className="card filters--mobile" active={filter} onChange={onFilterChange} />
    </>
  );
}