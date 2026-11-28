---
description: Prepare a release PR and a draft GitHub release
argument-hint: <version, e.g. 1.4.0>
---
Prepare release v$ARGUMENTS following `roles/release.md`.

1. Show the merged PRs since the last tag and the SemVer bump you suggest. Wait for my OK.
2. Open a PR `chore: release v$ARGUMENTS` that updates `CHANGELOG.md` and the version number.
3. After I merge it, create a draft release with `gh release create v$ARGUMENTS --draft`.
Never publish the release or push a tag.
