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

describe("POST /todos", () => {
  let app: FastifyInstance | undefined;

  afterEach(async () => {
    await app?.close();
    app = undefined;
  });

  const post = (target: FastifyInstance, payload: unknown) =>
    target.inject({ method: "POST", url: "/todos", payload: payload as object });

  it("returns 201 with the created todo and a Location header", async () => {
    app = buildApp({ store: createMemoryStore([]) });

    const before = Date.now();
    const res = await post(app, { title: "Buy milk" });
    const body = res.json<Todo>();

    expect(res.statusCode).toBe(201);
    expect(res.headers["content-type"]).toMatch(/^application\/json/);
    expect(body).toEqual({
      id: expect.any(String),
      title: "Buy milk",
      completed: false,
      createdAt: expect.any(String),
    });
    expect(body.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
    expect(new Date(body.createdAt).toISOString()).toBe(body.createdAt);
    expect(Date.parse(body.createdAt)).toBeGreaterThanOrEqual(before - 1000);
    expect(res.headers.location).toBe(`/todos/${body.id}`);
  });

  it("generates a unique id for each todo", async () => {
    app = buildApp({ store: createMemoryStore([]) });

    const a = (await post(app, { title: "One" })).json<Todo>();
    const b = (await post(app, { title: "Two" })).json<Todo>();

    expect(a.id).not.toBe(b.id);
  });

  it("shows the new todo in a following GET /todos", async () => {
    const existing: Todo = {
      id: "a",
      title: "Existing",
      completed: true,
      createdAt: "2026-11-28T10:00:00.000Z",
    };
    app = buildApp({ store: createMemoryStore([existing]) });

    const created = (await post(app, { title: "New one" })).json<Todo>();
    const res = await app.inject({ method: "GET", url: "/todos" });

    expect(res.json()).toEqual([existing, created]);
  });

  it("stores the title trimmed", async () => {
    app = buildApp({ store: createMemoryStore([]) });

    const res = await post(app, { title: "  Water the plants \n" });

    expect(res.statusCode).toBe(201);
    expect(res.json<Todo>().title).toBe("Water the plants");
    const list = (await app.inject({ method: "GET", url: "/todos" })).json<Todo[]>();
    expect(list[0]?.title).toBe("Water the plants");
  });

  it("accepts a title of exactly 200 characters, measured after trimming", async () => {
    app = buildApp({ store: createMemoryStore([]) });
    const title = "x".repeat(200);

    const res = await post(app, { title: `   ${title}   ` });

    expect(res.statusCode).toBe(201);
    expect(res.json<Todo>().title).toBe(title);
  });

  const invalidBodies: Array<[string, unknown]> = [
    ["a missing title", {}],
    ["an empty title", { title: "" }],
    ["a whitespace-only title", { title: "   " }],
    ["a title over 200 characters", { title: "x".repeat(201) }],
    ["a numeric title", { title: 42 }],
    ["a boolean title", { title: true }],
    ["a null title", { title: null }],
    ["an array body", [{ title: "Nope" }]],
    ["an unknown field", { title: "Valid", priority: "high" }],
    ["a client-set id", { title: "Valid", id: "mine" }],
    ["a client-set completed", { title: "Valid", completed: true }],
    ["a client-set createdAt", { title: "Valid", createdAt: "2026-01-01T00:00:00.000Z" }],
  ];

  it.each(invalidBodies)("returns 400 and stores nothing for %s", async (_name, payload) => {
    app = buildApp({ store: createMemoryStore([]) });

    const res = await post(app, payload);

    expect(res.statusCode).toBe(400);
    expect(res.json()).toMatchObject({ statusCode: 400, error: "Bad Request" });
    expect(typeof res.json<{ message: unknown }>().message).toBe("string");
    expect((await app.inject({ method: "GET", url: "/todos" })).json()).toEqual([]);
  });

  const invalidRaw: Array<[string, { contentType?: string; payload?: string }]> = [
    ["malformed JSON", { contentType: "application/json", payload: '{"title": "oops"' }],
    ["an empty JSON body", { contentType: "application/json", payload: "" }],
    ["a plain-text body", { contentType: "text/plain", payload: "Buy milk" }],
    ["no body at all", {}],
  ];

  it.each(invalidRaw)(
    "returns 400 and stores nothing for %s",
    async (_name, { contentType, payload }) => {
      app = buildApp({ store: createMemoryStore([]) });

      const res = await app.inject({
        method: "POST",
        url: "/todos",
        ...(contentType ? { headers: { "content-type": contentType } } : {}),
        ...(payload !== undefined ? { payload } : {}),
      });

      expect(res.statusCode).toBe(400);
      expect(res.json()).toMatchObject({ statusCode: 400, error: "Bad Request" });
      expect((await app.inject({ method: "GET", url: "/todos" })).json()).toEqual([]);
    },
  );
});
