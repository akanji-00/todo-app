import ThemeToggle from "./components/ThemeToggle";
import TodoInput from "./components/TodoInput";
import TodoList from "./components/TodoList";
import { useTodos } from "./hooks/useTodos";

export default function App() {
  const {
    visibleTodos, itemsLeft, hasCompleted, filter, setFilter,
    addTodo, toggleTodo, deleteTodo, clearCompleted,
  } = useTodos();

  return (
    <>
      <div className="hero" />
      <main className="container">
        <header className="header">
          <h1>Todo</h1>
          <ThemeToggle />
        </header>
        <TodoInput onAdd={addTodo} />
        <TodoList
          todos={visibleTodos}
          itemsLeft={itemsLeft}
          hasCompleted={hasCompleted}
          filter={filter}
          onFilterChange={setFilter}
          onToggle={toggleTodo}
          onDelete={deleteTodo}
          onClearCompleted={clearCompleted}
        />
        <p className="hint">Drag and drop to reorder list</p>
      </main>
    </>
  );
}