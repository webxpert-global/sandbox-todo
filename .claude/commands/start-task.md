---
description: Start work on a GitHub issue in this worktree
argument-hint: <issue-number>
---
Start work on GitHub issue #$ARGUMENTS as the developer role.

1. Run `git config extensions.worktreeConfig true` and `git config --worktree agent.name claude`.
2. Read `AGENTS.md`, `roles/developer.md` and the issue: `gh issue view $ARGUMENTS --comments`.
3. Update labels: `gh issue edit $ARGUMENTS --add-label "status:dev,agent:claude" --remove-label "status:ready"`.
4. Make sure the branch is fresh: `git fetch origin` and rebase on `origin/main` if behind.
5. Restate the acceptance criteria, list open questions, and propose a plan (files, tests, risks).
6. Stop and wait for my approval before editing any file.
