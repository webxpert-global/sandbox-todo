import type { FastifyPluginAsync } from "fastify";
import type { TodoStore } from "./store.js";
import { type CreateTodoBody, createTodoBodySchema, todoSchema } from "./todo.js";

export interface TodoRoutesOptions {
  store: TodoStore;
}

export const todoRoutes: FastifyPluginAsync<TodoRoutesOptions> = async (app, { store }) => {
  app.get(
    "/todos",
    {
      schema: {
        response: {
          200: { type: "array", items: todoSchema },
        },
      },
    },
    async () => store.list(),
  );

  app.post<{ Body: CreateTodoBody }>(
    "/todos",
    {
      schema: {
        body: createTodoBodySchema,
        response: {
          201: todoSchema,
        },
      },
      // Trim before validation so the length rules apply to the stored text
      // and a whitespace-only title fails with the normal 400.
      preValidation: async (request) => {
        const body: unknown = request.body;
        if (typeof body === "object" && body !== null && "title" in body) {
          const record = body as Record<string, unknown>;
          if (typeof record.title === "string") {
            record.title = record.title.trim();
          }
        }
      },
    },
    async (request, reply) => {
      const todo = store.create(request.body.title);
      reply.code(201).header("location", `/todos/${todo.id}`);
      return todo;
    },
  );
};
