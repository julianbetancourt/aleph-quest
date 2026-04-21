# Agent instructions

Context for AI coding agents working on the Aleph onboarding game.
If you are an AI (Claude Code, Cursor, Codex, Copilot, any other), **read this file first.**

## What this is

A browser-based Phaser 3 + TypeScript pixel-art RPG that teaches new Aleph
employees finance vocabulary and Aleph's product concepts. Two chapters
ship in v1; Chapters 3–5 are architected-for but not yet built.

- **Spec:** `docs/superpowers/specs/2026-04-21-aleph-onboarding-game-design.md`
- **Plan:** `docs/superpowers/plans/2026-04-21-aleph-onboarding-game.md`

Read the relevant plan task before implementing. The plan dictates
exact file paths, exact code to write, and exact commit messages.
Do not improvise paths or commit messages.

## Run it

```bash
nvm use            # pins Node 20.11.0
npm install
npm run dev        # opens at http://localhost:5173
```

## Quality gates — all three must pass locally before any commit

```bash
npm run typecheck  # tsc --noEmit
npm run lint       # eslint .
npm run test       # vitest run
```

CI additionally runs `npm run check-licenses` and `npm run build`.

## Engineering charter (non-negotiable)

1. **Content-as-data.** Chapters, dialogue, NPCs, glossary live in
   `src/content/` as typed data files. The engine never hardcodes
   Ch. 1 behaviour. Adding Ch. 3–5 must require **zero changes** to
   `src/scenes/` or `src/systems/` — this is enforced by
   `tests/drop-in.test.ts`.
2. **Zod at load time.** All content validated via
   `src/content/schema.ts` at boot. A malformed chapter must fail
   loudly — never mid-playthrough.
3. **Systems, not god-scenes.** Dialogue, glossary, save, event-bus,
   HUD logic lives in `src/systems/` as testable,
   Phaser-agnostic modules. Scenes compose systems.
4. **Pure logic is unit-tested; rendering isn't.** Vitest covers
   `src/systems/*` and `src/content/schema.ts`. Scene, entity,
   and UI rendering is covered by manual playthrough QA.
5. **TypeScript strict + `noUncheckedIndexedAccess` + `exactOptionalPropertyTypes`.**
   Never relax `tsconfig.json` compiler flags.
6. **One scene per concern.** `WorldScene` = tilemap + player + NPCs.
   `UIScene` = HUD + dialogue + glossary. Never mix.
7. **No magic strings.** All scene keys, event names, asset keys
   live in `src/constants/`. Refactors must be find-and-replace safe.
8. **Event-driven between scenes.** Scenes communicate only through
   the typed `EventBus` (`src/systems/EventBus.ts`). **Zero
   cross-scene reach-ins** — no `this.scene.get('X').someMethod()`.
9. **Accessibility from day one.** Keyboard-only path, text scaling,
   dyslexia font, reduced-motion respect. Features ship with the
   access option baked in.
10. **Conventional commits, atomic.** `feat`/`fix`/`chore`/`ci`/
    `docs`/`test` with an optional scope. One logical change per
    commit. Follow the plan's prescribed commit messages when
    implementing a plan task.

## Directory map

```
src/
├── constants/      scene keys, event names, asset keys — no logic
├── scenes/         Phaser scenes: Boot, Preload, MainMenu, World, UI, ChapterComplete, Options
├── systems/        testable modules: EventBus, DialogueSystem, GlossarySystem,
│                   ChapterRegistry, SaveSystem, HUDSystem, SettingsStore
├── entities/       Player, NPC, Interactable (Phaser GameObjects)
├── ui/             HUDBar, DialogueBox, GlossaryPopup, Sphere (Phaser UI)
└── content/
    ├── schema.ts               Zod schemas + inferred types (single source of truth)
    ├── characters.ts           cast roster
    ├── glossary.ts             all 19 glossary entries
    └── chapters/
        ├── index.ts            CHAPTERS registry
        ├── ch01-first-day.ts
        ├── ch02-the-close.ts
        └── ch03-stub.ts        drop-in proof (not in runtime CHAPTERS)

tests/                          Vitest unit tests for systems + content
public/assets/                  tilesets, sprites, audio
public/assets/LICENSES.md       every third-party asset tracked with source + license
.github/workflows/ci.yml        typecheck, lint, test, license gate, build
docs/superpowers/               spec + plan
```

## How to add a new chapter (the drop-in procedure)

1. Author the tilemap in Tiled, export
   `public/assets/tilesets/chNN-<name>.tmj`.
2. Register the tilemap key in `src/constants/assets.ts`.
3. Load it in `src/scenes/PreloadScene.ts`.
4. Write `src/content/chapters/chNN-<name>.ts` exporting a `Chapter`.
5. Register the import in `src/content/chapters/index.ts`.
6. Done. **No scene or system code should change.**

## Ask the human first (never assume)

- Adding a new top-level file or directory
- Adding a new npm dependency
- Changing `tsconfig.json` compiler flags
- Changing the Phaser version
- Renaming a public constant exported from `src/constants/`
- Touching `.github/workflows/ci.yml`
- Changing the event contract (`src/constants/events.ts`)
- Changing the Zod content schema after Ch. 1 is shipped (would require save migration)

## Never do

- Hardcode chapter-specific logic inside `src/scenes/` or `src/systems/`
- Reach into another scene's state (`this.scene.get('X').foo`)
- Skip writing a failing test before implementation for `src/systems/*`
- Add magic strings where a `src/constants/` entry exists
- Commit assets without adding a row to `public/assets/LICENSES.md`
- Commit without all three gates passing locally
- Push to `master` with `--force` / `-f`
- Relax strict TypeScript flags to silence an error — fix the error

## Commit style

```
type(scope): short imperative message

Optional body explaining why.
```

Examples:
- `feat(systems): add DialogueSystem tree walker`
- `fix(ui): dialogue box chokes on trailing whitespace`
- `test(save): cover version migration path`
- `chore(deps): bump vitest to 2.2`
- `docs: update drop-in procedure for Ch. 3`

## Testing philosophy

| Layer | Tested how |
|---|---|
| `src/systems/*` | Vitest — full unit coverage, TDD required |
| `src/content/*` | Vitest — schema validation + fixture integrity |
| `src/scenes/*`, `src/entities/*`, `src/ui/*` | Manual playthrough (see `docs/qa/`) |
| End-to-end | Not in scope for v1 |

If you're about to write a scene/UI/entity test using jsdom: stop and ask. The project's bet is that rendering tests aren't worth the maintenance cost at this size.

## When implementing a plan task

1. Read the full task text from the plan file.
2. Follow the steps in order (including TDD test-first when the plan says so).
3. Use the **exact** commit message the plan specifies.
4. Do **not** add "helpful" extras — the plan is the spec; extra files or scripts break spec compliance.
5. If a step is unclear, stop and ask — don't guess.

## Memory / persistence

- **Not** in `localStorage` beyond the SaveSystem's own `aleph-game-save` and `aleph-game-settings` keys. Do not add new localStorage keys without explicit approval.
- **Not** in cookies.
- **Not** in IndexedDB.
- Game state is recomputable from the chapter data + save state.
