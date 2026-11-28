<#
  Run once in a new project, right after cloning it:
    cd X:\Projects\<Company>\<repo>
    powershell -ExecutionPolicy Bypass -File .\scripts\setup-repo.ps1

  Sets up: git hooks, per-worktree config, status/agent labels, merge settings,
  protection for main (PR + green CI required), and staging/production environments.
  Safe to run again.
#>
param([string]$Repo)

if (-not $Repo) { $Repo = gh repo view --json nameWithOwner -q .nameWithOwner }
if (-not $Repo) { Write-Error "Run this inside a cloned GitHub repo, or pass -Repo owner/name."; exit 1 }
Write-Host "Setting up $Repo" -ForegroundColor Cyan

# 1. Local git config
git config core.hooksPath .githooks
git config extensions.worktreeConfig true
Write-Host "  git hooks and worktree config: done"

# 2. Labels
$labels = @(
  @('status:ready',    'c5def5', 'Ready to pick up'),
  @('status:dev',      'fbca04', 'In development'),
  @('status:qa',       'd4c5f9', 'In QA'),
  @('status:review',   '0e8a16', 'In code review'),
  @('status:staging',  '1d76db', 'Merged, on staging'),
  @('status:released', '5319e7', 'Released to production'),
  @('agent:claude',    'ededed', 'Worked on by Claude'),
  @('agent:codex',     'ededed', 'Worked on by Codex'),
  @('agent:human',     'ededed', 'Worked on by a human'),
  @('bug',             'd73a4a', 'Something is broken')
)
foreach ($l in $labels) { gh label create $l[0] --color $l[1] --description $l[2] --force --repo $Repo | Out-Null }
Write-Host "  labels: done"

# 3. Merge settings: squash only, delete branch after merge
gh repo edit $Repo --enable-squash-merge --enable-merge-commit=false --enable-rebase-merge=false --delete-branch-on-merge | Out-Null
Write-Host "  merge settings: done"

# 4. Protect main: changes only through a PR, CI check 'ci' must pass, no force-push or deletion
$ruleset = @'
{
  "name": "main-protection",
  "target": "branch",
  "enforcement": "active",
  "conditions": { "ref_name": { "include": ["~DEFAULT_BRANCH"], "exclude": [] } },
  "rules": [
    { "type": "deletion" },
    { "type": "non_fast_forward" },
    { "type": "pull_request", "parameters": {
        "required_approving_review_count": 0,
        "dismiss_stale_reviews_on_push": false,
        "require_code_owner_review": false,
        "require_last_push_approval": false,
        "required_review_thread_resolution": false } },
    { "type": "required_status_checks", "parameters": {
        "strict_required_status_checks_policy": false,
        "required_status_checks": [ { "context": "ci" } ] } }
  ]
}
'@
$tmp = New-TemporaryFile
Set-Content -Path $tmp -Value $ruleset -Encoding ascii
$existing = gh api "repos/$Repo/rulesets" --jq '.[] | select(.name=="main-protection") | .id' 2>$null
if ($existing) { gh api -X PUT "repos/$Repo/rulesets/$existing" --input $tmp | Out-Null }
else           { gh api -X POST "repos/$Repo/rulesets" --input $tmp | Out-Null }
if ($LASTEXITCODE -eq 0) { Write-Host "  main protection: done" }
else { Write-Warning "  main protection failed (private repos need a paid GitHub plan). Set it by hand: repo Settings > Rules > Rulesets." }
Remove-Item $tmp

# 5. Environments: staging (no gate), production (you must approve each deploy)
gh api -X PUT "repos/$Repo/environments/staging" | Out-Null
$me = gh api user -q .id
$prod = "{ `"reviewers`": [ { `"type`": `"User`", `"id`": $me } ] }"
$tmp = New-TemporaryFile
Set-Content -Path $tmp -Value $prod -Encoding ascii
gh api -X PUT "repos/$Repo/environments/production" --input $tmp | Out-Null
if ($LASTEXITCODE -eq 0) { Write-Host "  environments: done (production needs your approval)" }
else { Write-Warning "  production approval gate failed (may need a paid plan for private repos). Set it by hand: repo Settings > Environments > production > Required reviewers." }
Remove-Item $tmp

Write-Host "Done. Next: start the bootstrap session in the Claude desktop app (see the playbook)." -ForegroundColor Green
