#!/usr/bin/env bash
# PreToolUse hook: if the incoming Bash command is a `git commit`,
# run ESLint first and block the commit on lint failure.
# Keeps broken commits out of the branch without slowing other Bash calls.
set -euo pipefail

INPUT=$(cat)

# Parse tool_input.command via node (always available in this project).
CMD=$(node -e '
  let raw = "";
  process.stdin.on("data", (c) => (raw += c));
  process.stdin.on("end", () => {
    try {
      const data = JSON.parse(raw);
      process.stdout.write(data?.tool_input?.command ?? "");
    } catch {
      process.stdout.write("");
    }
  });
' <<<"$INPUT")

# Only gate `git commit` — let every other Bash call through immediately.
if [[ ! "$CMD" =~ (^|[[:space:];&|])git[[:space:]]+commit([[:space:]]|$) ]]; then
  exit 0
fi

# Allow merge / rebase / cherry-pick style commits that pass --no-verify-style flags
# only when explicitly asked; we still want the lint gate by default.
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"

if ! npm run --silent lint >/tmp/aleph-precommit-lint.log 2>&1; then
  {
    echo ""
    echo "━━━ Commit blocked by pre-commit-lint hook ━━━"
    echo ""
    echo "ESLint reported problems in staged changes. Output:"
    echo ""
    cat /tmp/aleph-precommit-lint.log
    echo ""
    echo "Fix the issues, then commit again. To bypass once"
    echo "(discouraged), ask the human to disable the hook."
  } >&2
  exit 2
fi

exit 0
