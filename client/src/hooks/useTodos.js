import { useCallback, useEffect, useRef, useState } from "react";
import * as api from "../api/todos";

export const FILTERS = ["All", "Active", "Completed"];

export function useTodos() {
  const [todos, setTodos] = useState([]);
  const [filter, setFilter] = useState("All");
  const [status, setStatus] = useState("loading"); // "loading" | "ready" | "error"
  const [notice, setNotice] = useState(null);       // action-failure message
  const reorderCounter = useRef(0);

  const load = useCallback(async () => {
  setStatus("loading");
  try {
    setTodos(await api.fetchTodos());
    setStatus("ready");
  } catch {
    setStatus("error");
  }
}, []);

  useEffect(() => {
  let ignore = false;

  api
    .fetchTodos()
    .then((data) => {
      if (ignore) return;
      setTodos(data);
      setStatus("ready");
    })
    .catch(() => {
      if (!ignore) setStatus("error");
    });

  // Cleanup: runs on unmount, and before the effect re-runs
  return () => {
    ignore = true;
  };
}, []);



  // Roll back = re-sync from the server, the source of truth.
  const fail = useCallback(
    async (message) => {
      setNotice(message);
      try {
        setTodos(await api.fetchTodos());
      } catch {
        // still offline: keep the optimistic state, the notice explains
      }
    },
    []
  );

  const addTodo = async (text) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    try {
      const created = await api.createTodo(trimmed);
      setTodos((prev) => [...prev, created]);
    } catch (e) {
      setNotice(e.status === 400 ? e.message : "Couldn't add the todo.");
    }
  };

  const toggleTodo = async (id) => {
    const current = todos.find((t) => t.id === id);
    if (!current) return;
    const completed = !current.completed;
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, completed } : t)));
    try {
      await api.setCompleted(id, completed);
    } catch {
      fail("Couldn't update that todo.");
    }
  };

  const deleteTodo = async (id) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
    try {
      await api.deleteTodo(id);
    } catch (e) {
      if (e.status === 404) return; // already gone: the end state is what we wanted
      fail("Couldn't delete that todo.");
    }
  };

  const clearCompleted = async () => {
    setTodos((prev) => prev.filter((t) => !t.completed));
    try {
      await api.clearCompleted();
    } catch {
      fail("Couldn't clear completed todos.");
    }
  };

  const reorderTodos = async (activeId, overId) => {
    if (activeId === overId) return;
    const from = todos.findIndex((t) => t.id === activeId);
    const to = todos.findIndex((t) => t.id === overId);
    if (from === -1 || to === -1) return;

    const next = [...todos];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setTodos(next);

    const ticket = ++reorderCounter.current;
    try {
      const saved = await api.reorder(next.map((t) => t.id));
      // Only apply the server's list if no newer drag has happened since
      if (ticket === reorderCounter.current) setTodos(saved);
    } catch (e) {
      fail(
        e.status === 409
          ? "The list changed elsewhere. It has been refreshed."
          : "Couldn't save the new order."
      );
    }
  };

  const visibleTodos = todos.filter((t) => {
    if (filter === "Active") return !t.completed;
    if (filter === "Completed") return t.completed;
    return true;
  });
  const itemsLeft = todos.filter((t) => !t.completed).length;
  const hasCompleted = todos.length > itemsLeft;

  return {
    visibleTodos, itemsLeft, hasCompleted, filter, setFilter,
    status, notice, dismissNotice: () => setNotice(null), retry: load,
    addTodo, toggleTodo, deleteTodo, clearCompleted, reorderTodos,
  };
}