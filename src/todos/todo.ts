export interface Todo {
  id: string;
  title: string;
  completed: boolean;
  /** ISO 8601 timestamp */
  createdAt: string;
}

export const todoSchema = {
  type: "object",
  required: ["id", "title", "completed", "createdAt"],
  additionalProperties: false,
  properties: {
    id: { type: "string" },
    title: { type: "string" },
    completed: { type: "boolean" },
    createdAt: { type: "string", format: "date-time" },
  },
} as const;

export const TITLE_MAX_LENGTH = 200;

export interface CreateTodoBody {
  title: string;
}

/** Body of `POST /todos`. `title` is trimmed before validation, so the length applies to the trimmed text. */
export const createTodoBodySchema = {
  type: "object",
  required: ["title"],
  additionalProperties: false,
  properties: {
    title: { type: "string", minLength: 1, maxLength: TITLE_MAX_LENGTH },
  },
} as const;
