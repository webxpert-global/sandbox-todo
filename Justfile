# Same verbs in every project. Stack: Node 22 + TypeScript + Fastify + Vitest, via pnpm.
# `just run` listens on $PORT so parallel worktrees don't collide.

set windows-shell := ["powershell.exe", "-NoLogo", "-NoProfile", "-Command"]

default:
    @just --list

# Install dependencies (exactly what the lockfile says)
setup:
    pnpm install --frozen-lockfile

# Run the app locally on $PORT (default 3000), reloading on change
run:
    pnpm dev

# Compile TypeScript to dist/
build:
    pnpm build

# Unit tests
test:
    pnpm test

# Lint, format check and type check
lint:
    pnpm lint

# End-to-end tests against a real server on a random port
e2e:
    pnpm test:e2e

# Everything CI runs
ci: lint test e2e

# Run by the pre-commit hook; keep it fast
pre-commit: lint

# Called by the deploy workflows
deploy-staging:
    @echo "TODO deploy-staging: no staging target defined yet"

deploy-prod:
    @echo "TODO deploy-prod: no production target defined yet"
