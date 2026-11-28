import Fastify, { type FastifyInstance, type FastifyServerOptions } from "fastify";
import { todoRoutes } from "./todos/routes.js";
import { createMemoryStore, seedTodos, type TodoStore } from "./todos/store.js";

export interface AppOptions extends FastifyServerOptions {
  store?: TodoStore;
}

/** Builds the app with all routes registered. Never listens; tests call `app.inject()`. */
export function buildApp(options: AppOptions = {}): FastifyInstance {
  const { store = createMemoryStore(seedTodos), ...fastifyOptions } = options;
  const app = Fastify(fastifyOptions);
  app.register(todoRoutes, { store });
  return app;
}
