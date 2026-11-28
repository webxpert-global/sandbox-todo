# AGENTS.md

Rules for every agent working in this repo (Claude, Codex, or any other tool) and for humans.
Read this file fully before you change anything.

## 1. Project

- **What it is:** a tiny to-do REST API, used to rehearse the agent workflow (issue → plan → PR → QA → review → release).
- **Stack:** Node 22, TypeScript (strict, ESM), Fastify 5, Vitest, Biome (lint + format), pnpm. Data lives in memory; there is no database yet.
- **Folder structure:**
  - `src/app.ts`: `buildApp()` creates the Fastify instance and registers routes. It never listens.
  - `src/server.ts`: entry point. Reads `PORT` / `HOST` and calls `listen`.
  - `src/<resource>/`: one folder per resource (e.g. `src/todos/`), holding `routes.ts`, `store.ts`, the type and schema, and `*.test.ts` unit tests next to the code.
  - `test/e2e/`: end-to-end tests against a real server on a random port.
  - `docs/`: ADRs and runbooks. `roles/` and `.claude/` hold agent instructions. `.github/` holds CI, deploys and templates.
- **External services:** none yet.
- **Endpoints:**
  - `GET /todos` returns `200` with a `Todo[]` body (`id`, `title`, `completed`, `createdAt`).
  - `POST /todos` with `{ "title": "<1–200 chars after trimming>" }` returns `201`, the new `Todo` and a `Location: /todos/<id>` header. Invalid input returns `400`.
- **Validation:** request input is strict. Unknown fields and wrong types return `400`; Fastify's default type coercion and removal of extra fields are turned off in `buildApp`.

## 2. Commands

Always use these. Never invent another way to install, run or test.

| Task | Command |
| --- | --- |
| Install dependencies | `just setup` |
| Run the app locally | `just run` |
| Unit tests | `just test` |
| Lint + format check + type check | `just lint` (auto-fix formatting: `pnpm format`) |
| Build to `dist/` | `just build` |
| End-to-end tests | `just e2e` |
| Everything CI runs | `just ci` |

## 3. How work flows

1. One GitHub issue = one session = one git worktree. Never work in the main checkout.
2. Start by reading the issue and restating its acceptance criteria. Propose a plan and wait for approval.
3. Keep the change inside the issue's scope. Anything else you notice becomes a new issue (`gh issue create`).
4. Before saying "done": run `just lint` and `just test` and show the output.
5. Open a pull request:
   - Title: `#<issue> <short summary>`
   - Body: what changed, why, how it was tested, and `Closes #<issue>`
6. Move the issue's status label as you go: `status:ready` → `status:dev` → `status:qa` → `status:review` → `status:staging` → `status:released`.
7. Tag your work with `agent:claude`, `agent:codex` or `agent:human`.

## 4. Git conventions

- Branches: `agent/<issue>-<slug>` (the desktop app adds the `agent/` prefix itself).
- Commits: Conventional Commits — `feat: …`, `fix: …`, `test: …`, `docs: …`, `chore: …`, `refactor: …`.
- The commit-msg hook adds an `Agent: <name>` trailer from `git config --worktree agent.name`.
- Rebase on `origin/main` when asked; never merge `main` into a feature branch.

## 5. Never

- Never push to `main`, force-push, or rewrite published history.
- Never merge a pull request (`gh pr merge`). Only the human owner merges.
- Never create release tags or publish releases. Drafts are fine.
- Never read, print, copy or commit secrets: `.env`, `.env.local`, `.env.production`, tokens, keys.
- Never change `.github/workflows/`, deploy config or infrastructure unless the issue asks for it.
- Never disable, skip or delete tests to make CI pass.
- Never set `COMPOSE_PROJECT_NAME`; Docker Compose must use the worktree folder name so parallel sessions don't collide.

## 6. Definition of done

- [ ] Acceptance criteria from the issue are met
- [ ] New or changed behaviour has tests
- [ ] `just lint` and `just test` pass locally; CI is green
- [ ] Docs updated if behaviour, setup or commands changed
- [ ] PR body says what changed, why, how it was tested, and `Closes #<issue>`

## 7. Roles

Each phase has a role file. Read the one that matches your task:

| Role | File | Writes code? |
| --- | --- | --- |
| Developer | `roles/developer.md` | Yes |
| QA | `roles/qa.md` | Tests only, in a separate PR |
| Reviewer | `roles/reviewer.md` | No (read-only) |
| Release | `roles/release.md` | Changelog and version only |
| DevOps | `roles/devops.md` | CI/CD and infra, only when asked |

## 8. Project-specific rules

**Code style**
- TypeScript is strict and ESM only. Relative imports end in `.js` (NodeNext). No `any`; use `unknown` and narrow it.
- Biome is the formatter and linter. Don't argue with it; run `pnpm format`. Markdown is not formatted by Biome.
- Use `import type` for type-only imports.
- Names: `camelCase` for values and functions, `PascalCase` for types, `kebab-case` or lowercase for file names.

**Architecture**
- `buildApp(options)` builds the app and never listens. Dependencies such as the store are passed in through options, so tests can inject their own.
- Each resource is a Fastify plugin (`src/<resource>/routes.ts`) registered in `buildApp`.
- Storage sits behind an interface (`TodoStore`). Swapping the in-memory store for a database must not touch routes.
- Configuration comes only from environment variables (`PORT`, `HOST`, `APP_ENV`). Never hard-code a port, because `just run` gets `$PORT` from the worktree's `autoPort`.

**HTTP and errors**
- Every route declares a JSON schema for its response, and for params, query and body where they exist. Fastify validates input and serializes output from it.
- Use the correct status codes, and never return 200 with an error body. Errors use Fastify's default shape (`{ statusCode, error, message }`).
- Don't log request bodies or secrets.

**Tests**
- Unit tests use `app.inject()` and live next to the code as `*.test.ts`. E2E tests live in `test/e2e/` and listen on port `0`.
- Every new route gets a unit test for the happy path, the empty case and the error cases.

**Dependencies**
- Use pnpm only. Commit `pnpm-lock.yaml` and never add `package-lock.json` or `yarn.lock`.
- Pin the pnpm version through `packageManager` in `package.json`. CI reads it from there.
