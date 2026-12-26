import { useState, useEffect } from "react";

const STORAGE_KEY = "todos";



function loadTodos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return []; // corrupted or blocked storage: start fresh
  }
}

// const INITIAL_TODOS = [
//   { id: "1", text: "Complete online JavaScript course", completed: true },
//   { id: "2", text: "Jog around the park 3x", completed: false },
//   { id: "3", text: "10 minutes meditation", completed: false },
//   { id: "4", text: "Read for 1 hour", completed: false },
//   { id: "5", text: "Pick up groceries", completed: false },
//   { id: "6", text: "Complete Todo App on Frontend Mentor", completed: false },
// ];

export const FILTERS = ["All", "Active", "Completed"];

export function useTodos() {
  const [todos, setTodos] = useState(loadTodos);
  useEffect(() => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  } catch {
    // Failing to save shouldn't crash the app.
  }
}, [todos]);
  const [filter, setFilter] = useState("All");

  const addTodo = (text) => {
    const trimmed = text.trim();
    if (!trimmed) return; // ignore empty input
    setTodos((prev) => [
      ...prev,
      { id: crypto.randomUUID(), text: trimmed, completed: false },
    ]);
  };

  const toggleTodo = (id) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const deleteTodo = (id) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  };

  const clearCompleted = () => {
    setTodos((prev) => prev.filter((t) => !t.completed));
  };

  // Derived data: calculated on every render, never stored
  const visibleTodos = todos.filter((t) => {
    if (filter === "Active") return !t.completed;
    if (filter === "Completed") return t.completed;
    return true;
  });
  const itemsLeft = todos.filter((t) => !t.completed).length;
  const hasCompleted = todos.length > itemsLeft;

  const reorderTodos = (activeId, overId) => {
  if (activeId === overId) return;
  setTodos((prev) => {
    const from = prev.findIndex((t) => t.id === activeId);
    const to = prev.findIndex((t) => t.id === overId);
    if (from === -1 || to === -1) return prev;
    const next = [...prev];            // copy first: never mutate state
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    return next;
  });
};

  return {
    visibleTodos,
    itemsLeft,
    hasCompleted,
    filter,
    setFilter,
    addTodo,
    toggleTodo,
    deleteTodo,
    clearCompleted,
    reorderTodos,
  };
}