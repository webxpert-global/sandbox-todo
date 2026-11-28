import type { Todo } from "./todo.js";

export interface TodoStore {
  list(): Todo[];
}

/** In-memory store. Data is lost on restart; good enough until we pick a database. */
export function createMemoryStore(initial: Todo[] = []): TodoStore {
  const todos = initial.map((t) => ({ ...t }));
  return {
    list: () => todos.map((t) => ({ ...t })),
  };
}

export const seedTodos: Todo[] = [
  {
    id: "1",
    title: "Rehearse the agent workflow",
    completed: false,
    createdAt: "2026-11-28T00:00:00.000Z",
  },
  {
    id: "2",
    title: "Bootstrap the project template",
    completed: true,
    createdAt: "2026-11-28T00:00:00.000Z",
  },
];
