import { beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { app } from "../src/app.js";
import db from "../src/db/index.js";

const api = () => request(app);
const make = async (text) => (await api().post("/api/todos").send({ text })).body;

beforeEach(() => {
  db.exec("DELETE FROM todos"); // each test starts from an empty table
});

describe("POST /api/todos", () => {
  it("creates a todo and trims the text", async () => {
    const res = await api().post("/api/todos").send({ text: "  Learn SQL  " });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ text: "Learn SQL", completed: false });
    expect(res.body.id).toBeTruthy();
  });

  it.each([{}, { text: "   " }, { text: 42 }, { text: "x".repeat(201) }])(
    "rejects invalid body %j",
    async (body) => {
      const res = await api().post("/api/todos").send(body);
      expect(res.status).toBe(400);
    }
  );

  it("rejects malformed JSON without crashing", async () => {
    const res = await api()
      .post("/api/todos")
      .set("Content-Type", "application/json")
      .send("{bad");
    expect(res.status).toBe(400);
  });
});

describe("PATCH /api/todos/:id", () => {
  it("updates completed", async () => {
    const todo = await make("a");
    const res = await api().patch(`/api/todos/${todo.id}`).send({ completed: true });
    expect(res.status).toBe(200);
    expect(res.body.completed).toBe(true);
  });

  it("rejects a non-boolean completed", async () => {
    const todo = await make("a");
    const res = await api().patch(`/api/todos/${todo.id}`).send({ completed: "yes" });
    expect(res.status).toBe(400);
  });

  it("returns 404 for an unknown id", async () => {
    const res = await api().patch("/api/todos/nope").send({ completed: true });
    expect(res.status).toBe(404);
  });
});

describe("DELETE", () => {
  it("deletes one todo, then 404s on repeat", async () => {
    const todo = await make("a");
    expect((await api().delete(`/api/todos/${todo.id}`)).status).toBe(204);
    expect((await api().delete(`/api/todos/${todo.id}`)).status).toBe(404);
  });

  // Guards the route-order decision from Phase 5
  it("DELETE /completed is not treated as an id", async () => {
    const a = await make("a");
    await make("b");
    await api().patch(`/api/todos/${a.id}`).send({ completed: true });

    const res = await api().delete("/api/todos/completed");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ deleted: 1 });
    expect((await api().get("/api/todos")).body).toHaveLength(1);
  });
});

describe("PUT /api/todos/reorder", () => {
  it("applies the new order", async () => {
    const a = await make("a");
    const b = await make("b");
    const c = await make("c");

    const res = await api().put("/api/todos/reorder").send({ ids: [c.id, a.id, b.id] });
    expect(res.status).toBe(200);
    expect(res.body.map((t) => t.text)).toEqual(["c", "a", "b"]);
  });

  it("returns 409 when the list is stale (missing an id)", async () => {
    const a = await make("a");
    await make("b");
    const res = await api().put("/api/todos/reorder").send({ ids: [a.id] });
    expect(res.status).toBe(409);
  });

  it("returns 409 for duplicate or unknown ids", async () => {
    const a = await make("a");
    const res = await api().put("/api/todos/reorder").send({ ids: [a.id, a.id] });
    expect(res.status).toBe(409);
  });

  it("returns 400 when ids is not an array of strings", async () => {
    const res = await api().put("/api/todos/reorder").send({ ids: "abc" });
    expect(res.status).toBe(400);
  });
});

describe("unknown routes", () => {
  it("returns JSON 404 under /api", async () => {
    const res = await api().get("/api/nothing");
    expect(res.status).toBe(404);
    expect(res.body.error).toBeTruthy();
  });
});