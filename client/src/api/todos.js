async function request(path, options = {}) {
  const res = await fetch(`/api/todos${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    let message = "Request failed";
    try {
      message = (await res.json()).error ?? message;
    } catch {
      // response had no JSON body
    }
    const error = new Error(message);
    error.status = res.status;
    throw error;
  }
  return res.status === 204 ? null : res.json();
}

export const fetchTodos = () => request("");
export const createTodo = (text) =>
  request("", { method: "POST", body: JSON.stringify({ text }) });
export const setCompleted = (id, completed) =>
  request(`/${id}`, { method: "PATCH", body: JSON.stringify({ completed }) });
export const deleteTodo = (id) => request(`/${id}`, { method: "DELETE" });
export const clearCompleted = () => request("/completed", { method: "DELETE" });
export const reorder = (ids) =>
  request("/reorder", { method: "PUT", body: JSON.stringify({ ids }) });