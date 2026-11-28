import type { FastifyInstance } from "fastify";
import { afterEach, describe, expect, it } from "vitest";
import { buildApp } from "../app.js";
import { createMemoryStore } from "./store.js";
import type { Todo } from "./todo.js";

describe("GET /todos", () => {
  let app: FastifyInstance | undefined;

  afterEach(async () => {
    await app?.close();
    app = undefined;
  });

  it("returns the todos in the store as JSON", async () => {
    const todos: Todo[] = [
      { id: "a", title: "Write a test", completed: false, createdAt: "2026-11-28T10:00:00.000Z" },
      { id: "b", title: "Make it pass", completed: true, createdAt: "2026-11-28T11:00:00.000Z" },
    ];
    app = buildApp({ store: createMemoryStore(todos) });

    const res = await app.inject({ method: "GET", url: "/todos" });

    expect(res.statusCode).toBe(200);
    expect(res.headers["content-type"]).toMatch(/^application\/json/);
    expect(res.json()).toEqual(todos);
  });

  it("returns an empty array when there are no todos", async () => {
    app = buildApp({ store: createMemoryStore([]) });

    const res = await app.inject({ method: "GET", url: "/todos" });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual([]);
  });

  it("serves the seed data by default", async () => {
    app = buildApp();

    const res = await app.inject({ method: "GET", url: "/todos" });
    const body = res.json<Todo[]>();

    expect(res.statusCode).toBe(200);
    expect(body.length).toBeGreaterThan(0);
    for (const todo of body) {
      expect(Object.keys(todo).sort()).toEqual(["completed", "createdAt", "id", "title"]);
    }
  });

  it("returns 404 for unknown routes", async () => {
    app = buildApp();

    const res = await app.inject({ method: "GET", url: "/nope" });

    expect(res.statusCode).toBe(404);
  });
});
