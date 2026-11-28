---
description: Read-only review of a pull request
argument-hint: <pr-number>
---
Use the `reviewer` subagent to review PR #$ARGUMENTS following `roles/reviewer.md`.
Post the result as review comments with `gh pr review $ARGUMENTS --comment`. Do not edit files, approve or merge.
Then move the linked issue to `status:review` and give me a one-line verdict.
