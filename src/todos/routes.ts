import type { FastifyPluginAsync } from "fastify";
import type { TodoStore } from "./store.js";
import { todoSchema } from "./todo.js";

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
};
