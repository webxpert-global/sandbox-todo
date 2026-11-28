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
