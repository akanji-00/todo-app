import db from "./index.js";

const toTodo = (row) => ({
  id: row.id,
  text: row.text,
  completed: row.completed === 1,
  position: row.position,
  createdAt: row.created_at,
});

const SELECT = "SELECT id, text, completed, position, created_at FROM todos";

// Prepared statements: SQL is compiled once, values are passed separately.
// That separation is what prevents SQL injection.
const selectAll = db.prepare(`${SELECT} ORDER BY position`);
const selectOne = db.prepare(`${SELECT} WHERE id = ?`);
const nextPosition = db.prepare("SELECT COALESCE(MAX(position), -1) + 1 AS next FROM todos");
const insert = db.prepare("INSERT INTO todos (id, text, position) VALUES (?, ?, ?)");
const patch = db.prepare(
  "UPDATE todos SET text = COALESCE(?, text), completed = COALESCE(?, completed) WHERE id = ?"
);
const deleteOne = db.prepare("DELETE FROM todos WHERE id = ?");
const deleteCompleted = db.prepare("DELETE FROM todos WHERE completed = 1");
const setPosition = db.prepare("UPDATE todos SET position = ? WHERE id = ?");
const selectIds = db.prepare("SELECT id FROM todos");

export function list() {
  return selectAll.all().map(toTodo);
}

export function create({ id, text }) {
  insert.run(id, text, nextPosition.get().next);
  return toTodo(selectOne.get(id));
}

export function update(id, { text, completed }) {
  const result = patch.run(
    text ?? null,
    completed === undefined ? null : Number(completed),
    id
  );
  if (result.changes === 0) return null;
  return toTodo(selectOne.get(id));
}

export function remove(id) {
  return deleteOne.run(id).changes > 0;
}

export function removeCompleted() {
  return deleteCompleted.run().changes;
}

// A transaction makes all the updates succeed together or not at all.
export const reorder = db.transaction((ids) => {
  const existing = new Set(selectIds.all().map((r) => r.id));
  const isSameSet =
    ids.length === existing.size &&
    new Set(ids).size === ids.length &&
    ids.every((id) => existing.has(id));
  if (!isSameSet) return false;
  ids.forEach((id, index) => setPosition.run(index, id));
  return true;
});