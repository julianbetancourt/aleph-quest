#!/usr/bin/env bash
# Stop hook: when Claude is about to end its turn, warn if the working
# tree still has uncommitted changes. Does NOT block — just nudges.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"

# Skip if not in a git repo
if ! git rev-parse --git-dir >/dev/null 2>&1; then
  exit 0
fi

DIRTY=$(git status --porcelain | head -1 || true)
if [[ -n "$DIRTY" ]]; then
  STAGED=$(git diff --cached --name-only | wc -l | tr -d ' ')
  UNSTAGED=$(git status --porcelain | wc -l | tr -d ' ')
  echo "Working tree has $UNSTAGED changed file(s) ($STAGED staged). Consider committing before pausing." >&2
fi

exit 0
