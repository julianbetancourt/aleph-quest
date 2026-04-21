# Claude Code instructions

**Read [`AGENTS.md`](./AGENTS.md) first** — it contains the engineering
charter and project rules. This file holds Claude Code–specific additions
only; everything in `AGENTS.md` applies to Claude Code too.

## Claude Code specifics

- Prefer the **Skill** tool when the user types a slash command or a
  skill description matches their request.
- When dispatching subagents via the `Agent` tool, **paste the full
  task text** from the plan file into the subagent prompt — never make
  the subagent read the plan file itself (context explosion).
- For implementation work on a phase or task, default to
  `superpowers:subagent-driven-development` with a fresh subagent per
  plan task.
- When writing tests that need DOM APIs (jsdom), the project's Vitest
  config (`vitest.config.ts`) already sets `environment: 'jsdom'`. No
  extra wiring needed.
- When running a single test file: `npm run test -- tests/<name>.test.ts`.
- When iterating on a system module in TDD mode: `npm run test:watch`.

## Tool discipline

- **Read** files before **Edit**-ing them (the Edit tool enforces this).
- Use **Grep** and **Glob** instead of shelling out to `grep`/`find`.
- Use **Write** only to create a new file or fully rewrite one —
  prefer Edit for changes to existing files.

## Hooks

Active hooks are configured in `.claude/settings.json`. Current:
- `PreToolUse` on `Bash(git commit…)` — runs `npm run lint` and blocks
  the commit on failure. Keeps broken commits out of the branch.

Add or change hooks using `update-config` or by editing
`.claude/settings.json` directly. Document any new hook here.

## When in doubt

Read the spec and plan under `docs/superpowers/` before asking the
human. They are comprehensive.
