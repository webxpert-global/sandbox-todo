import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp } from "../../src/app.js";

describe("e2e: GET /todos over real HTTP", () => {
  const app = buildApp();
  let baseUrl = "";

  beforeAll(async () => {
    await app.listen({ port: 0, host: "127.0.0.1" });
    const { port } = app.server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${port}`;
  });

  afterAll(async () => {
    await app.close();
  });

  it("answers 200 with a JSON array", async () => {
    const res = await fetch(`${baseUrl}/todos`);

    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toMatch(/^application\/json/);
    const body: unknown = await res.json();
    expect(Array.isArray(body)).toBe(true);
  });

  it("creates a todo with POST and lists it afterwards", async () => {
    const res = await fetch(`${baseUrl}/todos`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "  Ship POST /todos  " }),
    });

    expect(res.status).toBe(201);
    const created = (await res.json()) as { id: string; title: string; completed: boolean };
    expect(created.title).toBe("Ship POST /todos");
    expect(created.completed).toBe(false);
    expect(res.headers.get("location")).toBe(`/todos/${created.id}`);

    const list = (await (await fetch(`${baseUrl}/todos`)).json()) as Array<{ id: string }>;
    expect(list.some((t) => t.id === created.id)).toBe(true);
  });
});
