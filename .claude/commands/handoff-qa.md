---
description: Hand the current PR over to QA
argument-hint: <pr-number>
---
Hand PR #$ARGUMENTS over to QA.

1. Run `just lint` and `just test`; if either fails, stop and tell me.
2. Read the PR and its linked issue (`gh pr view $ARGUMENTS`).
3. Post a PR comment titled "Ready for QA" with: what changed, how to run it, what to test (one line per acceptance criterion), and known limits.
4. Move the linked issue to `status:qa` (remove `status:dev`).
5. Tell me the exact prompt to paste into a new QA session.
