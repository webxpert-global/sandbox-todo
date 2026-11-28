# Same verbs in every project. The bootstrap session replaces each TODO with the real command.
# `just run` must listen on $PORT so parallel worktrees don't collide.

set windows-shell := ["powershell.exe", "-NoLogo", "-NoProfile", "-Command"]

default:
    @just --list

# Install dependencies
setup:
    @echo "TODO setup: install dependencies for this stack"

# Run the app locally on $PORT
run:
    @echo "TODO run: start the app on the PORT environment variable"

# Unit tests
test:
    @echo "TODO test: run unit tests"

# Lint and format check
lint:
    @echo "TODO lint: run linter and formatter check"

# End-to-end tests
e2e:
    @echo "TODO e2e: run end-to-end tests"

# Everything CI runs
ci: lint test

# Run by the pre-commit hook; keep it fast
pre-commit: lint

# Called by the deploy workflows
deploy-staging:
    @echo "TODO deploy-staging"

deploy-prod:
    @echo "TODO deploy-prod"
