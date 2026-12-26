import { useTheme } from "./hooks/useTheme";
import ThemeToggle from "./components/ThemeToggle";
import TodoInput from "./components/TodoInput";
import TodoList from "./components/TodoList";
import { useTodos } from "./hooks/useTodos";

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const {
  visibleTodos, itemsLeft, hasCompleted, filter, setFilter,
  status, notice, dismissNotice, retry,
  addTodo, toggleTodo, deleteTodo, clearCompleted, reorderTodos,
} = useTodos();

  return (
    <>
      <div className="hero" />
      <main className="container">
        <header className="header">
          <h1>Todo</h1>
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
        </header>
        <TodoInput onAdd={addTodo} />
        {notice && (
          <div className="notice card" role="alert">
            <span>{notice}</span>
            <button onClick={dismissNotice} aria-label="Dismiss message">✕</button>
          </div>
        )}

        {status === "loading" && <p className="card status" role="status">Loading…</p>}

        {status === "error" && (
          <div className="card status" role="alert">
            <p>Couldn't reach the server.</p>
            <button onClick={retry}>Try again</button>
          </div>
        )}

{status === "ready" && (
  <TodoList
    todos={visibleTodos}
    itemsLeft={itemsLeft}
    hasCompleted={hasCompleted}
    filter={filter}
    canReorder={filter === "All"}
    onFilterChange={setFilter}
    onToggle={toggleTodo}
    onDelete={deleteTodo}
    onClearCompleted={clearCompleted}
    onReorder={reorderTodos}
  />
)}
        <p className="hint">
            {filter === "All"
              ? "Drag and drop to reorder list"
              : "Switch to “All” to reorder the list"}
        </p>
      </main>
    </>
  );
}