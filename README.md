# project-template

Starting point for every project: SafeOps, client and personal work. It is stack-neutral: the first Claude session in a new project fills in the stack, commands and CI.

## sandbox-todo: run it

A tiny to-do REST API (Node 22, TypeScript, Fastify, Vitest, pnpm) used to rehearse the agent workflow. You need Node 22+, pnpm and `just`.

```powershell
just setup
just run
```

`just run` listens on `$PORT` (default 3000). Then `curl http://localhost:3000/todos`. Use `just lint`, `just test` and `just e2e` before opening a PR. The rules are in `AGENTS.md`.

## What's inside

| Path | Purpose |
| --- | --- |
| `AGENTS.md` | Rules for every agent (Claude, Codex, …) and humans. Single source of truth. |
| `CLAUDE.md` | Imports `AGENTS.md`; Claude-only extras. |
| `roles/` | Developer, QA, reviewer, release, DevOps instructions (tool-neutral). |
| `.claude/agents/` | Claude subagents, one per role. |
| `.claude/commands/` | `/start-task`, `/handoff-qa`, `/review`, `/release`. |
| `.claude/settings.json` | Blocks merging, pushing to main, tags, force-push, reading `.env` files. |
| `.claude/launch.json` | Dev server with `autoPort`, so parallel worktrees get different ports. |
| `.worktreeinclude` | Copies `.env.local` into each new worktree. |
| `.githooks/` | Secret scan + `just pre-commit`; adds `Agent:` trailer to commits. |
| `Justfile` | The same verbs everywhere: `setup`, `run`, `test`, `lint`, `e2e`, `ci`. |
| `.github/` | CI (`ci` check), staging + production deploys, PR and issue templates. |
| `scripts/setup-repo.ps1` | One-time repo setup: labels, protection for main, environments. |

Codex reads `AGENTS.md` natively, so it follows the same rules without extra config.

## Start a new project from this template

Pick the folder and GitHub owner for the project (e.g. `SafeOps` → `SafeOps-nl`, `Personal` → `webxpert-global`):

```powershell
cd X:\Projects\<Company>
gh repo create <owner>/<name> --private --template webxpert-global/project-template --clone
cd <name>
powershell -ExecutionPolicy Bypass -File .\scripts\setup-repo.ps1
```

Then open the Claude desktop app → Code → new session on that folder (Worktree on, Plan mode) and paste the kickoff prompt from the playbook. It replaces every `BOOTSTRAP` / `TODO` marker with real content for the stack.

## Change the template

Edit it like any repo: branch, PR, merge. Existing projects don't change automatically; copy improvements over by hand or with a small PR.
