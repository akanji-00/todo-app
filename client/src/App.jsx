import ThemeToggle from "./components/ThemeToggle";
import TodoInput from "./components/TodoInput";
import TodoList from "./components/TodoList";

const SAMPLE = [
  { id: 1, text: "Complete online JavaScript course", completed: true },
  { id: 2, text: "Jog around the park 3x", completed: false },
  { id: 3, text: "10 minutes meditation", completed: false },
  { id: 4, text: "Read for 1 hour", completed: false },
  { id: 5, text: "Pick up groceries", completed: false },
  { id: 6, text: "Complete Todo App on Frontend Mentor", completed: false },
];

export default function App() {
  return (
    <>
      <div className="hero" />
      <main className="container">
        <header className="header">
          <h1>Todo</h1>
          <ThemeToggle />
        </header>
        <TodoInput />
        <TodoList todos={SAMPLE} />
        <p className="hint">Drag and drop to reorder list</p>
      </main>
    </>
  );
}