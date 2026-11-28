@AGENTS.md

## Claude-specific

- Slash commands for this workflow: `/start-task <issue>`, `/handoff-qa <pr>`, `/review <pr>`, `/release <version>`.
- Subagents in `.claude/agents/` match the roles in `roles/`. Use the `reviewer` subagent for reviews; it is read-only.
- Start every task in Plan mode and wait for approval before editing.
