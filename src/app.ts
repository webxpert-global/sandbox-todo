import Fastify, { type FastifyInstance, type FastifyServerOptions } from "fastify";
import { todoRoutes } from "./todos/routes.js";
import { createMemoryStore, seedTodos, type TodoStore } from "./todos/store.js";

/** `ajv` is left out on purpose: the app owns its validation rules (see `buildApp`). */
export interface AppOptions extends Omit<FastifyServerOptions, "ajv"> {
  store?: TodoStore;
}

/** Builds the app with all routes registered. Never listens; tests call `app.inject()`. */
export function buildApp(options: AppOptions = {}): FastifyInstance {
  const { store = createMemoryStore(seedTodos), ...fastifyOptions } = options;
  const app = Fastify({
    ...fastifyOptions,
    ajv: {
      // Strict input: Fastify's defaults silently drop unknown fields and coerce
      // wrong types (e.g. 42 -> "42"). Both must be a 400 instead.
      customOptions: { removeAdditional: false, coerceTypes: false },
    },
  });
  app.register(todoRoutes, { store });
  return app;
}
