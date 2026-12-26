import { randomUUID } from "node:crypto";
import * as repo from "../db/todosRepo.js";

const MAX_TEXT = 200;
const bad = (res, message) => res.status(400).json({ error: message });

const cleanText = (value) => (typeof value === "string" ? value.trim() : null);

export function list(req, res) {
  res.json(repo.list());
}

export function create(req, res) {
  const text = cleanText(req.body?.text);
  if (!text || text.length > MAX_TEXT) {
    return bad(res, `text must be 1 to ${MAX_TEXT} characters`);
  }
  const todo = repo.create({ id: randomUUID(), text });
  res.status(201).json(todo);
}

export function update(req, res) {
  const { text, completed } = req.body ?? {};
  const changes = {};

  if (text !== undefined) {
    const clean = cleanText(text);
    if (!clean || clean.length > MAX_TEXT) {
      return bad(res, `text must be 1 to ${MAX_TEXT} characters`);
    }
    changes.text = clean;
  }
  if (completed !== undefined) {
    if (typeof completed !== "boolean") return bad(res, "completed must be true or false");
    changes.completed = completed;
  }
  if (Object.keys(changes).length === 0) {
    return bad(res, "provide text and/or completed");
  }

  const todo = repo.update(req.params.id, changes);
  if (!todo) return res.status(404).json({ error: "todo not found" });
  res.json(todo);
}

export function remove(req, res) {
  if (!repo.remove(req.params.id)) {
    return res.status(404).json({ error: "todo not found" });
  }
  res.status(204).end();
}

export function removeCompleted(req, res) {
  const deleted = repo.removeCompleted();
  res.json({ deleted });
}

export function reorder(req, res) {
  const ids = req.body?.ids;
  if (!Array.isArray(ids) || !ids.every((id) => typeof id === "string")) {
    return bad(res, "ids must be an array of strings");
  }
  if (!repo.reorder(ids)) {
    return res
      .status(409)
      .json({ error: "list is out of date; reload and try again" });
  }
  res.json(repo.list());
}