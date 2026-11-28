import { randomUUID } from "node:crypto";
import type { Todo } from "./todo.js";

export interface TodoStore {
  list(): Todo[];
  /** Adds a new, not-completed to-do. The store generates `id` and `createdAt`. */
  create(title: string): Todo;
}

/** In-memory store. Data is lost on restart; good enough until we pick a database. */
export function createMemoryStore(initial: Todo[] = []): TodoStore {
  const todos = initial.map((t) => ({ ...t }));
  return {
    list: () => todos.map((t) => ({ ...t })),
    create: (title) => {
      const todo: Todo = {
        id: randomUUID(),
        title,
        completed: false,
        createdAt: new Date().toISOString(),
      };
      todos.push(todo);
      return { ...todo };
    },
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
