# AGENTS.md

Rules for every agent working in this repo (Claude, Codex, or any other tool) and for humans.
Read this file fully before you change anything.

## 1. Project

<!-- BOOTSTRAP: the first session replaces this section with real content. -->
- **What it is:** _one-line description_
- **Stack:** _languages, frameworks, database_
- **Folder structure:** _top-level folders and what lives in them_
- **External services:** _APIs, queues, storage_

## 2. Commands

Always use these. Never invent another way to install, run or test.

| Task | Command |
| --- | --- |
| Install dependencies | `just setup` |
| Run the app locally | `just run` |
| Unit tests | `just test` |
| Lint + format check | `just lint` |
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

<!-- BOOTSTRAP: coding style, architecture decisions, naming, error handling, domain rules. -->
_None yet._
