# Aleph Onboarding Game

A browser-based, narrative pixel-art RPG that teaches new Aleph employees finance vocabulary and the product concepts behind Aleph — across two shippable chapters, engineered so future chapters drop in with zero engine changes.

## Run it

```bash
nvm use            # pins Node 20.11.0
npm install
npm run dev        # opens at http://localhost:5173
```

## Quality gates

```bash
npm run typecheck   # tsc --noEmit
npm run lint        # eslint .
npm run test        # vitest run
npm run build       # type-check then vite build
```

All four must pass in CI before merge. Local pre-commit hook runs `npm run lint` on every `git commit`.

## Architecture

See [`docs/superpowers/specs/2026-04-21-aleph-onboarding-game-design.md`](docs/superpowers/specs/2026-04-21-aleph-onboarding-game-design.md) for the full design spec, and [`AGENTS.md`](AGENTS.md) for the engineering charter AI agents (including Claude Code) must follow when working in this repo.

TL;DR:
- **Phaser 3 + TypeScript strict + Vite + Vitest + Zod**
- Parallel `WorldScene` + `UIScene` communicating only through a typed `EventBus`
- Every chapter is a data file in `src/content/chapters/`, Zod-validated at boot
- Pure-logic systems (`DialogueSystem`, `GlossarySystem`, `SaveSystem`, `ChapterRegistry`, `HUDSystem`, `EventBus`) have 100 % unit-test coverage; rendering is covered by manual playthrough QA

## Adding a new chapter

1. Author the tilemap in Tiled, export `public/assets/tilesets/chNN-<name>.tmj`
2. Register the tilemap key in `src/constants/assets.ts`
3. Load it in `src/scenes/PreloadScene.ts`
4. Write `src/content/chapters/chNN-<name>.ts` exporting a `Chapter`
5. Register the import in `src/content/chapters/index.ts`
6. Done. **No scene or system code should change.**

The invariant is enforced by [`tests/drop-in.test.ts`](tests/drop-in.test.ts).

## Manual prerequisites

A small amount of the build currently depends on human action:

| Step | File(s) | Who |
|---|---|---|
| Author Ch. 1 tilemap | `public/assets/tilesets/ch01-office.tmj` + `office-tileset.png` | Human, in Tiled + LimeZu Modern Interiors |
| Author Ch. 2 tilemap | `public/assets/tilesets/ch02-office.tmj` (variant of Ch. 1) | Human |
| Download audio | `public/assets/audio/*.ogg` from Pixabay / Kenney | Human |
| Add Netlify CI secrets | `NETLIFY_SITE_ID`, `NETLIFY_AUTH_TOKEN` on the repo | Human |

Until those land, the game runs against a flat-colour placeholder background — engine is fully playable, just visually minimal.

## License

Game source: MIT (see `LICENSE`).
Third-party assets: tracked per-asset in [`public/assets/LICENSES.md`](public/assets/LICENSES.md).
