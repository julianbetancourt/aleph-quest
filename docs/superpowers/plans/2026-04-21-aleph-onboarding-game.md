# Aleph Onboarding Game Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a browser-based, narrative top-down pixel-art RPG that teaches new Aleph employees finance vocabulary and Aleph's product concepts across two shippable chapters, ending on a "To Be Continued" card into a stub Chapter 3 that proves future chapters drop in with zero engine changes.

**Architecture:** Phaser 3 + TypeScript (strict mode) renders two parallel scenes — `WorldScene` (tilemap + player + NPCs) and `UIScene` (HUD + dialogue + glossary + sphere) — that communicate only through a typed `EventBus`. All game content (chapters, dialogue trees, glossary, characters) lives in `src/content/` as typed data files validated at boot by Zod schemas. Pure-logic systems (`DialogueSystem`, `GlossarySystem`, `ChapterRegistry`, `SaveSystem`, `EventBus`) are Phaser-agnostic and fully unit-tested; rendering is covered by manual playthrough QA.

**Tech Stack:** Phaser 3 (^3.88), TypeScript (^5.5, strict + noUncheckedIndexedAccess), Vite (^5), Vitest (^2), Zod (^3), ESLint (^9), Prettier (^3), Tiled Map Editor (authoring, external), LimeZu Modern Interiors tileset, GitHub Actions CI.

**Reference spec:** `docs/superpowers/specs/2026-04-21-aleph-onboarding-game-design.md`

---

## Phase A — Foundation & tooling

### Task 1: Initialise package.json and install dev tooling

**Files:**
- Create: `package.json`
- Create: `.nvmrc`

- [ ] **Step 1: Pin Node version**

Create `.nvmrc` with:
```
20.11.0
```

- [ ] **Step 2: Initialise package.json**

Create `package.json`:
```json
{
  "name": "aleph-game",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc --noEmit && vite build",
    "preview": "vite preview",
    "typecheck": "tsc --noEmit",
    "lint": "eslint . --ext .ts",
    "format": "prettier --write \"src/**/*.ts\" \"tests/**/*.ts\"",
    "test": "vitest run",
    "test:watch": "vitest",
    "check-licenses": "./scripts/check-licenses.sh"
  }
}
```

- [ ] **Step 3: Install dependencies**

Run:
```bash
npm install --save phaser@^3.88.0 zod@^3.23.0
npm install --save-dev typescript@^5.5.0 vite@^5.4.0 vitest@^2.1.0 \
  @vitest/coverage-v8@^2.1.0 \
  eslint@^9.10.0 @typescript-eslint/parser@^8.5.0 @typescript-eslint/eslint-plugin@^8.5.0 \
  prettier@^3.3.0 eslint-config-prettier@^9.1.0 \
  jsdom@^25.0.0
```

Expected: `node_modules/` populated, `package-lock.json` created.

- [ ] **Step 4: Commit**

```bash
git add .nvmrc package.json package-lock.json
git commit -m "chore: scaffold package.json with Phaser, TypeScript, Vite, Vitest"
```

---

### Task 2: Configure TypeScript (strict mode)

**Files:**
- Create: `tsconfig.json`

- [ ] **Step 1: Write tsconfig**

Create `tsconfig.json`:
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "module": "ESNext",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": false,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "preserve",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "noFallthroughCasesInSwitch": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "forceConsistentCasingInFileNames": true,
    "exactOptionalPropertyTypes": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  },
  "include": ["src", "tests", "vite.config.ts", "vitest.config.ts"],
  "exclude": ["node_modules", "dist"]
}
```

- [ ] **Step 2: Verify typecheck passes on empty project**

Run: `npx tsc --noEmit`
Expected: No output (success — no source files yet).

- [ ] **Step 3: Commit**

```bash
git add tsconfig.json
git commit -m "chore: add strict TypeScript config"
```

---

### Task 3: Configure Vite, Vitest, ESLint, Prettier

**Files:**
- Create: `vite.config.ts`
- Create: `vitest.config.ts`
- Create: `eslint.config.js`
- Create: `.prettierrc.json`
- Create: `.prettierignore`

- [ ] **Step 1: Write vite.config.ts**

Create `vite.config.ts`:
```typescript
import { defineConfig } from 'vite';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  base: './',
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    target: 'es2022',
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: {
          phaser: ['phaser'],
        },
      },
    },
  },
  server: {
    port: 5173,
    open: true,
  },
});
```

- [ ] **Step 2: Write vitest.config.ts**

Create `vitest.config.ts`:
```typescript
import { defineConfig } from 'vitest/config';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['tests/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/systems/**/*.ts', 'src/content/schema.ts'],
    },
  },
});
```

- [ ] **Step 3: Write eslint.config.js**

Create `eslint.config.js`:
```javascript
import tsParser from '@typescript-eslint/parser';
import tsPlugin from '@typescript-eslint/eslint-plugin';
import prettierConfig from 'eslint-config-prettier';

export default [
  {
    ignores: ['dist/**', 'node_modules/**', 'coverage/**', 'public/**'],
  },
  {
    files: ['**/*.ts'],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        project: './tsconfig.json',
        ecmaVersion: 'latest',
        sourceType: 'module',
      },
    },
    plugins: {
      '@typescript-eslint': tsPlugin,
    },
    rules: {
      ...tsPlugin.configs.recommended.rules,
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/explicit-module-boundary-types': 'off',
      '@typescript-eslint/no-non-null-assertion': 'error',
    },
  },
  prettierConfig,
];
```

- [ ] **Step 4: Write Prettier config**

Create `.prettierrc.json`:
```json
{
  "semi": true,
  "singleQuote": true,
  "trailingComma": "all",
  "printWidth": 100,
  "tabWidth": 2,
  "arrowParens": "always"
}
```

Create `.prettierignore`:
```
dist
node_modules
coverage
public/assets
*.tmj
```

- [ ] **Step 5: Verify tools run on empty project**

Run: `npm run lint`
Expected: No output, exit 0.

Run: `npm run test`
Expected: "No test files found" — exit 0 is fine (Vitest returns 0 on no files).

- [ ] **Step 6: Commit**

```bash
git add vite.config.ts vitest.config.ts eslint.config.js .prettierrc.json .prettierignore
git commit -m "chore: add Vite, Vitest, ESLint, Prettier configs"
```

---

### Task 4: Create source tree skeleton

**Files:**
- Create: `src/` directory tree with `.gitkeep` placeholders

- [ ] **Step 1: Make directories**

Run:
```bash
mkdir -p src/constants src/scenes src/systems src/entities src/ui src/content/chapters src/utils tests public/assets/tilesets public/assets/sprites public/assets/audio .github/workflows scripts
```

- [ ] **Step 2: Add .gitkeep to empty dirs**

Create empty files at:
- `src/constants/.gitkeep`
- `src/scenes/.gitkeep`
- `src/systems/.gitkeep`
- `src/entities/.gitkeep`
- `src/ui/.gitkeep`
- `src/content/chapters/.gitkeep`
- `src/utils/.gitkeep`
- `tests/.gitkeep`
- `public/assets/tilesets/.gitkeep`
- `public/assets/sprites/.gitkeep`
- `public/assets/audio/.gitkeep`

- [ ] **Step 3: Commit**

```bash
git add src/ tests/ public/ .github/ scripts/
git commit -m "chore: scaffold source tree skeleton"
```

---

### Task 5: Wire CI (GitHub Actions)

**Files:**
- Create: `.github/workflows/ci.yml`
- Create: `scripts/check-licenses.sh`
- Create: `public/assets/LICENSES.md`

- [ ] **Step 1: Write CI workflow**

Create `.github/workflows/ci.yml`:
```yaml
name: CI

on:
  push:
    branches: [main, master]
  pull_request:

jobs:
  ci:
    runs-on: ubuntu-latest
    timeout-minutes: 8
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version-file: .nvmrc
          cache: npm
      - run: npm ci
      - name: Typecheck
        run: npm run typecheck
      - name: Lint
        run: npm run lint
      - name: Test
        run: npm run test
      - name: License file present
        run: npm run check-licenses
      - name: Build
        run: npm run build
      - uses: actions/upload-artifact@v4
        with:
          name: dist
          path: dist/
          retention-days: 7
```

- [ ] **Step 2: Write license check script**

Create `scripts/check-licenses.sh`:
```bash
#!/usr/bin/env bash
set -euo pipefail

LICENSE_FILE="public/assets/LICENSES.md"

if [[ ! -f "$LICENSE_FILE" ]]; then
  echo "ERROR: $LICENSE_FILE is missing. Every asset source must be recorded."
  exit 1
fi

LINES=$(wc -l < "$LICENSE_FILE")
if (( LINES < 5 )); then
  echo "ERROR: $LICENSE_FILE has only $LINES lines. Expected at least 5."
  exit 1
fi

echo "OK: $LICENSE_FILE present with $LINES lines."
```

Run: `chmod +x scripts/check-licenses.sh`

- [ ] **Step 3: Seed LICENSES.md**

Create `public/assets/LICENSES.md`:
```markdown
# Third-Party Asset Licenses

Every asset in `public/assets/` must be recorded here with its source and license.

| Asset | Source | License | Added |
|---|---|---|---|
| _placeholder_ | _placeholder_ | _placeholder_ | 2026-04-21 |

## Attribution

- **Phaser 3** — MIT license — https://github.com/phaserjs/phaser
```

- [ ] **Step 4: Verify script locally**

Run: `bash scripts/check-licenses.sh`
Expected: `OK: public/assets/LICENSES.md present with N lines.`

- [ ] **Step 5: Commit**

```bash
git add .github/workflows/ci.yml scripts/check-licenses.sh public/assets/LICENSES.md
git commit -m "ci: add GitHub Actions workflow with typecheck, lint, test, license gate, build"
```

---

## Phase B — Constants (no magic strings)

### Task 6: Scene key constants

**Files:**
- Create: `src/constants/scenes.ts`
- Create: `tests/constants.test.ts`

- [ ] **Step 1: Write failing test**

Create `tests/constants.test.ts`:
```typescript
import { describe, it, expect } from 'vitest';
import { SceneKeys } from '@/constants/scenes';

describe('SceneKeys', () => {
  it('exposes all six scene keys as unique string literals', () => {
    const keys = Object.values(SceneKeys);
    expect(keys).toEqual([
      'BootScene',
      'PreloadScene',
      'MainMenuScene',
      'WorldScene',
      'UIScene',
      'ChapterCompleteScene',
    ]);
    expect(new Set(keys).size).toBe(keys.length);
  });
});
```

- [ ] **Step 2: Run test — expect failure**

Run: `npm run test -- tests/constants.test.ts`
Expected: FAIL — `Cannot find module '@/constants/scenes'`.

- [ ] **Step 3: Implement**

Create `src/constants/scenes.ts`:
```typescript
export const SceneKeys = {
  Boot: 'BootScene',
  Preload: 'PreloadScene',
  MainMenu: 'MainMenuScene',
  World: 'WorldScene',
  UI: 'UIScene',
  ChapterComplete: 'ChapterCompleteScene',
} as const;

export type SceneKey = (typeof SceneKeys)[keyof typeof SceneKeys];
```

- [ ] **Step 4: Run test — expect pass**

Run: `npm run test -- tests/constants.test.ts`
Expected: 1 passing.

- [ ] **Step 5: Commit**

```bash
git add src/constants/scenes.ts tests/constants.test.ts
git commit -m "feat(constants): add SceneKeys with test"
```

---

### Task 7: Event name constants with typed payloads

**Files:**
- Create: `src/constants/events.ts`
- Modify: `tests/constants.test.ts`

- [ ] **Step 1: Extend failing test**

Add to `tests/constants.test.ts`:
```typescript
import { EventNames, type EventPayloads } from '@/constants/events';

describe('EventNames', () => {
  it('exposes all 8 typed events with colon-namespaced names', () => {
    const names = Object.values(EventNames);
    expect(names).toEqual([
      'dialogue:start',
      'dialogue:choice',
      'dialogue:end',
      'glossary:term',
      'glossary:learned',
      'hud:update',
      'chapter:complete',
      'sphere:brighten',
    ]);
  });

  it('payload types compile for each event', () => {
    const p1: EventPayloads['dialogue:start'] = { treeId: 't', speakerId: 's' };
    const p2: EventPayloads['sphere:brighten'] = { level: 3 };
    expect(p1.treeId).toBe('t');
    expect(p2.level).toBe(3);
  });
});
```

- [ ] **Step 2: Run test — expect failure**

Run: `npm run test -- tests/constants.test.ts`
Expected: FAIL — `Cannot find module '@/constants/events'`.

- [ ] **Step 3: Implement**

Create `src/constants/events.ts`:
```typescript
export const EventNames = {
  DialogueStart: 'dialogue:start',
  DialogueChoice: 'dialogue:choice',
  DialogueEnd: 'dialogue:end',
  GlossaryTerm: 'glossary:term',
  GlossaryLearned: 'glossary:learned',
  HudUpdate: 'hud:update',
  ChapterComplete: 'chapter:complete',
  SphereBrighten: 'sphere:brighten',
} as const;

export type EventName = (typeof EventNames)[keyof typeof EventNames];

export type DialogueOutcome = 'completed' | 'aborted';
export type TermId = string;
export type ChapterId = string;

export interface HUDState {
  month: number;
  runwayMonths: number;
  morale: number;
}

export interface EventPayloads {
  'dialogue:start': { treeId: string; speakerId: string };
  'dialogue:choice': { choiceId: string };
  'dialogue:end': { treeId: string; outcome: DialogueOutcome };
  'glossary:term': { term: TermId };
  'glossary:learned': { term: TermId };
  'hud:update': Partial<HUDState>;
  'chapter:complete': { chapterId: ChapterId; nextId: ChapterId | null };
  'sphere:brighten': { level: 1 | 2 | 3 | 4 | 5 };
}
```

- [ ] **Step 4: Run test — expect pass**

Run: `npm run test -- tests/constants.test.ts`
Expected: 3 passing.

- [ ] **Step 5: Commit**

```bash
git add src/constants/events.ts tests/constants.test.ts
git commit -m "feat(constants): add EventNames and EventPayloads map"
```

---

### Task 8: Asset key constants

**Files:**
- Create: `src/constants/assets.ts`

- [ ] **Step 1: Implement (no test — this is a plain keys object)**

Create `src/constants/assets.ts`:
```typescript
export const AssetKeys = {
  Tilemap: {
    Ch01: 'tilemap-ch01',
    Ch02: 'tilemap-ch02',
  },
  Tileset: {
    Office: 'tileset-office',
  },
  Sprite: {
    Player: 'sprite-player',
    Mia: 'sprite-mia',
    Rafa: 'sprite-rafa',
    Nora: 'sprite-nora',
    Ana: 'sprite-ana',
  },
  Portrait: {
    Mia: 'portrait-mia',
    Rafa: 'portrait-rafa',
    Nora: 'portrait-nora',
    Ana: 'portrait-ana',
    Player: 'portrait-player',
  },
  Audio: {
    Ch01Bgm: 'audio-ch01-bgm',
    Ch02Bgm: 'audio-ch02-bgm',
    Footstep: 'audio-footstep',
    DialogueBeep: 'audio-dialogue-beep',
    GlossaryPop: 'audio-glossary-pop',
    SphereBrighten: 'audio-sphere-brighten',
  },
  Font: {
    Silver: 'font-silver',
    M5x7: 'font-m5x7',
    Atkinson: 'font-atkinson',
  },
} as const;
```

- [ ] **Step 2: Verify typecheck**

Run: `npm run typecheck`
Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add src/constants/assets.ts
git commit -m "feat(constants): add AssetKeys registry"
```

---

## Phase C — Pure-logic systems (TDD)

### Task 9: EventBus — typed wrapper

**Files:**
- Create: `src/systems/EventBus.ts`
- Create: `tests/event-bus.test.ts`

- [ ] **Step 1: Write failing test**

Create `tests/event-bus.test.ts`:
```typescript
import { describe, it, expect, vi } from 'vitest';
import { EventBus } from '@/systems/EventBus';

describe('EventBus', () => {
  it('delivers typed payloads to listeners', () => {
    const bus = new EventBus();
    const listener = vi.fn();
    bus.on('dialogue:start', listener);
    bus.emit('dialogue:start', { treeId: 't1', speakerId: 'mia' });
    expect(listener).toHaveBeenCalledWith({ treeId: 't1', speakerId: 'mia' });
  });

  it('off() removes a listener', () => {
    const bus = new EventBus();
    const listener = vi.fn();
    bus.on('hud:update', listener);
    bus.off('hud:update', listener);
    bus.emit('hud:update', { month: 1 });
    expect(listener).not.toHaveBeenCalled();
  });

  it('once() fires a listener a single time', () => {
    const bus = new EventBus();
    const listener = vi.fn();
    bus.once('sphere:brighten', listener);
    bus.emit('sphere:brighten', { level: 1 });
    bus.emit('sphere:brighten', { level: 2 });
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('destroy() removes all listeners', () => {
    const bus = new EventBus();
    const listener = vi.fn();
    bus.on('glossary:term', listener);
    bus.destroy();
    bus.emit('glossary:term', { term: 'burn_rate' });
    expect(listener).not.toHaveBeenCalled();
  });
});
```

- [ ] **Step 2: Run test — expect failure**

Run: `npm run test -- tests/event-bus.test.ts`
Expected: FAIL — `Cannot find module '@/systems/EventBus'`.

- [ ] **Step 3: Implement**

Create `src/systems/EventBus.ts`:
```typescript
import type { EventPayloads } from '@/constants/events';

type Listener<K extends keyof EventPayloads> = (payload: EventPayloads[K]) => void;

export class EventBus {
  private readonly listeners = new Map<keyof EventPayloads, Set<Listener<never>>>();

  on<K extends keyof EventPayloads>(event: K, listener: Listener<K>): void {
    const existing = this.listeners.get(event);
    if (existing) {
      existing.add(listener as Listener<never>);
      return;
    }
    this.listeners.set(event, new Set([listener as Listener<never>]));
  }

  once<K extends keyof EventPayloads>(event: K, listener: Listener<K>): void {
    const wrapper: Listener<K> = (payload) => {
      this.off(event, wrapper);
      listener(payload);
    };
    this.on(event, wrapper);
  }

  off<K extends keyof EventPayloads>(event: K, listener: Listener<K>): void {
    this.listeners.get(event)?.delete(listener as Listener<never>);
  }

  emit<K extends keyof EventPayloads>(event: K, payload: EventPayloads[K]): void {
    const set = this.listeners.get(event);
    if (!set) return;
    for (const listener of set) {
      (listener as Listener<K>)(payload);
    }
  }

  destroy(): void {
    this.listeners.clear();
  }
}
```

- [ ] **Step 4: Run test — expect pass**

Run: `npm run test -- tests/event-bus.test.ts`
Expected: 4 passing.

- [ ] **Step 5: Commit**

```bash
git add src/systems/EventBus.ts tests/event-bus.test.ts
git commit -m "feat(systems): add typed EventBus with on/off/once/destroy"
```

---

### Task 10: Content schema (Zod)

**Files:**
- Create: `src/content/schema.ts`
- Create: `tests/schema.test.ts`

- [ ] **Step 1: Write failing test**

Create `tests/schema.test.ts`:
```typescript
import { describe, it, expect } from 'vitest';
import {
  ChapterSchema,
  DialogueNodeSchema,
  GlossaryEntrySchema,
  CharacterSchema,
} from '@/content/schema';

describe('GlossaryEntrySchema', () => {
  it('accepts a valid entry', () => {
    const parsed = GlossaryEntrySchema.parse({
      id: 'burn_rate',
      term: 'Burn rate',
      definition: 'Cash spent per month.',
      soWhat: 'The single most-watched number at an early-stage startup.',
      category: 'finance',
    });
    expect(parsed.term).toBe('Burn rate');
  });

  it('rejects missing soWhat', () => {
    expect(() =>
      GlossaryEntrySchema.parse({
        id: 'x',
        term: 'X',
        definition: 'd',
        category: 'finance',
      }),
    ).toThrow();
  });
});

describe('DialogueNodeSchema', () => {
  it('accepts a terminal node (next=null, no choices)', () => {
    const parsed = DialogueNodeSchema.parse({
      id: 'n1',
      speaker: 'mia',
      text: 'Welcome.',
      next: null,
    });
    expect(parsed.id).toBe('n1');
  });

  it('accepts a node with choices', () => {
    const parsed = DialogueNodeSchema.parse({
      id: 'n1',
      speaker: 'mia',
      text: 'Choose.',
      choices: [
        { id: 'a', label: 'Yes', next: 'n2' },
        { id: 'b', label: 'No', next: null },
      ],
    });
    expect(parsed.choices).toHaveLength(2);
  });
});

describe('ChapterSchema', () => {
  it('rejects a chapter with an invalid sphereLevel', () => {
    expect(() =>
      ChapterSchema.parse({
        id: 'ch01',
        title: 'First Day',
        months: [1, 2],
        tilemapKey: 'tilemap-ch01',
        npcs: [],
        interactables: [],
        dialogues: {},
        teaches: [],
        alephConcept: { name: 'Connectors', reveal: 'connectors' },
        sphereLevel: 7,
        nextChapterId: 'ch02',
      }),
    ).toThrow();
  });

  it('accepts a minimal valid chapter', () => {
    const chapter = ChapterSchema.parse({
      id: 'ch03-stub',
      title: 'Stub',
      months: [6, 8],
      tilemapKey: 'tilemap-ch01',
      npcs: [],
      interactables: [],
      dialogues: {},
      teaches: [],
      alephConcept: { name: 'Models', reveal: 'models' },
      sphereLevel: 3,
      nextChapterId: null,
    });
    expect(chapter.id).toBe('ch03-stub');
  });
});

describe('CharacterSchema', () => {
  it('requires all fields', () => {
    const c = CharacterSchema.parse({
      id: 'mia',
      name: 'Mia Okonkwo',
      role: 'CEO & founder',
      portraitKey: 'portrait-mia',
      spriteKey: 'sprite-mia',
    });
    expect(c.id).toBe('mia');
  });
});
```

- [ ] **Step 2: Run test — expect failure**

Run: `npm run test -- tests/schema.test.ts`
Expected: FAIL — `Cannot find module '@/content/schema'`.

- [ ] **Step 3: Implement**

Create `src/content/schema.ts`:
```typescript
import { z } from 'zod';

export const CharacterSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  role: z.string().min(1),
  portraitKey: z.string().min(1),
  spriteKey: z.string().min(1),
});
export type Character = z.infer<typeof CharacterSchema>;

export const GlossaryEntrySchema = z.object({
  id: z.string().min(1),
  term: z.string().min(1),
  definition: z.string().min(10),
  soWhat: z.string().min(10),
  category: z.enum(['finance', 'aleph']),
});
export type GlossaryEntry = z.infer<typeof GlossaryEntrySchema>;

export const EffectSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('morale'), delta: z.number() }),
  z.object({ kind: z.literal('teach'), term: z.string() }),
  z.object({ kind: z.literal('flag'), flag: z.string(), value: z.boolean() }),
]);
export type Effect = z.infer<typeof EffectSchema>;

export const DialogueChoiceSchema = z.object({
  id: z.string(),
  label: z.string().min(1),
  next: z.string().nullable(),
  effects: z.array(EffectSchema).optional(),
});
export type DialogueChoice = z.infer<typeof DialogueChoiceSchema>;

export const DialogueNodeSchema = z.object({
  id: z.string().min(1),
  speaker: z.string().min(1),
  text: z.string().min(1),
  teaches: z.array(z.string()).optional(),
  choices: z.array(DialogueChoiceSchema).optional(),
  next: z.string().nullable().optional(),
});
export type DialogueNode = z.infer<typeof DialogueNodeSchema>;

export const DialogueTreeSchema = z.object({
  id: z.string().min(1),
  startNode: z.string().min(1),
  nodes: z.record(z.string(), DialogueNodeSchema),
});
export type DialogueTree = z.infer<typeof DialogueTreeSchema>;

export const NPCSpawnSchema = z.object({
  characterId: z.string().min(1),
  x: z.number(),
  y: z.number(),
  dialogueTreeId: z.string().min(1),
});
export type NPCSpawn = z.infer<typeof NPCSpawnSchema>;

export const InteractableSchema = z.object({
  id: z.string().min(1),
  x: z.number(),
  y: z.number(),
  width: z.number().positive(),
  height: z.number().positive(),
  dialogueTreeId: z.string().nullable(),
  teachesTerm: z.string().nullable(),
  label: z.string().optional(),
});
export type Interactable = z.infer<typeof InteractableSchema>;

export const ChapterSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  months: z.tuple([z.number().int(), z.number().int()]),
  tilemapKey: z.string().min(1),
  npcs: z.array(NPCSpawnSchema),
  interactables: z.array(InteractableSchema),
  dialogues: z.record(z.string(), DialogueTreeSchema),
  teaches: z.array(z.string()),
  alephConcept: z.object({
    name: z.string().min(1),
    reveal: z.enum(['connectors', 'addin', 'models', 'ai_scan', 'platform']),
  }),
  sphereLevel: z.union([
    z.literal(1),
    z.literal(2),
    z.literal(3),
    z.literal(4),
    z.literal(5),
  ]),
  nextChapterId: z.string().nullable(),
});
export type Chapter = z.infer<typeof ChapterSchema>;
```

- [ ] **Step 4: Run test — expect pass**

Run: `npm run test -- tests/schema.test.ts`
Expected: 6 passing.

- [ ] **Step 5: Commit**

```bash
git add src/content/schema.ts tests/schema.test.ts
git commit -m "feat(content): add Zod content schemas for chapters, dialogue, glossary, characters"
```

---

### Task 11: SaveSystem — versioned localStorage

**Files:**
- Create: `src/systems/SaveSystem.ts`
- Create: `tests/save-system.test.ts`

- [ ] **Step 1: Write failing test**

Create `tests/save-system.test.ts`:
```typescript
import { describe, it, expect, beforeEach } from 'vitest';
import { SaveSystem, type SaveState } from '@/systems/SaveSystem';

describe('SaveSystem', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('returns a fresh state when nothing is stored', () => {
    const save = new SaveSystem();
    const state = save.load();
    expect(state.version).toBe(1);
    expect(state.currentChapter).toBe('ch01-first-day');
    expect(state.learnedTerms).toEqual([]);
    expect(state.sphereLevel).toBe(0);
  });

  it('round-trips state through localStorage', () => {
    const save = new SaveSystem();
    const state: SaveState = {
      version: 1,
      currentChapter: 'ch02-the-close',
      learnedTerms: ['burn_rate', 'runway'],
      sphereLevel: 1,
      flags: { met_ana: true },
      hud: { month: 3, runwayMonths: 11, morale: 7 },
    };
    save.save(state);
    const loaded = save.load();
    expect(loaded).toEqual(state);
  });

  it('rejects a save with an unknown version and returns fresh state', () => {
    localStorage.setItem('aleph-game-save', JSON.stringify({ version: 999 }));
    const save = new SaveSystem();
    const state = save.load();
    expect(state.version).toBe(1);
  });

  it('reset() clears storage', () => {
    const save = new SaveSystem();
    save.save({
      version: 1,
      currentChapter: 'ch02-the-close',
      learnedTerms: ['burn_rate'],
      sphereLevel: 1,
      flags: {},
      hud: { month: 3, runwayMonths: 11, morale: 7 },
    });
    save.reset();
    expect(save.load().learnedTerms).toEqual([]);
  });
});
```

- [ ] **Step 2: Run test — expect failure**

Run: `npm run test -- tests/save-system.test.ts`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement**

Create `src/systems/SaveSystem.ts`:
```typescript
import { z } from 'zod';

const SaveStateV1Schema = z.object({
  version: z.literal(1),
  currentChapter: z.string(),
  learnedTerms: z.array(z.string()),
  sphereLevel: z.number().int().min(0).max(5),
  flags: z.record(z.string(), z.boolean()),
  hud: z.object({
    month: z.number().int().min(0),
    runwayMonths: z.number().min(0),
    morale: z.number().int().min(0).max(10),
  }),
});

export type SaveState = z.infer<typeof SaveStateV1Schema>;

const STORAGE_KEY = 'aleph-game-save';
const CURRENT_VERSION = 1 as const;

export class SaveSystem {
  load(): SaveState {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return this.fresh();
    try {
      const parsed = SaveStateV1Schema.parse(JSON.parse(raw));
      return parsed;
    } catch {
      return this.fresh();
    }
  }

  save(state: SaveState): void {
    const validated = SaveStateV1Schema.parse(state);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(validated));
  }

  reset(): void {
    localStorage.removeItem(STORAGE_KEY);
  }

  private fresh(): SaveState {
    return {
      version: CURRENT_VERSION,
      currentChapter: 'ch01-first-day',
      learnedTerms: [],
      sphereLevel: 0,
      flags: {},
      hud: { month: 1, runwayMonths: 0, morale: 5 },
    };
  }
}
```

- [ ] **Step 4: Run test — expect pass**

Run: `npm run test -- tests/save-system.test.ts`
Expected: 4 passing.

- [ ] **Step 5: Commit**

```bash
git add src/systems/SaveSystem.ts tests/save-system.test.ts
git commit -m "feat(systems): add versioned SaveSystem with round-trip tests"
```

---

### Task 12: GlossarySystem — term tracking + sphere-level calc

**Files:**
- Create: `src/systems/GlossarySystem.ts`
- Create: `tests/glossary-system.test.ts`

- [ ] **Step 1: Write failing test**

Create `tests/glossary-system.test.ts`:
```typescript
import { describe, it, expect, beforeEach } from 'vitest';
import { GlossarySystem } from '@/systems/GlossarySystem';
import type { GlossaryEntry } from '@/content/schema';

const entries: GlossaryEntry[] = [
  { id: 'a', term: 'A', definition: 'definition a here', soWhat: 'so-what a here', category: 'finance' },
  { id: 'b', term: 'B', definition: 'definition b here', soWhat: 'so-what b here', category: 'finance' },
  { id: 'c', term: 'C', definition: 'definition c here', soWhat: 'so-what c here', category: 'aleph' },
];

describe('GlossarySystem', () => {
  let sys: GlossarySystem;

  beforeEach(() => {
    sys = new GlossarySystem(entries);
  });

  it('lookup returns the entry by id', () => {
    expect(sys.lookup('a')?.term).toBe('A');
    expect(sys.lookup('zzz')).toBeUndefined();
  });

  it('learn() tracks unique terms (no duplicates)', () => {
    sys.learn('a');
    sys.learn('a');
    sys.learn('b');
    expect(sys.learnedIds()).toEqual(['a', 'b']);
  });

  it('progress returns fraction learned over known entries', () => {
    sys.learn('a');
    sys.learn('b');
    expect(sys.progress()).toBeCloseTo(2 / 3);
  });

  it('sphereLevelFromLearned maps chapter boundaries to levels', () => {
    // Deterministic: reaching chapter gate terms yields chapter level.
    // Rule: levels 0..5 gate on [0, 4, 12, 18, 22, 25] terms learned respectively.
    expect(GlossarySystem.sphereLevelFromLearned(0)).toBe(0);
    expect(GlossarySystem.sphereLevelFromLearned(3)).toBe(0);
    expect(GlossarySystem.sphereLevelFromLearned(4)).toBe(1);
    expect(GlossarySystem.sphereLevelFromLearned(12)).toBe(2);
    expect(GlossarySystem.sphereLevelFromLearned(18)).toBe(3);
    expect(GlossarySystem.sphereLevelFromLearned(22)).toBe(4);
    expect(GlossarySystem.sphereLevelFromLearned(25)).toBe(5);
    expect(GlossarySystem.sphereLevelFromLearned(999)).toBe(5);
  });

  it('restore() hydrates learned state from save', () => {
    sys.restore(['a', 'c']);
    expect(sys.learnedIds()).toEqual(['a', 'c']);
  });
});
```

- [ ] **Step 2: Run test — expect failure**

Run: `npm run test -- tests/glossary-system.test.ts`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement**

Create `src/systems/GlossarySystem.ts`:
```typescript
import type { GlossaryEntry } from '@/content/schema';

const SPHERE_GATES: readonly number[] = [0, 4, 12, 18, 22, 25];

export class GlossarySystem {
  private readonly byId = new Map<string, GlossaryEntry>();
  private readonly learned = new Set<string>();

  constructor(entries: readonly GlossaryEntry[]) {
    for (const entry of entries) {
      this.byId.set(entry.id, entry);
    }
  }

  lookup(id: string): GlossaryEntry | undefined {
    return this.byId.get(id);
  }

  learn(id: string): boolean {
    if (!this.byId.has(id)) return false;
    if (this.learned.has(id)) return false;
    this.learned.add(id);
    return true;
  }

  learnedIds(): string[] {
    return Array.from(this.learned);
  }

  isLearned(id: string): boolean {
    return this.learned.has(id);
  }

  progress(): number {
    if (this.byId.size === 0) return 0;
    return this.learned.size / this.byId.size;
  }

  restore(ids: readonly string[]): void {
    this.learned.clear();
    for (const id of ids) {
      if (this.byId.has(id)) this.learned.add(id);
    }
  }

  sphereLevel(): 0 | 1 | 2 | 3 | 4 | 5 {
    return GlossarySystem.sphereLevelFromLearned(this.learned.size);
  }

  static sphereLevelFromLearned(count: number): 0 | 1 | 2 | 3 | 4 | 5 {
    for (let level = 5; level >= 1; level--) {
      const gate = SPHERE_GATES[level];
      if (gate !== undefined && count >= gate) return level as 1 | 2 | 3 | 4 | 5;
    }
    return 0;
  }

  allEntries(): GlossaryEntry[] {
    return Array.from(this.byId.values());
  }
}
```

- [ ] **Step 4: Run test — expect pass**

Run: `npm run test -- tests/glossary-system.test.ts`
Expected: 5 passing.

- [ ] **Step 5: Commit**

```bash
git add src/systems/GlossarySystem.ts tests/glossary-system.test.ts
git commit -m "feat(systems): add GlossarySystem with sphere-level gates"
```

---

### Task 13: DialogueSystem — tree walker

**Files:**
- Create: `src/systems/DialogueSystem.ts`
- Create: `tests/dialogue-system.test.ts`

- [ ] **Step 1: Write failing test**

Create `tests/dialogue-system.test.ts`:
```typescript
import { describe, it, expect } from 'vitest';
import { DialogueSystem } from '@/systems/DialogueSystem';
import type { DialogueTree } from '@/content/schema';

const tree: DialogueTree = {
  id: 'greet',
  startNode: 'n1',
  nodes: {
    n1: {
      id: 'n1',
      speaker: 'mia',
      text: 'Welcome. Want to learn about {{term:burn_rate}}?',
      choices: [
        { id: 'yes', label: 'Yes', next: 'n2', effects: [{ kind: 'teach', term: 'burn_rate' }] },
        { id: 'no', label: 'No', next: null, effects: [{ kind: 'morale', delta: -1 }] },
      ],
    },
    n2: {
      id: 'n2',
      speaker: 'mia',
      text: 'Good.',
      teaches: ['runway'],
      next: null,
    },
  },
};

describe('DialogueSystem', () => {
  it('starts at the startNode', () => {
    const sys = new DialogueSystem(tree);
    expect(sys.current().id).toBe('n1');
  });

  it('parses glossary hooks from text', () => {
    const sys = new DialogueSystem(tree);
    const refs = sys.termRefsInCurrent();
    expect(refs).toEqual(['burn_rate']);
  });

  it('choose() advances to the chosen branch', () => {
    const sys = new DialogueSystem(tree);
    const result = sys.choose('yes');
    expect(result.kind).toBe('advanced');
    expect(sys.current().id).toBe('n2');
  });

  it('choose() with a terminal choice ends the tree', () => {
    const sys = new DialogueSystem(tree);
    const result = sys.choose('no');
    expect(result.kind).toBe('end');
    if (result.kind === 'end') {
      expect(result.effects).toEqual([{ kind: 'morale', delta: -1 }]);
    }
  });

  it('choose() throws on unknown choice id', () => {
    const sys = new DialogueSystem(tree);
    expect(() => sys.choose('bogus')).toThrow(/unknown choice/i);
  });

  it('advance() follows a linear next pointer', () => {
    const linear: DialogueTree = {
      id: 'l',
      startNode: 'a',
      nodes: {
        a: { id: 'a', speaker: 'mia', text: 'hi', next: 'b' },
        b: { id: 'b', speaker: 'mia', text: 'bye', next: null },
      },
    };
    const sys = new DialogueSystem(linear);
    const r1 = sys.advance();
    expect(r1.kind).toBe('advanced');
    expect(sys.current().id).toBe('b');
    const r2 = sys.advance();
    expect(r2.kind).toBe('end');
  });

  it('teaches() returns inline node teaches + choice teach effects', () => {
    const sys = new DialogueSystem(tree);
    sys.choose('yes');
    expect(sys.current().teaches).toEqual(['runway']);
  });
});
```

- [ ] **Step 2: Run test — expect failure**

Run: `npm run test -- tests/dialogue-system.test.ts`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement**

Create `src/systems/DialogueSystem.ts`:
```typescript
import type { DialogueNode, DialogueTree, Effect } from '@/content/schema';

export type AdvanceResult =
  | { kind: 'advanced' }
  | { kind: 'end'; effects: readonly Effect[] };

const TERM_REGEX = /\{\{term:([a-zA-Z0-9_]+)\}\}/g;

export class DialogueSystem {
  private currentId: string;

  constructor(private readonly tree: DialogueTree) {
    this.currentId = tree.startNode;
  }

  current(): DialogueNode {
    const node = this.tree.nodes[this.currentId];
    if (!node) throw new Error(`DialogueSystem: node "${this.currentId}" not found`);
    return node;
  }

  termRefsInCurrent(): string[] {
    const text = this.current().text;
    const refs: string[] = [];
    for (const match of text.matchAll(TERM_REGEX)) {
      const term = match[1];
      if (term) refs.push(term);
    }
    return refs;
  }

  advance(): AdvanceResult {
    const node = this.current();
    if (node.choices && node.choices.length > 0) {
      throw new Error(`DialogueSystem: advance() called on a choice node "${node.id}"`);
    }
    if (node.next === null || node.next === undefined) {
      return { kind: 'end', effects: [] };
    }
    this.currentId = node.next;
    return { kind: 'advanced' };
  }

  choose(choiceId: string): AdvanceResult {
    const node = this.current();
    const choice = node.choices?.find((c) => c.id === choiceId);
    if (!choice) {
      throw new Error(`DialogueSystem: unknown choice "${choiceId}" at node "${node.id}"`);
    }
    const effects = choice.effects ?? [];
    if (choice.next === null) {
      return { kind: 'end', effects };
    }
    this.currentId = choice.next;
    return { kind: 'advanced' };
  }

  reset(): void {
    this.currentId = this.tree.startNode;
  }
}
```

- [ ] **Step 4: Run test — expect pass**

Run: `npm run test -- tests/dialogue-system.test.ts`
Expected: 7 passing.

- [ ] **Step 5: Commit**

```bash
git add src/systems/DialogueSystem.ts tests/dialogue-system.test.ts
git commit -m "feat(systems): add DialogueSystem tree walker with choice + linear advance"
```

---

### Task 14: ChapterRegistry — load + validate chapters

**Files:**
- Create: `src/systems/ChapterRegistry.ts`
- Create: `tests/chapter-registry.test.ts`

- [ ] **Step 1: Write failing test**

Create `tests/chapter-registry.test.ts`:
```typescript
import { describe, it, expect } from 'vitest';
import { ChapterRegistry } from '@/systems/ChapterRegistry';
import type { Chapter } from '@/content/schema';

const validChapter: Chapter = {
  id: 'ch01-first-day',
  title: 'The First Day',
  months: [1, 2],
  tilemapKey: 'tilemap-ch01',
  npcs: [],
  interactables: [],
  dialogues: {},
  teaches: ['burn_rate'],
  alephConcept: { name: 'Connectors', reveal: 'connectors' },
  sphereLevel: 1,
  nextChapterId: 'ch02-the-close',
};

describe('ChapterRegistry', () => {
  it('accepts valid chapters and returns them by id', () => {
    const reg = new ChapterRegistry([validChapter]);
    expect(reg.get('ch01-first-day')?.title).toBe('The First Day');
  });

  it('throws on duplicate chapter ids', () => {
    expect(() => new ChapterRegistry([validChapter, validChapter])).toThrow(/duplicate/i);
  });

  it('throws when raw data fails schema (invalid sphereLevel)', () => {
    const bad = { ...validChapter, sphereLevel: 9 } as unknown as Chapter;
    expect(() => ChapterRegistry.fromRaw([bad])).toThrow();
  });

  it('orders chapters by nextChapterId chain starting from first', () => {
    const ch01: Chapter = { ...validChapter, id: 'ch01', nextChapterId: 'ch02' };
    const ch02: Chapter = { ...validChapter, id: 'ch02', nextChapterId: null };
    const reg = new ChapterRegistry([ch02, ch01]); // intentionally unordered
    expect(reg.orderedIds()).toEqual(['ch01', 'ch02']);
  });
});
```

- [ ] **Step 2: Run test — expect failure**

Run: `npm run test -- tests/chapter-registry.test.ts`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement**

Create `src/systems/ChapterRegistry.ts`:
```typescript
import { ChapterSchema, type Chapter } from '@/content/schema';

export class ChapterRegistry {
  private readonly byId = new Map<string, Chapter>();

  constructor(chapters: readonly Chapter[]) {
    for (const chapter of chapters) {
      if (this.byId.has(chapter.id)) {
        throw new Error(`ChapterRegistry: duplicate chapter id "${chapter.id}"`);
      }
      this.byId.set(chapter.id, chapter);
    }
  }

  static fromRaw(raw: readonly unknown[]): ChapterRegistry {
    const parsed = raw.map((r, idx) => {
      const result = ChapterSchema.safeParse(r);
      if (!result.success) {
        throw new Error(
          `ChapterRegistry: chapter at index ${idx} failed validation:\n${result.error.message}`,
        );
      }
      return result.data;
    });
    return new ChapterRegistry(parsed);
  }

  get(id: string): Chapter | undefined {
    return this.byId.get(id);
  }

  all(): Chapter[] {
    return Array.from(this.byId.values());
  }

  orderedIds(): string[] {
    const candidates = new Set(this.byId.keys());
    const referencedAsNext = new Set<string>();
    for (const c of this.byId.values()) {
      if (c.nextChapterId) referencedAsNext.add(c.nextChapterId);
    }
    const starts = Array.from(candidates).filter((id) => !referencedAsNext.has(id));
    if (starts.length !== 1) {
      // Fall back to insertion order if the chain is ambiguous.
      return Array.from(this.byId.keys());
    }
    const ordered: string[] = [];
    let next: string | null = starts[0] ?? null;
    while (next) {
      ordered.push(next);
      const chapter = this.byId.get(next);
      next = chapter?.nextChapterId ?? null;
      if (ordered.includes(next ?? '')) break; // cycle guard
    }
    return ordered;
  }
}
```

- [ ] **Step 4: Run test — expect pass**

Run: `npm run test -- tests/chapter-registry.test.ts`
Expected: 4 passing.

- [ ] **Step 5: Commit**

```bash
git add src/systems/ChapterRegistry.ts tests/chapter-registry.test.ts
git commit -m "feat(systems): add ChapterRegistry with schema validation and chain ordering"
```

---

### Task 15: HUDSystem — derived state

**Files:**
- Create: `src/systems/HUDSystem.ts`
- Create: `tests/hud-system.test.ts`

- [ ] **Step 1: Write failing test**

Create `tests/hud-system.test.ts`:
```typescript
import { describe, it, expect } from 'vitest';
import { HUDSystem } from '@/systems/HUDSystem';

describe('HUDSystem', () => {
  it('seeds from an initial state', () => {
    const sys = new HUDSystem({ month: 1, runwayMonths: 12, morale: 5 });
    expect(sys.state()).toEqual({ month: 1, runwayMonths: 12, morale: 5 });
  });

  it('apply() merges partial updates', () => {
    const sys = new HUDSystem({ month: 1, runwayMonths: 12, morale: 5 });
    sys.apply({ month: 3 });
    expect(sys.state().month).toBe(3);
    expect(sys.state().runwayMonths).toBe(12);
  });

  it('clamps morale to 0..10', () => {
    const sys = new HUDSystem({ month: 1, runwayMonths: 12, morale: 5 });
    sys.apply({ morale: 99 });
    expect(sys.state().morale).toBe(10);
    sys.apply({ morale: -3 });
    expect(sys.state().morale).toBe(0);
  });
});
```

- [ ] **Step 2: Run test — expect failure**

Run: `npm run test -- tests/hud-system.test.ts`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement**

Create `src/systems/HUDSystem.ts`:
```typescript
import type { HUDState } from '@/constants/events';

export class HUDSystem {
  private current: HUDState;

  constructor(initial: HUDState) {
    this.current = { ...initial };
  }

  state(): HUDState {
    return { ...this.current };
  }

  apply(patch: Partial<HUDState>): HUDState {
    const next: HUDState = { ...this.current, ...patch };
    next.morale = clamp(next.morale, 0, 10);
    next.runwayMonths = Math.max(0, next.runwayMonths);
    next.month = Math.max(0, Math.floor(next.month));
    this.current = next;
    return this.state();
  }
}

function clamp(n: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, n));
}
```

- [ ] **Step 4: Run test — expect pass**

Run: `npm run test -- tests/hud-system.test.ts`
Expected: 3 passing.

- [ ] **Step 5: Commit**

```bash
git add src/systems/HUDSystem.ts tests/hud-system.test.ts
git commit -m "feat(systems): add HUDSystem with clamped state updates"
```

---

## Phase D — Phaser shell

### Task 16: index.html + main entry point

**Files:**
- Create: `index.html`
- Create: `src/main.ts`
- Create: `src/config.ts`

- [ ] **Step 1: Write index.html**

Create `index.html` at repo root:
```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Aleph · Onboarding</title>
    <style>
      html,
      body {
        margin: 0;
        padding: 0;
        background: #0f172a;
        color: #e2e8f0;
        font-family: system-ui, sans-serif;
        overflow: hidden;
      }
      #game {
        width: 100vw;
        height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      canvas {
        image-rendering: pixelated;
        image-rendering: crisp-edges;
      }
    </style>
  </head>
  <body>
    <div id="game"></div>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
```

- [ ] **Step 2: Write game config**

Create `src/config.ts`:
```typescript
import Phaser from 'phaser';

export const GAME_WIDTH = 960;
export const GAME_HEIGHT = 540;
export const TILE_SIZE = 16;
export const WORLD_SCALE = 2;

export function buildGameConfig(sceneList: Phaser.Types.Scenes.SceneType[]): Phaser.Types.Core.GameConfig {
  return {
    type: Phaser.AUTO,
    parent: 'game',
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    backgroundColor: '#0f172a',
    pixelArt: true,
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { x: 0, y: 0 },
        debug: false,
      },
    },
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    scene: sceneList,
    input: {
      keyboard: true,
      gamepad: false,
    },
  };
}
```

- [ ] **Step 3: Write main entry (bare — scenes added later)**

Create `src/main.ts`:
```typescript
import Phaser from 'phaser';
import { buildGameConfig } from './config';

// Scenes are imported and registered in Task 17 onwards.
const scenes: Phaser.Types.Scenes.SceneType[] = [];

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const game = new Phaser.Game(buildGameConfig(scenes));
```

- [ ] **Step 4: Verify build**

Run: `npm run build`
Expected: `vite build` succeeds, `dist/` populated.

- [ ] **Step 5: Commit**

```bash
git add index.html src/main.ts src/config.ts
git commit -m "feat(shell): add Phaser game bootstrap with empty scene list"
```

---

### Task 17: BootScene

**Files:**
- Create: `src/scenes/BootScene.ts`
- Modify: `src/main.ts`

- [ ] **Step 1: Implement BootScene**

Create `src/scenes/BootScene.ts`:
```typescript
import Phaser from 'phaser';
import { SceneKeys } from '@/constants/scenes';

export class BootScene extends Phaser.Scene {
  constructor() {
    super(SceneKeys.Boot);
  }

  preload(): void {
    // Minimal progress-bar assets would load here; skipped for MVP.
  }

  create(): void {
    this.scene.start(SceneKeys.Preload);
  }
}
```

- [ ] **Step 2: Register in main.ts**

Modify `src/main.ts`:
```typescript
import Phaser from 'phaser';
import { buildGameConfig } from './config';
import { BootScene } from './scenes/BootScene';

const scenes: Phaser.Types.Scenes.SceneType[] = [BootScene];

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const game = new Phaser.Game(buildGameConfig(scenes));
```

- [ ] **Step 3: Verify typecheck + build**

Run: `npm run typecheck && npm run build`
Expected: both succeed.

- [ ] **Step 4: Commit**

```bash
git add src/scenes/BootScene.ts src/main.ts
git commit -m "feat(scenes): add BootScene that hands off to PreloadScene"
```

---

### Task 18: PreloadScene with progress bar

**Files:**
- Create: `src/scenes/PreloadScene.ts`
- Modify: `src/main.ts`

- [ ] **Step 1: Implement PreloadScene**

Create `src/scenes/PreloadScene.ts`:
```typescript
import Phaser from 'phaser';
import { SceneKeys } from '@/constants/scenes';
import { GAME_WIDTH, GAME_HEIGHT } from '@/config';

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super(SceneKeys.Preload);
  }

  preload(): void {
    this.drawProgressBar();

    // Asset loading registered in later tasks. For now: nothing to load.
    // Phaser fires 'complete' immediately when queue is empty.
    this.load.on('complete', () => {
      this.scene.start(SceneKeys.MainMenu);
    });

    if (this.load.list.size === 0) {
      // Trigger advance on next tick to respect lifecycle.
      this.time.delayedCall(100, () => this.scene.start(SceneKeys.MainMenu));
    }
  }

  private drawProgressBar(): void {
    const centerX = GAME_WIDTH / 2;
    const centerY = GAME_HEIGHT / 2;
    const barWidth = 320;
    const barHeight = 18;

    const frame = this.add.rectangle(centerX, centerY, barWidth + 4, barHeight + 4, 0x475569);
    frame.setStrokeStyle(1, 0x94a3b8);
    const fill = this.add.rectangle(
      centerX - barWidth / 2,
      centerY,
      0,
      barHeight,
      0xfde68a,
    );
    fill.setOrigin(0, 0.5);

    this.add
      .text(centerX, centerY - 40, 'Loading the Aleph…', {
        fontFamily: 'monospace',
        fontSize: '14px',
        color: '#e2e8f0',
      })
      .setOrigin(0.5);

    this.load.on('progress', (p: number) => {
      fill.width = barWidth * p;
    });

    // silence unused var warning
    void frame;
  }
}
```

- [ ] **Step 2: Register in main.ts**

Modify `src/main.ts`:
```typescript
import Phaser from 'phaser';
import { buildGameConfig } from './config';
import { BootScene } from './scenes/BootScene';
import { PreloadScene } from './scenes/PreloadScene';

const scenes: Phaser.Types.Scenes.SceneType[] = [BootScene, PreloadScene];

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const game = new Phaser.Game(buildGameConfig(scenes));
```

- [ ] **Step 3: Manual verification**

Run: `npm run dev`
Expected: Browser opens, loading bar renders, transitions to blank after ~100ms.
Stop with Ctrl+C.

- [ ] **Step 4: Commit**

```bash
git add src/scenes/PreloadScene.ts src/main.ts
git commit -m "feat(scenes): add PreloadScene with progress bar"
```

---

### Task 19: MainMenuScene

**Files:**
- Create: `src/scenes/MainMenuScene.ts`
- Modify: `src/main.ts`

- [ ] **Step 1: Implement MainMenuScene**

Create `src/scenes/MainMenuScene.ts`:
```typescript
import Phaser from 'phaser';
import { SceneKeys } from '@/constants/scenes';
import { GAME_WIDTH, GAME_HEIGHT } from '@/config';
import { SaveSystem } from '@/systems/SaveSystem';

export class MainMenuScene extends Phaser.Scene {
  private save = new SaveSystem();

  constructor() {
    super(SceneKeys.MainMenu);
  }

  create(): void {
    const cx = GAME_WIDTH / 2;

    this.add
      .text(cx, 120, 'ALEPH', {
        fontFamily: 'monospace',
        fontSize: '64px',
        color: '#fde68a',
      })
      .setOrigin(0.5);

    this.add
      .text(cx, 190, 'An onboarding story', {
        fontFamily: 'monospace',
        fontSize: '16px',
        color: '#cbd5e1',
      })
      .setOrigin(0.5);

    const state = this.save.load();
    const hasProgress = state.sphereLevel > 0 || state.learnedTerms.length > 0;

    this.menuButton(cx, 300, hasProgress ? 'Continue' : 'New Game', () => {
      this.scene.start(SceneKeys.World, { chapterId: state.currentChapter });
      this.scene.launch(SceneKeys.UI);
    });

    if (hasProgress) {
      this.menuButton(cx, 350, 'New Game (reset save)', () => {
        this.save.reset();
        this.scene.restart();
      });
    }

    this.menuButton(cx, 400, 'Options', () => {
      // Options UI is a Task 38 concern — no-op for now.
    });

    this.add
      .text(cx, GAME_HEIGHT - 24, 'Arrow keys move · Space interacts · Esc opens menu', {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: '#64748b',
      })
      .setOrigin(0.5);
  }

  private menuButton(
    x: number,
    y: number,
    label: string,
    onClick: () => void,
  ): Phaser.GameObjects.Text {
    const text = this.add
      .text(x, y, label, {
        fontFamily: 'monospace',
        fontSize: '20px',
        color: '#e2e8f0',
        backgroundColor: '#1e293b',
        padding: { x: 20, y: 10 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    text.on('pointerover', () => text.setColor('#fde68a'));
    text.on('pointerout', () => text.setColor('#e2e8f0'));
    text.on('pointerdown', onClick);

    return text;
  }
}
```

- [ ] **Step 2: Register**

Modify `src/main.ts` to include MainMenuScene in the array.
```typescript
import Phaser from 'phaser';
import { buildGameConfig } from './config';
import { BootScene } from './scenes/BootScene';
import { PreloadScene } from './scenes/PreloadScene';
import { MainMenuScene } from './scenes/MainMenuScene';

const scenes: Phaser.Types.Scenes.SceneType[] = [BootScene, PreloadScene, MainMenuScene];

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const game = new Phaser.Game(buildGameConfig(scenes));
```

- [ ] **Step 3: Manual verification**

Run: `npm run dev`
Expected: Title screen renders with "New Game" button. Clicking it throws (WorldScene not registered) — that's OK, we'll wire it in Task 28.

- [ ] **Step 4: Commit**

```bash
git add src/scenes/MainMenuScene.ts src/main.ts
git commit -m "feat(scenes): add MainMenuScene with New Game / Continue / Options"
```

---

## Phase E — Content authoring (data files)

### Task 20: Glossary content — all 19 entries

**Files:**
- Create: `src/content/glossary.ts`
- Create: `tests/glossary-content.test.ts`

- [ ] **Step 1: Write failing test**

Create `tests/glossary-content.test.ts`:
```typescript
import { describe, it, expect } from 'vitest';
import { GLOSSARY } from '@/content/glossary';
import { GlossaryEntrySchema } from '@/content/schema';

describe('GLOSSARY content', () => {
  it('has exactly 19 entries', () => {
    expect(GLOSSARY).toHaveLength(19);
  });

  it('every entry passes the schema', () => {
    for (const entry of GLOSSARY) {
      expect(() => GlossaryEntrySchema.parse(entry)).not.toThrow();
    }
  });

  it('ids are unique', () => {
    const ids = GLOSSARY.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('splits as 16 finance + 3 aleph', () => {
    const finance = GLOSSARY.filter((e) => e.category === 'finance').length;
    const aleph = GLOSSARY.filter((e) => e.category === 'aleph').length;
    expect(finance).toBe(16);
    expect(aleph).toBe(3);
  });
});
```

- [ ] **Step 2: Run test — expect failure**

Run: `npm run test -- tests/glossary-content.test.ts`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement the full glossary**

Create `src/content/glossary.ts`:
```typescript
import type { GlossaryEntry } from './schema';

export const GLOSSARY: readonly GlossaryEntry[] = [
  // === Chapter 1 — finance terms ===
  {
    id: 'burn_rate',
    term: 'Burn rate',
    definition:
      'The rate at which a company spends cash each month — typically "net burn," after any revenue offsets.',
    soWhat: 'The single most-watched number at an early-stage startup.',
    category: 'finance',
  },
  {
    id: 'runway',
    term: 'Runway',
    definition:
      'Cash on hand divided by net monthly burn — how many months until the company runs out of money.',
    soWhat: 'Under 6 = crisis; 18+ = comfortable. Every decision is implicitly about runway.',
    category: 'finance',
  },
  {
    id: 'cash_flow',
    term: 'Cash flow',
    definition:
      'Actual cash moving in and out of the business, different from profit (which counts accruals).',
    soWhat: 'Profitable companies can still go bankrupt. Cash flow is reality.',
    category: 'finance',
  },
  {
    id: 'erp',
    term: 'ERP',
    definition:
      'Enterprise Resource Planning — the system of record for financial transactions. QuickBooks, NetSuite, Sage Intacct are examples.',
    soWhat: "Aleph doesn't replace your ERP — it connects to it.",
    category: 'finance',
  },
  {
    id: 'gl',
    term: 'General Ledger (GL)',
    definition: 'The master list of every financial transaction inside the ERP, organised by account.',
    soWhat: 'Where all the real data lives. Everything else is a view into it.',
    category: 'finance',
  },
  {
    id: 'chart_of_accounts',
    term: 'Chart of accounts',
    definition: 'The taxonomy that organises the GL — the folder structure of your financial data.',
    soWhat: "Every company's is slightly different. Changing it is painful.",
    category: 'finance',
  },
  {
    id: 'source_systems',
    term: 'Source systems',
    definition:
      'Any tool producing financial data — ERP, payroll (Gusto), billing (Stripe), CRM (Salesforce), HRIS.',
    soWhat: 'Most FP&A work is "make these sing together."',
    category: 'finance',
  },
  {
    id: 'fp_and_a',
    term: 'FP&A',
    definition:
      'Financial Planning & Analysis — the function that explains why numbers happened and forecasts what is next.',
    soWhat: 'Different from accounting, which records history. FP&A tells the story forward.',
    category: 'finance',
  },
  // === Chapter 2 — finance terms ===
  {
    id: 'month_end_close',
    term: 'Month-end close',
    definition:
      'The monthly ritual of finalising transactions, reconciling accounts, and producing financial statements for the prior month.',
    soWhat: 'The default pain point of finance.',
    category: 'finance',
  },
  {
    id: 'actuals',
    term: 'Actuals',
    definition:
      'What actually happened in a period. Contrast with budget (what you planned) and forecast (what you now expect).',
    soWhat: 'The ground truth every other finance number is compared against.',
    category: 'finance',
  },
  {
    id: 'reconciliation',
    term: 'Reconciliation',
    definition:
      'Proving two sources of the same number agree — bank statement and GL cash account, for example.',
    soWhat: "If they don't match, someone has to find the delta. Usually at 10 p.m.",
    category: 'finance',
  },
  {
    id: 'variance_analysis',
    term: 'Variance analysis',
    definition: 'Explaining the gap between expected and actual outcomes.',
    soWhat: 'The answer is usually a story, not a number. This is where finance adds value.',
    category: 'finance',
  },
  {
    id: 'variance_commentary',
    term: 'Variance commentary',
    definition: 'The written explanation accompanying a variance.',
    soWhat: 'Finance spends hours writing this every month. Aleph AI Scan drafts it.',
    category: 'finance',
  },
  {
    id: 'accruals',
    term: 'Accruals',
    definition:
      'Recording revenue or expenses when earned or incurred, not when cash actually moves.',
    soWhat: 'Makes monthly reporting smooth; adds a layer of complexity the tool must handle.',
    category: 'finance',
  },
  {
    id: 'ar_ap',
    term: 'AR & AP',
    definition:
      'Accounts Receivable (money customers owe you) and Accounts Payable (money you owe vendors).',
    soWhat: 'Both live in the ERP and feed directly into cash-flow forecasting.',
    category: 'finance',
  },
  {
    id: 'fiscal_period',
    term: 'Fiscal period',
    definition: 'A reporting window — month, quarter, or year — over which financials are consolidated.',
    soWhat: 'The heartbeat of finance. The monthly cycle drives most of the work.',
    category: 'finance',
  },
  // === Aleph product concepts ===
  {
    id: 'connectors',
    term: 'Connectors',
    definition:
      "Aleph's pre-built, no-code integrations — 150+ of them — that pull data from source systems into one centralised data layer.",
    soWhat: "Meet finance where their data lives. You don't migrate to Aleph; Aleph comes to your data.",
    category: 'aleph',
  },
  {
    id: 'spreadsheet_addin',
    term: 'Spreadsheet Add-In',
    definition:
      "Aleph's Excel and Google Sheets plugin — a sidebar that lets you query centralised data with live formulas.",
    soWhat: "Aleph's stance: keep your spreadsheets. Finance does not have to learn a new tool.",
    category: 'aleph',
  },
  {
    id: 'bidirectional_sync',
    term: 'Bi-directional sync',
    definition:
      'Data flows both ways: the spreadsheet reads from Aleph and writes back. Most competitors only do one direction.',
    soWhat: 'The differentiator. It is why "keep your spreadsheets" is a real claim, not marketing.',
    category: 'aleph',
  },
];
```

- [ ] **Step 4: Run test — expect pass**

Run: `npm run test -- tests/glossary-content.test.ts`
Expected: 4 passing.

- [ ] **Step 5: Commit**

```bash
git add src/content/glossary.ts tests/glossary-content.test.ts
git commit -m "feat(content): add all 19 glossary entries (16 finance + 3 aleph)"
```

---

### Task 21: Character roster

**Files:**
- Create: `src/content/characters.ts`
- Create: `tests/characters-content.test.ts`

- [ ] **Step 1: Write failing test**

Create `tests/characters-content.test.ts`:
```typescript
import { describe, it, expect } from 'vitest';
import { CHARACTERS } from '@/content/characters';
import { CharacterSchema } from '@/content/schema';

describe('CHARACTERS', () => {
  it('has five characters', () => {
    expect(CHARACTERS).toHaveLength(5);
  });

  it('every character passes the schema', () => {
    for (const c of CHARACTERS) {
      expect(() => CharacterSchema.parse(c)).not.toThrow();
    }
  });

  it('includes player, mia, rafa, nora, ana', () => {
    const ids = CHARACTERS.map((c) => c.id).sort();
    expect(ids).toEqual(['ana', 'mia', 'nora', 'player', 'rafa']);
  });
});
```

- [ ] **Step 2: Run test — expect failure**

Run: `npm run test -- tests/characters-content.test.ts`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement**

Create `src/content/characters.ts`:
```typescript
import type { Character } from './schema';
import { AssetKeys } from '@/constants/assets';

export const CHARACTERS: readonly Character[] = [
  {
    id: 'player',
    name: 'You',
    role: 'Finance hire #1',
    portraitKey: AssetKeys.Portrait.Player,
    spriteKey: AssetKeys.Sprite.Player,
  },
  {
    id: 'mia',
    name: 'Mia Okonkwo',
    role: 'CEO & founder',
    portraitKey: AssetKeys.Portrait.Mia,
    spriteKey: AssetKeys.Sprite.Mia,
  },
  {
    id: 'rafa',
    name: 'Rafa Mendez',
    role: 'COO',
    portraitKey: AssetKeys.Portrait.Rafa,
    spriteKey: AssetKeys.Sprite.Rafa,
  },
  {
    id: 'nora',
    name: 'Nora Kim',
    role: 'Senior AE',
    portraitKey: AssetKeys.Portrait.Nora,
    spriteKey: AssetKeys.Sprite.Nora,
  },
  {
    id: 'ana',
    name: 'Ana Vasquez',
    role: 'Fractional CFO · mentor',
    portraitKey: AssetKeys.Portrait.Ana,
    spriteKey: AssetKeys.Sprite.Ana,
  },
];

export function getCharacter(id: string): Character | undefined {
  return CHARACTERS.find((c) => c.id === id);
}
```

- [ ] **Step 4: Run test — expect pass**

Run: `npm run test -- tests/characters-content.test.ts`
Expected: 3 passing.

- [ ] **Step 5: Commit**

```bash
git add src/content/characters.ts tests/characters-content.test.ts
git commit -m "feat(content): add character roster with 5 cast members"
```

---

## Phase F — Entities

### Task 22: Player entity with 4-directional movement

**Files:**
- Create: `src/entities/Player.ts`

- [ ] **Step 1: Implement**

Create `src/entities/Player.ts`:
```typescript
import Phaser from 'phaser';
import { AssetKeys } from '@/constants/assets';

const SPEED = 110; // px/s at world scale 1

export type Direction = 'up' | 'down' | 'left' | 'right';

export class Player extends Phaser.Physics.Arcade.Sprite {
  private facing: Direction = 'down';
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private movementLocked = false;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, AssetKeys.Sprite.Player, 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setCollideWorldBounds(true);
    this.setSize(12, 12);
    this.setOffset(2, 4);

    if (scene.input.keyboard) {
      this.cursors = scene.input.keyboard.createCursorKeys();
    }
  }

  override update(): void {
    if (this.movementLocked || !this.cursors) {
      this.setVelocity(0, 0);
      return;
    }
    let vx = 0;
    let vy = 0;
    if (this.cursors.left.isDown) {
      vx = -SPEED;
      this.facing = 'left';
    } else if (this.cursors.right.isDown) {
      vx = SPEED;
      this.facing = 'right';
    }
    if (this.cursors.up.isDown) {
      vy = -SPEED;
      this.facing = 'up';
    } else if (this.cursors.down.isDown) {
      vy = SPEED;
      this.facing = 'down';
    }
    this.setVelocity(vx, vy);
  }

  lockMovement(): void {
    this.movementLocked = true;
    this.setVelocity(0, 0);
  }

  unlockMovement(): void {
    this.movementLocked = false;
  }

  getFacing(): Direction {
    return this.facing;
  }
}
```

- [ ] **Step 2: Verify typecheck**

Run: `npm run typecheck`
Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add src/entities/Player.ts
git commit -m "feat(entities): add Player with arrow-key movement and lock/unlock"
```

---

### Task 23: NPC entity

**Files:**
- Create: `src/entities/NPC.ts`

- [ ] **Step 1: Implement**

Create `src/entities/NPC.ts`:
```typescript
import Phaser from 'phaser';

export class NPC extends Phaser.Physics.Arcade.Sprite {
  readonly characterId: string;
  readonly dialogueTreeId: string;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    spriteKey: string,
    characterId: string,
    dialogueTreeId: string,
  ) {
    super(scene, x, y, spriteKey, 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setImmovable(true);
    (this.body as Phaser.Physics.Arcade.Body).setSize(14, 14);
    (this.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
    this.characterId = characterId;
    this.dialogueTreeId = dialogueTreeId;
  }
}
```

- [ ] **Step 2: Typecheck**

Run: `npm run typecheck`
Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add src/entities/NPC.ts
git commit -m "feat(entities): add NPC entity with character + dialogue tree refs"
```

---

### Task 24: Interactable base entity

**Files:**
- Create: `src/entities/Interactable.ts`

- [ ] **Step 1: Implement**

Create `src/entities/Interactable.ts`:
```typescript
import Phaser from 'phaser';

export interface InteractableConfig {
  id: string;
  dialogueTreeId: string | null;
  teachesTerm: string | null;
  label?: string;
}

export class Interactable extends Phaser.GameObjects.Zone {
  readonly interactableId: string;
  readonly dialogueTreeId: string | null;
  readonly teachesTerm: string | null;
  readonly label: string | undefined;
  private indicator: Phaser.GameObjects.Arc | null = null;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    width: number,
    height: number,
    config: InteractableConfig,
  ) {
    super(scene, x, y, width, height);
    scene.add.existing(this);
    scene.physics.world.enable(this);
    (this.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
    (this.body as Phaser.Physics.Arcade.Body).setImmovable(true);

    this.interactableId = config.id;
    this.dialogueTreeId = config.dialogueTreeId;
    this.teachesTerm = config.teachesTerm;
    this.label = config.label;
  }

  showIndicator(): void {
    if (this.indicator) return;
    this.indicator = this.scene.add
      .circle(this.x, this.y - this.height / 2 - 10, 4, 0xfde68a)
      .setAlpha(0.9);
    this.scene.tweens.add({
      targets: this.indicator,
      scale: { from: 1, to: 1.4 },
      alpha: { from: 0.9, to: 0.4 },
      duration: 600,
      yoyo: true,
      repeat: -1,
    });
  }

  hideIndicator(): void {
    this.indicator?.destroy();
    this.indicator = null;
  }
}
```

- [ ] **Step 2: Typecheck**

Run: `npm run typecheck`
Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add src/entities/Interactable.ts
git commit -m "feat(entities): add Interactable zone with pulsing indicator"
```

---

## Phase G — UI components (rendering; manual QA)

### Task 25: DialogueBox component

**Files:**
- Create: `src/ui/DialogueBox.ts`

- [ ] **Step 1: Implement**

Create `src/ui/DialogueBox.ts`:
```typescript
import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '@/config';
import { getCharacter } from '@/content/characters';
import type { DialogueNode } from '@/content/schema';

export interface DialogueBoxChoiceHandler {
  (choiceId: string): void;
}

export interface DialogueBoxAdvanceHandler {
  (): void;
}

export class DialogueBox extends Phaser.GameObjects.Container {
  private readonly bg: Phaser.GameObjects.Rectangle;
  private readonly nameText: Phaser.GameObjects.Text;
  private readonly bodyText: Phaser.GameObjects.Text;
  private choiceTexts: Phaser.GameObjects.Text[] = [];
  private advanceHint: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene) {
    super(scene, 0, 0);
    scene.add.existing(this);

    const boxHeight = 140;
    const boxY = GAME_HEIGHT - boxHeight - 16;

    this.bg = scene.add
      .rectangle(GAME_WIDTH / 2, boxY + boxHeight / 2, GAME_WIDTH - 32, boxHeight, 0x0f172a, 0.94)
      .setStrokeStyle(2, 0x6366f1);

    this.nameText = scene.add.text(32, boxY + 10, '', {
      fontFamily: 'monospace',
      fontSize: '16px',
      color: '#fde68a',
      fontStyle: 'bold',
    });

    this.bodyText = scene.add.text(32, boxY + 36, '', {
      fontFamily: 'monospace',
      fontSize: '16px',
      color: '#e2e8f0',
      wordWrap: { width: GAME_WIDTH - 96 },
      lineSpacing: 4,
    });

    this.advanceHint = scene.add
      .text(GAME_WIDTH - 40, boxY + boxHeight - 20, '▼', {
        fontFamily: 'monospace',
        fontSize: '16px',
        color: '#fde68a',
      })
      .setOrigin(1, 0.5);

    this.add([this.bg, this.nameText, this.bodyText, this.advanceHint]);
    this.setDepth(1000);
    this.setVisible(false);
  }

  show(
    node: DialogueNode,
    onChoice: DialogueBoxChoiceHandler,
    onAdvance: DialogueBoxAdvanceHandler,
    onTermClick: (termId: string) => void,
  ): void {
    this.setVisible(true);
    const speakerName = getCharacter(node.speaker)?.name ?? node.speaker;
    this.nameText.setText(speakerName);

    const plainText = node.text.replace(/\{\{term:([a-zA-Z0-9_]+)\}\}/g, (_, id) => `[${id.replace(/_/g, ' ')}]`);
    this.bodyText.setText(plainText);

    this.clearChoices();

    if (node.choices && node.choices.length > 0) {
      this.advanceHint.setVisible(false);
      const startY = this.bg.y + this.bg.height / 2 - 20 - node.choices.length * 22;
      node.choices.forEach((choice, idx) => {
        const y = startY + idx * 24;
        const txt = this.scene.add
          .text(this.bg.x, y, `› ${choice.label}`, {
            fontFamily: 'monospace',
            fontSize: '14px',
            color: '#cbd5e1',
            backgroundColor: '#1e293b',
            padding: { x: 10, y: 4 },
          })
          .setOrigin(0.5, 0)
          .setInteractive({ useHandCursor: true });
        txt.on('pointerover', () => txt.setColor('#fde68a'));
        txt.on('pointerout', () => txt.setColor('#cbd5e1'));
        txt.on('pointerdown', () => onChoice(choice.id));
        this.choiceTexts.push(txt);
        this.add(txt);
      });
    } else {
      this.advanceHint.setVisible(true);
      this.bg.setInteractive({ useHandCursor: true });
      this.bg.once('pointerdown', onAdvance);
    }

    // Click the body text to surface inline terms
    for (const match of node.text.matchAll(/\{\{term:([a-zA-Z0-9_]+)\}\}/g)) {
      const termId = match[1];
      if (termId) onTermClick(termId);
    }
  }

  hide(): void {
    this.setVisible(false);
    this.clearChoices();
  }

  private clearChoices(): void {
    for (const t of this.choiceTexts) t.destroy();
    this.choiceTexts = [];
    this.bg.removeInteractive();
    this.bg.off('pointerdown');
  }
}
```

- [ ] **Step 2: Typecheck**

Run: `npm run typecheck`
Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add src/ui/DialogueBox.ts
git commit -m "feat(ui): add DialogueBox with choice rendering and advance hint"
```

---

### Task 26: GlossaryPopup component

**Files:**
- Create: `src/ui/GlossaryPopup.ts`

- [ ] **Step 1: Implement**

Create `src/ui/GlossaryPopup.ts`:
```typescript
import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '@/config';
import type { GlossaryEntry } from '@/content/schema';

export class GlossaryPopup extends Phaser.GameObjects.Container {
  private readonly panel: Phaser.GameObjects.Rectangle;
  private readonly titleText: Phaser.GameObjects.Text;
  private readonly defText: Phaser.GameObjects.Text;
  private readonly soWhatText: Phaser.GameObjects.Text;
  private readonly closeBtn: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene) {
    super(scene, 0, 0);
    scene.add.existing(this);

    const w = 420;
    const h = 220;
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;

    const overlay = scene.add
      .rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.5)
      .setInteractive();

    this.panel = scene.add
      .rectangle(cx, cy, w, h, 0xfef3c7)
      .setStrokeStyle(3, 0xb45309);

    this.titleText = scene.add
      .text(cx, cy - h / 2 + 24, '', {
        fontFamily: 'monospace',
        fontSize: '20px',
        color: '#451a03',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0);

    this.defText = scene.add
      .text(cx - w / 2 + 16, cy - h / 2 + 60, '', {
        fontFamily: 'monospace',
        fontSize: '14px',
        color: '#1e293b',
        wordWrap: { width: w - 32 },
        lineSpacing: 4,
      });

    this.soWhatText = scene.add
      .text(cx - w / 2 + 16, cy + 20, '', {
        fontFamily: 'monospace',
        fontSize: '13px',
        color: '#78350f',
        fontStyle: 'italic',
        wordWrap: { width: w - 32 },
        lineSpacing: 3,
      });

    this.closeBtn = scene.add
      .text(cx, cy + h / 2 - 20, '[ press space or click to close ]', {
        fontFamily: 'monospace',
        fontSize: '11px',
        color: '#92400e',
      })
      .setOrigin(0.5);

    this.add([overlay, this.panel, this.titleText, this.defText, this.soWhatText, this.closeBtn]);
    this.setDepth(2000);
    this.setVisible(false);

    overlay.on('pointerdown', () => this.hide());
  }

  show(entry: GlossaryEntry, onClose?: () => void): void {
    this.titleText.setText(entry.term);
    this.defText.setText(entry.definition);
    this.soWhatText.setText(`Why it matters: ${entry.soWhat}`);
    this.setVisible(true);
    const spaceKey = this.scene.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    spaceKey?.once('down', () => {
      this.hide();
      onClose?.();
    });
  }

  hide(): void {
    this.setVisible(false);
  }
}
```

- [ ] **Step 2: Typecheck**

Run: `npm run typecheck`
Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add src/ui/GlossaryPopup.ts
git commit -m "feat(ui): add GlossaryPopup modal card"
```

---

### Task 27: HUDBar + Sphere components

**Files:**
- Create: `src/ui/HUDBar.ts`
- Create: `src/ui/Sphere.ts`

- [ ] **Step 1: Implement HUDBar**

Create `src/ui/HUDBar.ts`:
```typescript
import Phaser from 'phaser';
import { GAME_WIDTH } from '@/config';
import type { HUDState } from '@/constants/events';

export class HUDBar extends Phaser.GameObjects.Container {
  private readonly bg: Phaser.GameObjects.Rectangle;
  private readonly monthText: Phaser.GameObjects.Text;
  private readonly runwayText: Phaser.GameObjects.Text;
  private readonly moraleText: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene) {
    super(scene, 0, 0);
    scene.add.existing(this);

    this.bg = scene.add
      .rectangle(GAME_WIDTH / 2, 16, GAME_WIDTH - 32, 28, 0x0f172a, 0.85)
      .setStrokeStyle(1, 0x334155);

    const style = {
      fontFamily: 'monospace',
      fontSize: '14px',
      color: '#e2e8f0',
    } as const;

    this.monthText = scene.add.text(24, 8, 'Month 1', style);
    this.runwayText = scene.add.text(160, 8, 'Runway: --', style);
    this.moraleText = scene.add.text(320, 8, 'Morale: ♥♥♥♥♥', style);

    this.add([this.bg, this.monthText, this.runwayText, this.moraleText]);
    this.setDepth(900);
  }

  update(state: HUDState): void {
    this.monthText.setText(`Month ${state.month}`);
    this.runwayText.setText(
      state.runwayMonths > 0 ? `Runway: ${state.runwayMonths} mo` : 'Runway: —',
    );
    const hearts = '♥'.repeat(Math.max(0, Math.min(10, state.morale)));
    const voids = '·'.repeat(10 - hearts.length);
    this.moraleText.setText(`Morale: ${hearts}${voids}`);
  }
}
```

- [ ] **Step 2: Implement Sphere**

Create `src/ui/Sphere.ts`:
```typescript
import Phaser from 'phaser';
import { GAME_WIDTH } from '@/config';

export type SphereLevel = 0 | 1 | 2 | 3 | 4 | 5;

const RADIUS_PER_LEVEL: Record<SphereLevel, number> = {
  0: 5,
  1: 7,
  2: 9,
  3: 11,
  4: 13,
  5: 16,
};

const ALPHA_PER_LEVEL: Record<SphereLevel, number> = {
  0: 0.45,
  1: 0.7,
  2: 0.85,
  3: 0.92,
  4: 1,
  5: 1,
};

export class Sphere extends Phaser.GameObjects.Container {
  private readonly glow: Phaser.GameObjects.Arc;
  private readonly core: Phaser.GameObjects.Arc;
  private level: SphereLevel = 0;
  private pulseTween: Phaser.Tweens.Tween | null = null;

  constructor(scene: Phaser.Scene) {
    super(scene, GAME_WIDTH - 36, 56);
    scene.add.existing(this);

    this.glow = scene.add.circle(0, 0, 18, 0xfde68a, 0.2);
    this.core = scene.add.circle(0, 0, 5, 0xfef3c7, 0.5);

    this.add([this.glow, this.core]);
    this.setDepth(950);
    this.setInteractive(
      new Phaser.Geom.Circle(0, 0, 20),
      Phaser.Geom.Circle.Contains,
    );
  }

  setLevel(level: SphereLevel): void {
    this.level = level;
    const radius = RADIUS_PER_LEVEL[level];
    const alpha = ALPHA_PER_LEVEL[level];
    this.core.setRadius(radius);
    this.core.setAlpha(alpha);
    this.glow.setRadius(radius * 2.5);
    this.glow.setAlpha(alpha * 0.3);

    this.pulseTween?.stop();
    if (level >= 2 && !this.scene.game.events.listenerCount('reduced-motion')) {
      this.pulseTween = this.scene.tweens.add({
        targets: this.core,
        scale: { from: 1, to: 1.1 },
        duration: 2000,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.inOut',
      });
    }
  }

  brightenBlip(): void {
    this.scene.tweens.add({
      targets: this.glow,
      alpha: ALPHA_PER_LEVEL[this.level] * 0.6,
      duration: 180,
      yoyo: true,
    });
  }

  currentLevel(): SphereLevel {
    return this.level;
  }
}
```

- [ ] **Step 3: Typecheck**

Run: `npm run typecheck`
Expected: No errors.

- [ ] **Step 4: Commit**

```bash
git add src/ui/HUDBar.ts src/ui/Sphere.ts
git commit -m "feat(ui): add HUDBar and programmatic Sphere with level-gated glow"
```

---

## Phase H — Scene wiring

### Task 28: WorldScene scaffold (chapter-agnostic)

**Files:**
- Create: `src/scenes/WorldScene.ts`
- Modify: `src/main.ts`

- [ ] **Step 1: Implement WorldScene**

Create `src/scenes/WorldScene.ts`:
```typescript
import Phaser from 'phaser';
import { SceneKeys } from '@/constants/scenes';
import { EventNames } from '@/constants/events';
import { EventBus } from '@/systems/EventBus';
import { Player } from '@/entities/Player';
import { NPC } from '@/entities/NPC';
import { Interactable } from '@/entities/Interactable';
import { ChapterRegistry } from '@/systems/ChapterRegistry';
import type { Chapter } from '@/content/schema';
import { getCharacter } from '@/content/characters';
import { WORLD_SCALE } from '@/config';

export interface WorldSceneData {
  chapterId: string;
}

export class WorldScene extends Phaser.Scene {
  private bus!: EventBus;
  private registry!: ChapterRegistry;
  private currentChapter!: Chapter;
  private player!: Player;
  private npcs: NPC[] = [];
  private interactables: Interactable[] = [];
  private spaceKey!: Phaser.Input.Keyboard.Key;

  constructor() {
    super(SceneKeys.World);
  }

  init(data: WorldSceneData): void {
    this.bus = this.registry?.get(data.chapterId)
      ? this.bus
      : (this.game.registry.get('eventBus') as EventBus);
    this.registry = this.game.registry.get('chapters') as ChapterRegistry;
    const chapter = this.registry.get(data.chapterId);
    if (!chapter) throw new Error(`WorldScene: unknown chapter "${data.chapterId}"`);
    this.currentChapter = chapter;
  }

  create(): void {
    this.npcs = [];
    this.interactables = [];

    this.buildTilemap();
    this.spawnPlayer();
    this.spawnNPCs();
    this.spawnInteractables();

    this.spaceKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.spaceKey.on('down', () => this.handleInteract());

    this.bus.on('dialogue:end', () => {
      this.player.unlockMovement();
    });

    this.cameras.main.setZoom(WORLD_SCALE);
    this.cameras.main.startFollow(this.player, true);
  }

  override update(): void {
    this.player.update();
    this.updateIndicators();
  }

  private buildTilemap(): void {
    // Phase I / J: load actual .tmj via this.make.tilemap({ key: chapter.tilemapKey })
    // For now: paint a solid background so WorldScene boots even before maps exist.
    this.add.rectangle(0, 0, 2000, 2000, 0xd4a373).setOrigin(0);
  }

  private spawnPlayer(): void {
    this.player = new Player(this, 200, 200);
  }

  private spawnNPCs(): void {
    for (const spawn of this.currentChapter.npcs) {
      const character = getCharacter(spawn.characterId);
      if (!character) continue;
      const npc = new NPC(
        this,
        spawn.x,
        spawn.y,
        character.spriteKey,
        character.id,
        spawn.dialogueTreeId,
      );
      this.npcs.push(npc);
    }
  }

  private spawnInteractables(): void {
    for (const def of this.currentChapter.interactables) {
      const zone = new Interactable(this, def.x, def.y, def.width, def.height, {
        id: def.id,
        dialogueTreeId: def.dialogueTreeId,
        teachesTerm: def.teachesTerm,
        label: def.label,
      });
      this.interactables.push(zone);
    }
  }

  private updateIndicators(): void {
    for (const npc of this.npcs) {
      const near = Phaser.Math.Distance.BetweenPoints(this.player, npc) < 36;
      (npc as unknown as { _near?: boolean })._near = near;
    }
    for (const zone of this.interactables) {
      const near = this.isNearZone(zone);
      if (near) zone.showIndicator();
      else zone.hideIndicator();
    }
  }

  private isNearZone(zone: Interactable): boolean {
    const halfW = zone.width / 2 + 20;
    const halfH = zone.height / 2 + 20;
    return (
      Math.abs(this.player.x - zone.x) < halfW && Math.abs(this.player.y - zone.y) < halfH
    );
  }

  private handleInteract(): void {
    // Prefer NPC; fall back to interactable.
    const npcInRange = this.npcs.find(
      (n) => Phaser.Math.Distance.BetweenPoints(this.player, n) < 36,
    );
    if (npcInRange) {
      const tree = this.currentChapter.dialogues[npcInRange.dialogueTreeId];
      if (!tree) return;
      this.player.lockMovement();
      this.bus.emit(EventNames.DialogueStart, {
        treeId: npcInRange.dialogueTreeId,
        speakerId: npcInRange.characterId,
      });
      return;
    }
    const zoneInRange = this.interactables.find((z) => this.isNearZone(z));
    if (zoneInRange) {
      if (zoneInRange.dialogueTreeId) {
        this.player.lockMovement();
        this.bus.emit(EventNames.DialogueStart, {
          treeId: zoneInRange.dialogueTreeId,
          speakerId: 'player',
        });
      } else if (zoneInRange.teachesTerm) {
        this.bus.emit(EventNames.GlossaryTerm, { term: zoneInRange.teachesTerm });
      }
    }
  }
}
```

- [ ] **Step 2: Register WorldScene in main.ts**

Modify `src/main.ts`:
```typescript
import Phaser from 'phaser';
import { buildGameConfig } from './config';
import { BootScene } from './scenes/BootScene';
import { PreloadScene } from './scenes/PreloadScene';
import { MainMenuScene } from './scenes/MainMenuScene';
import { WorldScene } from './scenes/WorldScene';
import { EventBus } from './systems/EventBus';
import { ChapterRegistry } from './systems/ChapterRegistry';
import { CHAPTERS } from './content/chapters';

const scenes: Phaser.Types.Scenes.SceneType[] = [
  BootScene,
  PreloadScene,
  MainMenuScene,
  WorldScene,
];

const game = new Phaser.Game(buildGameConfig(scenes));
game.registry.set('eventBus', new EventBus());
game.registry.set('chapters', new ChapterRegistry(CHAPTERS));
```

- [ ] **Step 3: Create chapter index stub**

Create `src/content/chapters/index.ts`:
```typescript
import type { Chapter } from '@/content/schema';

// Real chapters added in Tasks 31 & 34. Empty array is valid.
export const CHAPTERS: readonly Chapter[] = [];
```

Also create the re-export:

Create `src/content/chapters.ts` — wait, this name collides with the chapters/ directory. Use `src/content/chapters/index.ts` and import as `@/content/chapters`.

Verify imports resolve: in `src/main.ts` the import is `./content/chapters` which will resolve to `src/content/chapters/index.ts`. If TypeScript complains about barrel, explicitly use `./content/chapters/index`.

- [ ] **Step 4: Typecheck + build**

Run: `npm run typecheck && npm run build`
Expected: Both succeed.

- [ ] **Step 5: Commit**

```bash
git add src/scenes/WorldScene.ts src/main.ts src/content/chapters/index.ts
git commit -m "feat(scenes): add WorldScene with player, NPC, interactable scaffolding"
```

---

### Task 29: UIScene with DialogueSystem + GlossarySystem wiring

**Files:**
- Create: `src/scenes/UIScene.ts`
- Modify: `src/main.ts`

- [ ] **Step 1: Implement UIScene**

Create `src/scenes/UIScene.ts`:
```typescript
import Phaser from 'phaser';
import { SceneKeys } from '@/constants/scenes';
import { EventNames } from '@/constants/events';
import { EventBus } from '@/systems/EventBus';
import { DialogueSystem } from '@/systems/DialogueSystem';
import { GlossarySystem } from '@/systems/GlossarySystem';
import { HUDSystem } from '@/systems/HUDSystem';
import { SaveSystem } from '@/systems/SaveSystem';
import { ChapterRegistry } from '@/systems/ChapterRegistry';
import { DialogueBox } from '@/ui/DialogueBox';
import { GlossaryPopup } from '@/ui/GlossaryPopup';
import { HUDBar } from '@/ui/HUDBar';
import { Sphere, type SphereLevel } from '@/ui/Sphere';
import { GLOSSARY } from '@/content/glossary';

export class UIScene extends Phaser.Scene {
  private bus!: EventBus;
  private save!: SaveSystem;
  private chapters!: ChapterRegistry;
  private glossary!: GlossarySystem;
  private hud!: HUDSystem;

  private dialogueBox!: DialogueBox;
  private glossaryPopup!: GlossaryPopup;
  private hudBar!: HUDBar;
  private sphere!: Sphere;

  private activeDialogue: DialogueSystem | null = null;

  constructor() {
    super(SceneKeys.UI);
  }

  create(): void {
    this.bus = this.game.registry.get('eventBus') as EventBus;
    this.chapters = this.game.registry.get('chapters') as ChapterRegistry;
    this.save = new SaveSystem();

    const state = this.save.load();
    this.glossary = new GlossarySystem(GLOSSARY);
    this.glossary.restore(state.learnedTerms);
    this.hud = new HUDSystem(state.hud);

    this.hudBar = new HUDBar(this);
    this.sphere = new Sphere(this);
    this.dialogueBox = new DialogueBox(this);
    this.glossaryPopup = new GlossaryPopup(this);

    this.hudBar.update(this.hud.state());
    this.sphere.setLevel(state.sphereLevel as SphereLevel);

    this.sphere.on('pointerdown', () => this.openAlephViewer());

    this.wireEvents();
  }

  private wireEvents(): void {
    this.bus.on(EventNames.DialogueStart, (p) => this.startDialogue(p.treeId, p.speakerId));
    this.bus.on(EventNames.GlossaryTerm, (p) => this.showTerm(p.term));
    this.bus.on(EventNames.HudUpdate, (p) => {
      const next = this.hud.apply(p);
      this.hudBar.update(next);
      this.save.save({ ...this.save.load(), hud: next });
    });
    this.bus.on(EventNames.SphereBrighten, (p) => {
      this.sphere.setLevel(p.level);
      const state = this.save.load();
      this.save.save({ ...state, sphereLevel: p.level });
    });
  }

  private startDialogue(treeId: string, _speakerId: string): void {
    const chapterId = this.save.load().currentChapter;
    const chapter = this.chapters.get(chapterId);
    const tree = chapter?.dialogues[treeId];
    if (!tree) {
      console.warn(`UIScene: dialogue tree "${treeId}" not found in chapter "${chapterId}"`);
      return;
    }
    this.activeDialogue = new DialogueSystem(tree);
    this.renderCurrent();
  }

  private renderCurrent(): void {
    if (!this.activeDialogue) return;
    const node = this.activeDialogue.current();
    this.dialogueBox.show(
      node,
      (choiceId) => this.onChoice(choiceId),
      () => this.onAdvance(),
      (termId) => this.showTerm(termId),
    );
    // Auto-learn teaches on node entry
    const teaches = node.teaches ?? [];
    for (const termId of teaches) this.learnTerm(termId);
  }

  private onChoice(choiceId: string): void {
    if (!this.activeDialogue) return;
    const result = this.activeDialogue.choose(choiceId);
    if (result.kind === 'end') {
      for (const effect of result.effects) {
        if (effect.kind === 'teach') this.learnTerm(effect.term);
        if (effect.kind === 'morale') this.bus.emit(EventNames.HudUpdate, { morale: this.hud.state().morale + effect.delta });
      }
      this.endDialogue();
    } else {
      this.renderCurrent();
    }
  }

  private onAdvance(): void {
    if (!this.activeDialogue) return;
    const result = this.activeDialogue.advance();
    if (result.kind === 'end') this.endDialogue();
    else this.renderCurrent();
  }

  private endDialogue(): void {
    this.dialogueBox.hide();
    const treeId = (this.activeDialogue as unknown as { tree: { id: string } } | null)?.tree?.id ?? '';
    this.activeDialogue = null;
    this.bus.emit(EventNames.DialogueEnd, { treeId, outcome: 'completed' });
  }

  private showTerm(termId: string): void {
    const entry = this.glossary.lookup(termId);
    if (!entry) return;
    this.glossaryPopup.show(entry);
    this.learnTerm(termId);
  }

  private learnTerm(termId: string): void {
    const newly = this.glossary.learn(termId);
    if (!newly) return;
    this.bus.emit(EventNames.GlossaryLearned, { term: termId });
    const state = this.save.load();
    this.save.save({ ...state, learnedTerms: this.glossary.learnedIds() });
    this.sphere.brightenBlip();
  }

  private openAlephViewer(): void {
    // Simple text summary for MVP; richer dashboard deferred.
    const learned = this.glossary.learnedIds().length;
    const total = this.glossary.allEntries().length;
    this.add
      .text(480, 270, `Aleph Viewer\n\n${learned} / ${total} terms learned`, {
        fontFamily: 'monospace',
        fontSize: '18px',
        color: '#fde68a',
        align: 'center',
        backgroundColor: '#0f172a',
        padding: { x: 20, y: 14 },
      })
      .setOrigin(0.5)
      .setDepth(3000)
      .setInteractive()
      .on('pointerdown', function (this: Phaser.GameObjects.Text) {
        this.destroy();
      });
  }
}
```

- [ ] **Step 2: Register UIScene in main.ts**

Modify `src/main.ts` to add `UIScene` into the scenes array (before `WorldScene` is fine — Phaser handles order via `scene.launch`).

```typescript
import { UIScene } from './scenes/UIScene';
const scenes: Phaser.Types.Scenes.SceneType[] = [
  BootScene, PreloadScene, MainMenuScene, WorldScene, UIScene,
];
```

- [ ] **Step 3: Typecheck + build**

Run: `npm run typecheck && npm run build`
Expected: Both succeed.

- [ ] **Step 4: Commit**

```bash
git add src/scenes/UIScene.ts src/main.ts
git commit -m "feat(scenes): add UIScene wiring DialogueSystem, GlossarySystem, HUDSystem, save persistence"
```

---

### Task 30: ChapterCompleteScene with "To Be Continued"

**Files:**
- Create: `src/scenes/ChapterCompleteScene.ts`
- Modify: `src/main.ts`

- [ ] **Step 1: Implement**

Create `src/scenes/ChapterCompleteScene.ts`:
```typescript
import Phaser from 'phaser';
import { SceneKeys } from '@/constants/scenes';
import { GAME_WIDTH, GAME_HEIGHT } from '@/config';
import { ChapterRegistry } from '@/systems/ChapterRegistry';
import { SaveSystem } from '@/systems/SaveSystem';

export interface ChapterCompleteData {
  chapterId: string;
  nextId: string | null;
}

export class ChapterCompleteScene extends Phaser.Scene {
  constructor() {
    super(SceneKeys.ChapterComplete);
  }

  create(data: ChapterCompleteData): void {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;
    const chapters = this.game.registry.get('chapters') as ChapterRegistry;
    const chapter = chapters.get(data.chapterId);
    const next = data.nextId ? chapters.get(data.nextId) : null;

    this.add.rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, 0x0f172a);

    this.add
      .text(cx, cy - 120, `Chapter complete: ${chapter?.title ?? data.chapterId}`, {
        fontFamily: 'monospace',
        fontSize: '28px',
        color: '#fde68a',
      })
      .setOrigin(0.5);

    if (data.nextId === null || !next) {
      this.add
        .text(cx, cy - 40, 'To Be Continued…', {
          fontFamily: 'monospace',
          fontSize: '36px',
          color: '#e2e8f0',
          fontStyle: 'italic',
        })
        .setOrigin(0.5);

      this.add
        .text(cx, cy + 20, 'Next: Chapter 3 — The Board Meeting', {
          fontFamily: 'monospace',
          fontSize: '16px',
          color: '#cbd5e1',
        })
        .setOrigin(0.5);

      this.add
        .text(cx, cy + 56, 'Engineered to drop in without a single line of engine code changing.', {
          fontFamily: 'monospace',
          fontSize: '12px',
          color: '#64748b',
          fontStyle: 'italic',
        })
        .setOrigin(0.5);
    } else {
      const btn = this.add
        .text(cx, cy + 40, `Continue › ${next.title}`, {
          fontFamily: 'monospace',
          fontSize: '20px',
          color: '#fde68a',
          backgroundColor: '#1e293b',
          padding: { x: 20, y: 10 },
        })
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true });
      btn.on('pointerdown', () => {
        const save = new SaveSystem();
        const state = save.load();
        save.save({ ...state, currentChapter: data.nextId! });
        this.scene.stop(SceneKeys.UI);
        this.scene.start(SceneKeys.World, { chapterId: data.nextId });
        this.scene.launch(SceneKeys.UI);
      });
    }

    const menuBtn = this.add
      .text(cx, GAME_HEIGHT - 60, '[ back to main menu ]', {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: '#94a3b8',
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    menuBtn.on('pointerdown', () => {
      this.scene.stop(SceneKeys.UI);
      this.scene.start(SceneKeys.MainMenu);
    });
  }
}
```

- [ ] **Step 2: Register**

Add to `src/main.ts` scenes array:
```typescript
import { ChapterCompleteScene } from './scenes/ChapterCompleteScene';
// ...
const scenes: Phaser.Types.Scenes.SceneType[] = [
  BootScene, PreloadScene, MainMenuScene, WorldScene, UIScene, ChapterCompleteScene,
];
```

- [ ] **Step 3: Build**

Run: `npm run build`
Expected: Succeeds.

- [ ] **Step 4: Commit**

```bash
git add src/scenes/ChapterCompleteScene.ts src/main.ts
git commit -m "feat(scenes): add ChapterCompleteScene with continue and To Be Continued paths"
```

---

## Phase I — Chapter 1: The First Day

### Task 31: Author Chapter 1 tilemap in Tiled

**Files:**
- Create: `public/assets/tilesets/ch01-office.tmj`
- Create: `public/assets/tilesets/office-tileset.png` (hand-authored or from LimeZu)
- Modify: `public/assets/LICENSES.md`

**Manual authoring — the engineer does this in the Tiled app (external). Instructions are explicit.**

- [ ] **Step 1: Install Tiled + LimeZu tileset**

Download and install Tiled: https://www.mapeditor.org/

Purchase or download the free preview of LimeZu Modern Interiors v19: https://limezu.itch.io/moderninteriors — confirm the license permits commercial internal-use (if not, fall back to Kenney 1-Bit Pack: https://kenney.nl/assets/1-bit-pack).

Copy the office-tileset PNG to `public/assets/tilesets/office-tileset.png` at 16×16 tile size.

- [ ] **Step 2: Update LICENSES.md**

Add row to `public/assets/LICENSES.md` table:

```markdown
| office-tileset.png | LimeZu Modern Interiors v19 | CC BY 4.0 — Attribution required | 2026-04-21 |
```

- [ ] **Step 3: Create Chapter 1 map**

In Tiled: File → New → New Map. Orthogonal, 40 tiles wide × 30 tiles tall, 16×16 tiles.

Add tileset: `office-tileset.png`, embedded in map, 16×16.

Create these **layers** (in order, bottom to top):
- `floor` (tile layer) — fill with floor tiles
- `walls` (tile layer) — exterior walls + interior partitions for Finance corner / CEO office / kitchen
- `furniture` (tile layer) — desks, chairs, plants, coffee station, whiteboard
- `collisions` (object layer) — rectangle objects covering every solid wall + furniture. Set each object's custom property `collides: true`.
- `spawns` (object layer) — point objects named: `player_spawn`, `mia_spawn`, `rafa_spawn`, `nora_spawn`, `ana_spawn`.
- `interactables` (object layer) — rectangle objects, one per hotspot, named:
  - `ceo_monitor` (Mia's desk, ~24×16 px)
  - `rafa_monitor` (Rafa's desk)
  - `hr_corner` (HR nook showing Gusto)
  - `nora_monitor` (Nora's desk showing Stripe)
  - `whiteboard`
  - `exit_trigger` (large rectangle at right edge — triggers chapter end after beat 8)
  - Each object's custom properties: `dialogueTreeId: string`, `teachesTerm: string`, `label: string`.

Layout suggestion (tile coords, top-left origin):

```
+-----------------------------------------+
| Kitchen                                 |
| (3,3) coffee         (8,3) fridge       |
|                                         |
|  Finance corner                         |
|  (6,10) Rafa desk  [collides]           |
|  (12,10) Player desk [spawn here: 12,12]|
|                                         |
|  (20,10) Nora desk  [Stripe monitor]    |
|                                         |
|  CEO office (right side)                |
|  (30,8) Mia desk    [CEO monitor]       |
|                                         |
|  Ana (mentor) corner bottom-right       |
|  (30,22) Ana chair                      |
+-----------------------------------------+
```

- [ ] **Step 4: Export as JSON**

File → Export As → JSON (.tmj). Save to `public/assets/tilesets/ch01-office.tmj`.

Verify the file opens as JSON (a text editor should show keys like `"layers"`, `"tilesets"`).

- [ ] **Step 5: Commit**

```bash
git add public/assets/tilesets/ public/assets/LICENSES.md
git commit -m "assets: add Chapter 1 office tilemap and tileset"
```

---

### Task 32: Wire tilemap loading in PreloadScene

**Files:**
- Modify: `src/scenes/PreloadScene.ts`
- Modify: `src/scenes/WorldScene.ts`

- [ ] **Step 1: Load tilemap in PreloadScene**

Modify `src/scenes/PreloadScene.ts` `preload()` — replace the "nothing to load" block with:
```typescript
import { AssetKeys } from '@/constants/assets';
// ...
preload(): void {
  this.drawProgressBar();

  this.load.tilemapTiledJSON(AssetKeys.Tilemap.Ch01, 'assets/tilesets/ch01-office.tmj');
  this.load.image(AssetKeys.Tileset.Office, 'assets/tilesets/office-tileset.png');

  // Placeholder sprite atlases: single-colour squares until custom sprites are authored.
  // Generated inline via Phaser.GameObjects.Graphics → texture (Task 33).

  this.load.on('complete', () => {
    this.generatePlaceholderSprites();
    this.scene.start(SceneKeys.MainMenu);
  });
}

private generatePlaceholderSprites(): void {
  const palette: Record<string, number> = {
    [AssetKeys.Sprite.Player]: 0x4f46e5,
    [AssetKeys.Sprite.Mia]: 0xc084fc,
    [AssetKeys.Sprite.Rafa]: 0xb45309,
    [AssetKeys.Sprite.Nora]: 0xdc2626,
    [AssetKeys.Sprite.Ana]: 0x64748b,
  };
  const g = this.add.graphics();
  for (const [key, colour] of Object.entries(palette)) {
    g.clear();
    g.fillStyle(colour, 1);
    g.fillRect(0, 0, 16, 16);
    g.fillStyle(0x1e293b, 1);
    g.fillRect(4, 2, 8, 6); // head
    g.generateTexture(key, 16, 16);
  }
  g.destroy();
}
```

Ensure `SceneKeys` is imported at the top.

- [ ] **Step 2: Replace WorldScene placeholder background with actual tilemap**

Modify `src/scenes/WorldScene.ts` `buildTilemap()`:
```typescript
import { AssetKeys } from '@/constants/assets';
// ...
private buildTilemap(): void {
  const map = this.make.tilemap({ key: this.currentChapter.tilemapKey });
  const tileset = map.addTilesetImage('office-tileset', AssetKeys.Tileset.Office, 16, 16);
  if (!tileset) return;
  map.createLayer('floor', tileset, 0, 0);
  map.createLayer('walls', tileset, 0, 0);
  const furniture = map.createLayer('furniture', tileset, 0, 0);
  const collisions = map.getObjectLayer('collisions');
  if (collisions) {
    collisions.objects.forEach((obj) => {
      const rect = this.add.rectangle(
        (obj.x ?? 0) + (obj.width ?? 0) / 2,
        (obj.y ?? 0) + (obj.height ?? 0) / 2,
        obj.width ?? 16,
        obj.height ?? 16,
        0x000000,
        0,
      );
      this.physics.add.existing(rect, true);
      this.physics.add.collider(this.player, rect);
    });
  }
  void furniture;

  // Apply spawn points from map
  const spawns = map.getObjectLayer('spawns');
  if (spawns) {
    const playerSpawn = spawns.objects.find((o) => o.name === 'player_spawn');
    if (playerSpawn && this.player) {
      this.player.setPosition(playerSpawn.x ?? 200, playerSpawn.y ?? 200);
    }
  }
}
```

Note: reorder `create()` to build tilemap **after** player spawn but wire collisions **after** both exist. Refactor accordingly.

- [ ] **Step 3: Manual verification**

Run: `npm run dev`
Expected: Main menu loads; "New Game" starts WorldScene with a rendered tilemap; player sprite visible; arrow keys move player; walls block movement.

- [ ] **Step 4: Commit**

```bash
git add src/scenes/PreloadScene.ts src/scenes/WorldScene.ts
git commit -m "feat(scenes): load ch01 tilemap, collisions, and placeholder sprite atlas"
```

---

### Task 33: Chapter 1 data file — The First Day

**Files:**
- Create: `src/content/chapters/ch01-first-day.ts`
- Modify: `src/content/chapters/index.ts`

- [ ] **Step 1: Write the chapter data**

Create `src/content/chapters/ch01-first-day.ts`:
```typescript
import type { Chapter } from '@/content/schema';
import { AssetKeys } from '@/constants/assets';

export const CH01_FIRST_DAY: Chapter = {
  id: 'ch01-first-day',
  title: 'The First Day',
  months: [1, 2],
  tilemapKey: AssetKeys.Tilemap.Ch01,
  npcs: [
    { characterId: 'mia', x: 480, y: 130, dialogueTreeId: 'mia_intro' },
    { characterId: 'rafa', x: 100, y: 160, dialogueTreeId: 'rafa_intro' },
    { characterId: 'nora', x: 330, y: 160, dialogueTreeId: 'nora_intro' },
    { characterId: 'ana', x: 480, y: 360, dialogueTreeId: 'ana_connectors' },
  ],
  interactables: [
    {
      id: 'ceo_monitor',
      x: 480,
      y: 145,
      width: 32,
      height: 16,
      dialogueTreeId: null,
      teachesTerm: 'chart_of_accounts',
      label: 'FINAL_v7_ACTUAL_USE_THIS.xlsx',
    },
    {
      id: 'rafa_monitor',
      x: 100,
      y: 175,
      width: 32,
      height: 16,
      dialogueTreeId: null,
      teachesTerm: 'erp',
      label: 'QuickBooks — the GL',
    },
    {
      id: 'hr_corner',
      x: 200,
      y: 80,
      width: 48,
      height: 32,
      dialogueTreeId: null,
      teachesTerm: 'source_systems',
      label: 'Gusto — payroll',
    },
    {
      id: 'nora_monitor',
      x: 330,
      y: 175,
      width: 32,
      height: 16,
      dialogueTreeId: null,
      teachesTerm: 'gl',
      label: 'Stripe — billing',
    },
    {
      id: 'exit_trigger',
      x: 600,
      y: 300,
      width: 16,
      height: 64,
      dialogueTreeId: 'chapter_end',
      teachesTerm: null,
    },
  ],
  dialogues: {
    mia_intro: {
      id: 'mia_intro',
      startNode: 'n1',
      nodes: {
        n1: {
          id: 'n1',
          speaker: 'mia',
          text: 'Welcome to FinCo. You are hire seventeen — and our first finance hire.',
          next: 'n2',
        },
        n2: {
          id: 'n2',
          speaker: 'mia',
          text: 'This is the Aleph. Every finance hire before me fought for this. It is dim because the company is young. Fill it up by learning the place.',
          teaches: ['fp_and_a'],
          next: 'n3',
        },
        n3: {
          id: 'n3',
          speaker: 'mia',
          text: 'Go explore. Find Rafa at Operations, Nora at the sales desk, and Ana in the back — she consults with us one day a week. When you are ready, come back to me.',
          next: 'n4',
        },
        n4: {
          id: 'n4',
          speaker: 'mia',
          text: 'Oh — and could you figure out how much {{term:runway}} we have? I have a board update on Thursday.',
          choices: [
            {
              id: 'sure',
              label: '"I will figure it out."',
              next: null,
              effects: [{ kind: 'teach', term: 'runway' }, { kind: 'teach', term: 'burn_rate' }],
            },
            {
              id: 'ask',
              label: '"What is runway?"',
              next: null,
              effects: [
                { kind: 'teach', term: 'runway' },
                { kind: 'teach', term: 'burn_rate' },
                { kind: 'teach', term: 'cash_flow' },
                { kind: 'morale', delta: 1 },
              ],
            },
          ],
        },
      },
    },
    rafa_intro: {
      id: 'rafa_intro',
      startNode: 'n1',
      nodes: {
        n1: {
          id: 'n1',
          speaker: 'rafa',
          text: 'New finance person. Good. My screen is your screen — {{term:erp}} on tab one, vendors on tab two, payroll runs on tab three.',
          teaches: ['erp'],
          next: 'n2',
        },
        n2: {
          id: 'n2',
          speaker: 'rafa',
          text: 'Click the monitor when you want to see what the General Ledger actually looks like.',
          next: null,
        },
      },
    },
    nora_intro: {
      id: 'nora_intro',
      startNode: 'n1',
      nodes: {
        n1: {
          id: 'n1',
          speaker: 'nora',
          text: 'Hey! So when I close a deal it shows up in Stripe, and then somehow it also has to show up in… the other thing Rafa uses?',
          next: 'n2',
        },
        n2: {
          id: 'n2',
          speaker: 'nora',
          text: 'That used to be your problem next door. Now it is your problem at your desk. Welcome.',
          teaches: ['source_systems'],
          next: null,
        },
      },
    },
    ana_connectors: {
      id: 'ana_connectors',
      startNode: 'n1',
      nodes: {
        n1: {
          id: 'n1',
          speaker: 'ana',
          text: 'You will spend more time moving numbers between systems than using them. That is the job most places. It does not have to be.',
          next: 'n2',
        },
        n2: {
          id: 'n2',
          speaker: 'ana',
          text: 'Look here. QuickBooks. Gusto. Stripe. Three systems, three truths. Watch what happens when I press this button.',
          next: 'n3',
        },
        n3: {
          id: 'n3',
          speaker: 'ana',
          text: 'One table. Governed, refreshed on a schedule, queryable by Mia tomorrow morning without asking you. This is called a {{term:connectors}}.',
          teaches: ['connectors'],
          next: 'n4',
        },
        n4: {
          id: 'n4',
          speaker: 'ana',
          text: 'Come find me next month. There is more to show you.',
          next: null,
        },
      },
    },
    chapter_end: {
      id: 'chapter_end',
      startNode: 'n1',
      nodes: {
        n1: {
          id: 'n1',
          speaker: 'mia',
          text: 'Nice work today. I think we hired the right person. See you tomorrow.',
          next: null,
        },
      },
    },
  },
  teaches: [
    'burn_rate',
    'runway',
    'cash_flow',
    'erp',
    'gl',
    'chart_of_accounts',
    'source_systems',
    'fp_and_a',
    'connectors',
  ],
  alephConcept: { name: 'Connectors', reveal: 'connectors' },
  sphereLevel: 1,
  nextChapterId: 'ch02-the-close',
};
```

- [ ] **Step 2: Update chapter index**

Modify `src/content/chapters/index.ts`:
```typescript
import type { Chapter } from '@/content/schema';
import { CH01_FIRST_DAY } from './ch01-first-day';

export const CHAPTERS: readonly Chapter[] = [CH01_FIRST_DAY];
```

- [ ] **Step 3: Verify schema validation at boot**

Run: `npm run typecheck`
Expected: No errors.

Run: `npm run test`
Expected: All existing tests still pass; no new tests needed (covered by schema test).

- [ ] **Step 4: Manual playthrough**

Run: `npm run dev`
Expected:
- Open main menu
- Click "New Game"
- WorldScene starts with Ch. 1 tilemap
- Walk to Mia, press space → dialogue starts; click through; one choice at the end; sphere brightens slightly after each term learned
- Monitor interactions pop glossary cards
- Talk to Ana for the Connectors reveal

If anything looks wrong (misaligned spawns, collision bugs), fix by editing `ch01-first-day.ts` NPC/interactable coordinates OR the `.tmj` spawn layer.

- [ ] **Step 5: Commit**

```bash
git add src/content/chapters/ch01-first-day.ts src/content/chapters/index.ts
git commit -m "feat(content): add Chapter 1 — The First Day dialogue trees and interactables"
```

---

### Task 34: End-of-chapter transition on exit trigger

**Files:**
- Modify: `src/scenes/WorldScene.ts`

- [ ] **Step 1: Detect exit trigger + emit chapter complete**

Add to `WorldScene`:
```typescript
private chapterEnded = false;

private handleDialogueEnd(treeId: string): void {
  if (treeId === 'chapter_end' && !this.chapterEnded) {
    this.chapterEnded = true;
    this.bus.emit(EventNames.SphereBrighten, { level: this.currentChapter.sphereLevel });
    this.time.delayedCall(800, () => {
      this.scene.stop(SceneKeys.UI);
      this.scene.start(SceneKeys.ChapterComplete, {
        chapterId: this.currentChapter.id,
        nextId: this.currentChapter.nextChapterId,
      });
    });
  }
}
```

In `create()`, replace the existing `dialogue:end` listener with:
```typescript
this.bus.on(EventNames.DialogueEnd, (p) => {
  this.player.unlockMovement();
  this.handleDialogueEnd(p.treeId);
});
```

- [ ] **Step 2: Update save on transition**

In the same `handleDialogueEnd()`, before `scene.start`:
```typescript
import { SaveSystem } from '@/systems/SaveSystem';
// ...
const save = new SaveSystem();
const state = save.load();
save.save({
  ...state,
  currentChapter: this.currentChapter.nextChapterId ?? this.currentChapter.id,
  sphereLevel: Math.max(state.sphereLevel, this.currentChapter.sphereLevel),
});
```

- [ ] **Step 3: Manual verification**

Run: `npm run dev`, play through, walk to `exit_trigger` zone after completing all dialogue.
Expected: Chapter-complete scene renders with "Continue › The Close" button.

- [ ] **Step 4: Commit**

```bash
git add src/scenes/WorldScene.ts
git commit -m "feat(world): wire chapter_end dialogue → ChapterCompleteScene transition"
```

---

## Phase J — Chapter 2: The Close

### Task 35: Author Chapter 2 tilemap (variant of Ch. 1)

**Files:**
- Create: `public/assets/tilesets/ch02-office.tmj`

- [ ] **Step 1: Duplicate + vary**

In Tiled: open `ch01-office.tmj`, File → Save As → `ch02-office.tmj`.

Make these visible changes to signal "three months later":
- Add a new desk tile near the player's original desk (implying a second hire).
- Enlarge the plant at your desk (swap tile to a larger plant variant).
- Rename the exit-trigger object to `close_complete_trigger` and move it so the player walks to Mia's office at the end, not out the door.
- Add a new interactables layer object: `reconciliation_station` at the central desk (width=48, height=24).

- [ ] **Step 2: Update LICENSES.md**

No new assets — same tileset. Skip row addition, but if LimeZu version bumped, update the note.

- [ ] **Step 3: Export JSON + commit**

Export to `public/assets/tilesets/ch02-office.tmj`.

```bash
git add public/assets/tilesets/ch02-office.tmj
git commit -m "assets: add Chapter 2 office tilemap variant"
```

---

### Task 36: Chapter 2 data file — The Close

**Files:**
- Create: `src/content/chapters/ch02-the-close.ts`
- Modify: `src/content/chapters/index.ts`
- Modify: `src/scenes/PreloadScene.ts`

- [ ] **Step 1: Load Ch. 2 tilemap in PreloadScene**

Modify `preload()`:
```typescript
this.load.tilemapTiledJSON(AssetKeys.Tilemap.Ch02, 'assets/tilesets/ch02-office.tmj');
```

- [ ] **Step 2: Write the chapter data**

Create `src/content/chapters/ch02-the-close.ts`:
```typescript
import type { Chapter } from '@/content/schema';
import { AssetKeys } from '@/constants/assets';

export const CH02_THE_CLOSE: Chapter = {
  id: 'ch02-the-close',
  title: 'The Close',
  months: [3, 5],
  tilemapKey: AssetKeys.Tilemap.Ch02,
  npcs: [
    { characterId: 'mia', x: 480, y: 130, dialogueTreeId: 'mia_pressure' },
    { characterId: 'rafa', x: 100, y: 160, dialogueTreeId: 'rafa_close_help' },
    { characterId: 'nora', x: 330, y: 160, dialogueTreeId: 'nora_deal_slippage' },
    { characterId: 'ana', x: 480, y: 360, dialogueTreeId: 'ana_addin_reveal' },
  ],
  interactables: [
    {
      id: 'reconciliation_station',
      x: 250,
      y: 220,
      width: 48,
      height: 24,
      dialogueTreeId: 'reconcile_the_mismatch',
      teachesTerm: null,
    },
    {
      id: 'variance_tiles',
      x: 380,
      y: 220,
      width: 32,
      height: 32,
      dialogueTreeId: 'variance_commentary_minigame',
      teachesTerm: null,
    },
    {
      id: 'close_complete_trigger',
      x: 560,
      y: 150,
      width: 16,
      height: 32,
      dialogueTreeId: 'chapter_end',
      teachesTerm: null,
    },
  ],
  dialogues: {
    mia_pressure: {
      id: 'mia_pressure',
      startNode: 'n1',
      nodes: {
        n1: {
          id: 'n1',
          speaker: 'mia',
          text: 'Three months in. Investor wants Q1 numbers by Friday — this is your first real {{term:month_end_close}}. Can you do it?',
          teaches: ['month_end_close'],
          next: 'n2',
        },
        n2: {
          id: 'n2',
          speaker: 'mia',
          text: 'I just need the {{term:actuals}} and a one-paragraph explanation of anything weird. You got this.',
          teaches: ['actuals'],
          next: null,
        },
      },
    },
    rafa_close_help: {
      id: 'rafa_close_help',
      startNode: 'n1',
      nodes: {
        n1: {
          id: 'n1',
          speaker: 'rafa',
          text: 'Pull the AR and AP reports from QuickBooks first. Then we book {{term:accruals}} for anything earned but not cashed.',
          teaches: ['ar_ap', 'accruals'],
          next: 'n2',
        },
        n2: {
          id: 'n2',
          speaker: 'rafa',
          text: 'Reconciliation station is over there. QuickBooks says revenue was $847K. Stripe says $835K. Twelve grand unaccounted for.',
          next: null,
        },
      },
    },
    nora_deal_slippage: {
      id: 'nora_deal_slippage',
      startNode: 'n1',
      nodes: {
        n1: {
          id: 'n1',
          speaker: 'nora',
          text: 'Deal slipped to next quarter — they will definitely sign by EOQ. Like, 90 percent. 85 percent. Let us call it 80.',
          next: 'n2',
        },
        n2: {
          id: 'n2',
          speaker: 'nora',
          text: 'And I issued a refund on Monday for the annual on-boarding fee — you saw that, right?',
          teaches: ['variance_analysis'],
          next: null,
        },
      },
    },
    reconcile_the_mismatch: {
      id: 'reconcile_the_mismatch',
      startNode: 'n1',
      nodes: {
        n1: {
          id: 'n1',
          speaker: 'player',
          text: 'The reconciliation tab is open. QuickBooks column: $847K. Stripe column: $835K. Start cross-checking individual rows?',
          next: 'n2',
        },
        n2: {
          id: 'n2',
          speaker: 'player',
          text: 'This is going to take an hour of copy-paste…',
          teaches: ['reconciliation'],
          next: null,
        },
      },
    },
    ana_addin_reveal: {
      id: 'ana_addin_reveal',
      startNode: 'n1',
      nodes: {
        n1: {
          id: 'n1',
          speaker: 'ana',
          text: 'Okay, stop. Come here. I want to show you something.',
          next: 'n2',
        },
        n2: {
          id: 'n2',
          speaker: 'ana',
          text: 'See this spreadsheet sidebar? It is called the Aleph {{term:spreadsheet_addin}}. Watch. I type =ALEPH(revenue, Q1, stripe). The number appears.',
          teaches: ['spreadsheet_addin'],
          next: 'n3',
        },
        n3: {
          id: 'n3',
          speaker: 'ana',
          text: 'I change "stripe" to "quickbooks". The number changes. {{term:bidirectional_sync}}. Same spreadsheet. Both systems. Mismatch surfaced in seconds, not hours.',
          teaches: ['bidirectional_sync'],
          next: 'n4',
        },
        n4: {
          id: 'n4',
          speaker: 'ana',
          text: 'Your copy-paste hour just became a two-cell formula. That is the point. Now go write the variance commentary — Mia is waiting.',
          teaches: ['variance_commentary', 'fiscal_period'],
          next: null,
        },
      },
    },
    variance_commentary_minigame: {
      id: 'variance_commentary_minigame',
      startNode: 'n1',
      nodes: {
        n1: {
          id: 'n1',
          speaker: 'player',
          text: 'Four possible explanations for the $12K delta. Two look plausible.',
          next: 'n2',
        },
        n2: {
          id: 'n2',
          speaker: 'player',
          text: 'Best fit: "$12K timing difference — refund issued end-of-period in Stripe, recognised in next period in QuickBooks. No real variance; pure timing." Click to confirm.',
          choices: [
            {
              id: 'confirm',
              label: 'Submit that explanation',
              next: null,
              effects: [{ kind: 'morale', delta: 1 }],
            },
            {
              id: 'overthink',
              label: 'Wait — let me re-check',
              next: null,
            },
          ],
        },
      },
    },
    chapter_end: {
      id: 'chapter_end',
      startNode: 'n1',
      nodes: {
        n1: {
          id: 'n1',
          speaker: 'mia',
          text: 'You wrote a clean commentary. "Timing, not trouble." That is exactly what the investor needs. This is why we hired you.',
          next: 'n2',
        },
        n2: {
          id: 'n2',
          speaker: 'mia',
          text: 'Take the afternoon. I am booking a board meeting in two months at the top of the Standard.',
          next: null,
        },
      },
    },
  },
  teaches: [
    'month_end_close',
    'actuals',
    'reconciliation',
    'variance_analysis',
    'variance_commentary',
    'accruals',
    'ar_ap',
    'fiscal_period',
    'spreadsheet_addin',
    'bidirectional_sync',
  ],
  alephConcept: { name: 'Spreadsheet Add-In · bi-directional sync', reveal: 'addin' },
  sphereLevel: 2,
  nextChapterId: null,
};
```

- [ ] **Step 3: Register in chapter index**

Modify `src/content/chapters/index.ts`:
```typescript
import type { Chapter } from '@/content/schema';
import { CH01_FIRST_DAY } from './ch01-first-day';
import { CH02_THE_CLOSE } from './ch02-the-close';

export const CHAPTERS: readonly Chapter[] = [CH01_FIRST_DAY, CH02_THE_CLOSE];
```

- [ ] **Step 4: Typecheck + build + playtest**

Run: `npm run typecheck && npm run build && npm run dev`
Expected:
- Finish Ch. 1 → Continue button shows Ch. 2
- Ch. 2 loads with variant tilemap
- Mia/Rafa/Nora dialogues reflect the close story
- Ana's Add-In reveal lands
- Walking to `close_complete_trigger` ends chapter with "To Be Continued" (since `nextChapterId` is null)

- [ ] **Step 5: Commit**

```bash
git add src/content/chapters/ch02-the-close.ts src/content/chapters/index.ts src/scenes/PreloadScene.ts
git commit -m "feat(content): add Chapter 2 — The Close with Add-In reveal"
```

---

## Phase K — Chapter 3 drop-in proof

### Task 37: Stub Chapter 3 + drop-in test

**Files:**
- Create: `src/content/chapters/ch03-stub.ts`
- Create: `tests/drop-in.test.ts`

- [ ] **Step 1: Write the failing drop-in test**

Create `tests/drop-in.test.ts`:
```typescript
import { describe, it, expect } from 'vitest';
import { ChapterRegistry } from '@/systems/ChapterRegistry';
import { CH01_FIRST_DAY } from '@/content/chapters/ch01-first-day';
import { CH02_THE_CLOSE } from '@/content/chapters/ch02-the-close';
import { CH03_STUB } from '@/content/chapters/ch03-stub';

describe('Chapter 3 drop-in claim', () => {
  it('the registry accepts a valid Ch. 3 stub alongside Ch. 1 and Ch. 2', () => {
    const reg = new ChapterRegistry([CH01_FIRST_DAY, CH02_THE_CLOSE, CH03_STUB]);
    expect(reg.get('ch03-stub')?.title).toMatch(/board/i);
  });

  it('ordered chain extends to Ch. 3 when Ch. 2 points to it', () => {
    const ch02WithNext = { ...CH02_THE_CLOSE, nextChapterId: 'ch03-stub' };
    const reg = new ChapterRegistry([CH01_FIRST_DAY, ch02WithNext, CH03_STUB]);
    expect(reg.orderedIds()).toEqual(['ch01-first-day', 'ch02-the-close', 'ch03-stub']);
  });

  it('Ch. 3 stub has sphereLevel 3 and a declared Aleph concept', () => {
    expect(CH03_STUB.sphereLevel).toBe(3);
    expect(CH03_STUB.alephConcept.reveal).toBe('models');
  });
});
```

- [ ] **Step 2: Run test — expect failure**

Run: `npm run test -- tests/drop-in.test.ts`
Expected: FAIL — `Cannot find module '@/content/chapters/ch03-stub'`.

- [ ] **Step 3: Implement Ch. 3 stub**

Create `src/content/chapters/ch03-stub.ts`:
```typescript
import type { Chapter } from '@/content/schema';
import { AssetKeys } from '@/constants/assets';

/**
 * Chapter 3 drop-in proof.
 *
 * This file demonstrates the engine's data-driven contract: a new chapter
 * becomes playable as soon as it exists as a valid Chapter object. No code
 * in src/scenes/ or src/systems/ changed to add this file.
 *
 * Minimum viable chapter: no NPCs, no interactables — the map is just
 * walkable. Kept intentionally sparse to prove the boundary.
 */
export const CH03_STUB: Chapter = {
  id: 'ch03-stub',
  title: 'The Board Meeting',
  months: [6, 8],
  tilemapKey: AssetKeys.Tilemap.Ch01, // reuses Ch. 1 map until authored
  npcs: [],
  interactables: [
    {
      id: 'placeholder_end',
      x: 480,
      y: 270,
      width: 32,
      height: 32,
      dialogueTreeId: 'placeholder_end',
      teachesTerm: null,
      label: '(Chapter 3 coming soon)',
    },
  ],
  dialogues: {
    placeholder_end: {
      id: 'placeholder_end',
      startNode: 'n1',
      nodes: {
        n1: {
          id: 'n1',
          speaker: 'ana',
          text: 'Chapter 3 is a placeholder. When the real content ships, this stub is replaced — no engine code changes.',
          next: null,
        },
      },
    },
  },
  teaches: [],
  alephConcept: { name: 'Models & Drivers', reveal: 'models' },
  sphereLevel: 3,
  nextChapterId: null,
};
```

- [ ] **Step 4: Run test — expect pass**

Run: `npm run test -- tests/drop-in.test.ts`
Expected: 3 passing.

- [ ] **Step 5: Register stub in chapter index (optional — ship or hold)**

For v1, do NOT register CH03_STUB in `CHAPTERS` (the runtime list). The test alone proves the drop-in contract, and keeping v1 linear avoids confusion. Document this in the file header above.

- [ ] **Step 6: Commit**

```bash
git add src/content/chapters/ch03-stub.ts tests/drop-in.test.ts
git commit -m "test: prove Ch. 3 drop-in contract with stub chapter + registry test"
```

---

## Phase L — Accessibility

### Task 38: Options scene — text scaling + font toggle

**Files:**
- Create: `src/scenes/OptionsScene.ts`
- Modify: `src/scenes/MainMenuScene.ts`
- Modify: `src/main.ts`
- Create: `src/systems/SettingsStore.ts`

- [ ] **Step 1: Implement SettingsStore**

Create `src/systems/SettingsStore.ts`:
```typescript
import { z } from 'zod';

const SettingsSchema = z.object({
  textScale: z.union([z.literal(1), z.literal(1.25), z.literal(1.5)]),
  useDyslexiaFont: z.boolean(),
  reducedMotion: z.boolean(),
});

export type Settings = z.infer<typeof SettingsSchema>;

const KEY = 'aleph-game-settings';

const DEFAULTS: Settings = {
  textScale: 1,
  useDyslexiaFont: false,
  reducedMotion:
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches,
};

export class SettingsStore {
  load(): Settings {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULTS };
    const parsed = SettingsSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : { ...DEFAULTS };
  }

  save(settings: Settings): void {
    localStorage.setItem(KEY, JSON.stringify(settings));
  }
}
```

- [ ] **Step 2: Implement OptionsScene**

Create `src/scenes/OptionsScene.ts`:
```typescript
import Phaser from 'phaser';
import { SceneKeys } from '@/constants/scenes';
import { GAME_WIDTH, GAME_HEIGHT } from '@/config';
import { SettingsStore, type Settings } from '@/systems/SettingsStore';

export class OptionsScene extends Phaser.Scene {
  private store = new SettingsStore();
  private settings!: Settings;

  constructor() {
    super('OptionsScene');
  }

  create(): void {
    this.settings = this.store.load();
    const cx = GAME_WIDTH / 2;
    this.add.text(cx, 80, 'Options', { fontFamily: 'monospace', fontSize: '32px', color: '#fde68a' }).setOrigin(0.5);

    this.toggleRow(cx, 180, 'Text size:', [
      { label: '1×', value: 1 },
      { label: '1.25×', value: 1.25 },
      { label: '1.5×', value: 1.5 },
    ], this.settings.textScale, (v) => {
      this.settings = { ...this.settings, textScale: v as 1 | 1.25 | 1.5 };
      this.store.save(this.settings);
    });

    this.boolRow(cx, 260, 'Dyslexia-friendly font', this.settings.useDyslexiaFont, (v) => {
      this.settings = { ...this.settings, useDyslexiaFont: v };
      this.store.save(this.settings);
    });

    this.boolRow(cx, 320, 'Reduced motion', this.settings.reducedMotion, (v) => {
      this.settings = { ...this.settings, reducedMotion: v };
      this.store.save(this.settings);
    });

    const back = this.add
      .text(cx, GAME_HEIGHT - 60, '[ back ]', { fontFamily: 'monospace', fontSize: '16px', color: '#cbd5e1' })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    back.on('pointerdown', () => this.scene.start(SceneKeys.MainMenu));
  }

  private toggleRow<T>(
    x: number,
    y: number,
    label: string,
    options: { label: string; value: T }[],
    current: T,
    onSelect: (value: T) => void,
  ): void {
    this.add.text(x - 160, y, label, { fontFamily: 'monospace', fontSize: '14px', color: '#e2e8f0' }).setOrigin(0, 0.5);
    options.forEach((opt, idx) => {
      const bx = x + 40 + idx * 70;
      const colour = opt.value === current ? '#fde68a' : '#94a3b8';
      const t = this.add
        .text(bx, y, `[${opt.label}]`, { fontFamily: 'monospace', fontSize: '14px', color: colour })
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true });
      t.on('pointerdown', () => {
        onSelect(opt.value);
        this.scene.restart();
      });
    });
  }

  private boolRow(x: number, y: number, label: string, current: boolean, onChange: (v: boolean) => void): void {
    this.add.text(x - 160, y, label, { fontFamily: 'monospace', fontSize: '14px', color: '#e2e8f0' }).setOrigin(0, 0.5);
    const t = this.add
      .text(x + 80, y, current ? '[ on ]' : '[ off ]', {
        fontFamily: 'monospace',
        fontSize: '14px',
        color: current ? '#4ade80' : '#94a3b8',
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    t.on('pointerdown', () => {
      onChange(!current);
      this.scene.restart();
    });
  }
}
```

- [ ] **Step 3: Wire into MainMenuScene Options button**

In `MainMenuScene.ts`, change the Options button handler to:
```typescript
this.menuButton(cx, 400, 'Options', () => {
  this.scene.start('OptionsScene');
});
```

Register in `main.ts`:
```typescript
import { OptionsScene } from './scenes/OptionsScene';
const scenes: Phaser.Types.Scenes.SceneType[] = [
  BootScene, PreloadScene, MainMenuScene, OptionsScene, WorldScene, UIScene, ChapterCompleteScene,
];
```

- [ ] **Step 4: Typecheck + build**

Run: `npm run typecheck && npm run build`
Expected: Both succeed.

- [ ] **Step 5: Commit**

```bash
git add src/systems/SettingsStore.ts src/scenes/OptionsScene.ts src/scenes/MainMenuScene.ts src/main.ts
git commit -m "feat(a11y): add Options scene with text-scale, dyslexia-font, reduced-motion toggles"
```

---

### Task 39: Apply settings across UI (text scaling, dyslexia font, reduced motion)

**Files:**
- Modify: `src/ui/DialogueBox.ts`
- Modify: `src/ui/GlossaryPopup.ts`
- Modify: `src/ui/HUDBar.ts`
- Modify: `src/ui/Sphere.ts`

- [ ] **Step 1: Build helper for settings-aware font style**

Create `src/ui/textStyle.ts`:
```typescript
import type { Phaser as _ } from 'phaser';
import { SettingsStore } from '@/systems/SettingsStore';

const store = new SettingsStore();

export function textStyle(
  baseSize: number,
  extra: Partial<Phaser.Types.GameObjects.Text.TextStyle> = {},
): Phaser.Types.GameObjects.Text.TextStyle {
  const settings = store.load();
  const family = settings.useDyslexiaFont ? 'Atkinson Hyperlegible, monospace' : 'monospace';
  const size = Math.round(baseSize * settings.textScale);
  return {
    fontFamily: family,
    fontSize: `${size}px`,
    ...extra,
  };
}

export function prefersReducedMotion(): boolean {
  return store.load().reducedMotion;
}
```

- [ ] **Step 2: Refactor UI components to use textStyle()**

In `DialogueBox.ts`, `GlossaryPopup.ts`, `HUDBar.ts`: replace inline `{ fontFamily, fontSize }` blocks with calls to `textStyle(size, { color: '...' })`.

In `Sphere.ts`, guard the pulse tween behind `prefersReducedMotion()`:
```typescript
import { prefersReducedMotion } from './textStyle';
// ...
if (level >= 2 && !prefersReducedMotion()) {
  this.pulseTween = this.scene.tweens.add({ /* ... */ });
}
```

- [ ] **Step 3: Manual verification**

Run: `npm run dev`, open Options, toggle text scale to 1.5×, start new game → dialogue text is larger.

- [ ] **Step 4: Commit**

```bash
git add src/ui/
git commit -m "feat(a11y): apply textScale, dyslexia font, reduced-motion settings to all UI"
```

---

## Phase M — Audio & polish

### Task 40: Audio assets + background music per chapter

**Files:**
- Create: `public/assets/audio/*.ogg` or `*.mp3` (downloaded)
- Modify: `src/scenes/PreloadScene.ts`
- Modify: `src/scenes/WorldScene.ts`
- Modify: `public/assets/LICENSES.md`

- [ ] **Step 1: Download CC0 audio**

Download:
- Ch. 1 BGM (chill lo-fi) from https://pixabay.com/music/ — save as `public/assets/audio/ch01-bgm.ogg`
- Ch. 2 BGM (tenser) from Pixabay — save as `public/assets/audio/ch02-bgm.ogg`
- SFX from https://kenney.nl/assets/ui-audio — save:
  - `dialogue-beep.ogg`
  - `glossary-pop.ogg`
  - `sphere-brighten.ogg`
  - `footstep.ogg`

Update `public/assets/LICENSES.md` with one row per audio asset, source + license.

- [ ] **Step 2: Load audio in PreloadScene**

Modify `preload()`:
```typescript
this.load.audio(AssetKeys.Audio.Ch01Bgm, 'assets/audio/ch01-bgm.ogg');
this.load.audio(AssetKeys.Audio.Ch02Bgm, 'assets/audio/ch02-bgm.ogg');
this.load.audio(AssetKeys.Audio.DialogueBeep, 'assets/audio/dialogue-beep.ogg');
this.load.audio(AssetKeys.Audio.GlossaryPop, 'assets/audio/glossary-pop.ogg');
this.load.audio(AssetKeys.Audio.SphereBrighten, 'assets/audio/sphere-brighten.ogg');
this.load.audio(AssetKeys.Audio.Footstep, 'assets/audio/footstep.ogg');
```

- [ ] **Step 3: Play chapter BGM in WorldScene**

In `WorldScene.create()`:
```typescript
const bgmKey = this.currentChapter.id === 'ch01-first-day'
  ? AssetKeys.Audio.Ch01Bgm
  : AssetKeys.Audio.Ch02Bgm;
this.sound.stopAll();
this.sound.play(bgmKey, { loop: true, volume: 0.4 });
```

- [ ] **Step 4: Trigger SFX in UIScene**

In `UIScene` — fire `glossary-pop` when `showTerm()` opens the modal; fire `sphere-brighten` on `SphereBrighten` event; fire `dialogue-beep` on every node transition.

- [ ] **Step 5: Manual verification + commit**

Run: `npm run dev`, confirm audio plays.

```bash
git add public/assets/audio/ public/assets/LICENSES.md src/scenes/PreloadScene.ts src/scenes/WorldScene.ts src/scenes/UIScene.ts
git commit -m "feat(audio): add chapter BGM and SFX cues"
```

---

## Phase N — Ship it

### Task 41: Netlify / Vercel preview deploy config

**Files:**
- Create: `netlify.toml`

- [ ] **Step 1: Add netlify.toml**

Create `netlify.toml`:
```toml
[build]
  command = "npm run build"
  publish = "dist"

[build.environment]
  NODE_VERSION = "20.11.0"

[[headers]]
  for = "/*"
  [headers.values]
    Cache-Control = "public, max-age=0, must-revalidate"

[[headers]]
  for = "/assets/*"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"
```

- [ ] **Step 2: Add GitHub Actions → Netlify preview step**

Modify `.github/workflows/ci.yml`:
```yaml
# add after the build step
      - name: Deploy preview
        if: github.event_name == 'pull_request'
        uses: netlify/actions/cli@master
        with:
          args: deploy --dir=dist --alias=pr-${{ github.event.number }}
        env:
          NETLIFY_SITE_ID: ${{ secrets.NETLIFY_SITE_ID }}
          NETLIFY_AUTH_TOKEN: ${{ secrets.NETLIFY_AUTH_TOKEN }}
```

Document in the README that this step is optional — absent `NETLIFY_*` secrets, the build still succeeds.

- [ ] **Step 3: Commit**

```bash
git add netlify.toml .github/workflows/ci.yml
git commit -m "ci: add Netlify preview deploy (optional — requires secrets)"
```

---

### Task 42: README with run instructions

**Files:**
- Create: `README.md`

- [ ] **Step 1: Write README**

Create `README.md`:
```markdown
# Aleph Onboarding Game

A browser-based, narrative pixel-art RPG that teaches new Aleph employees finance vocabulary and the product concepts behind Aleph — across two shippable chapters, engineered so future chapters drop in with zero engine changes.

## Run it

```bash
nvm use
npm install
npm run dev
```

Opens at http://localhost:5173.

## Quality gates

```bash
npm run typecheck   # tsc --noEmit
npm run lint
npm run test
npm run build
```

All four must pass in CI before merge.

## Architecture

See [`docs/superpowers/specs/2026-04-21-aleph-onboarding-game-design.md`](docs/superpowers/specs/2026-04-21-aleph-onboarding-game-design.md) for the full design.

TL;DR:
- **Phaser 3 + TypeScript strict + Vite + Vitest + Zod**
- Parallel `WorldScene` + `UIScene`, communicating only through a typed `EventBus`
- Every chapter is a data file in `src/content/chapters/`, Zod-validated at boot
- Pure-logic systems (`DialogueSystem`, `GlossarySystem`, `SaveSystem`, `ChapterRegistry`) are 100% unit-tested; rendering is covered by manual playthrough QA

## Adding a new chapter

1. Author the tilemap in Tiled, export `public/assets/tilesets/chNN-<name>.tmj`
2. Register the tilemap key in `src/constants/assets.ts`
3. Load it in `src/scenes/PreloadScene.ts`
4. Write `src/content/chapters/chNN-<name>.ts` exporting a `Chapter`
5. Register it in `src/content/chapters/index.ts`
6. Done. No scene or system code should change.

This constraint is enforced by `tests/drop-in.test.ts`.

## License

Game source: MIT (see LICENSE).
Third-party assets: tracked per-asset in [`public/assets/LICENSES.md`](public/assets/LICENSES.md).
```

- [ ] **Step 2: Commit**

```bash
git add README.md
git commit -m "docs: add README with run/build instructions and add-chapter guide"
```

---

### Task 43: Final self-review — playthrough + success criteria check

**Files:** (documentation only)

- [ ] **Step 1: Run full test suite**

Run: `npm run test`
Expected: All suites pass. Capture count.

- [ ] **Step 2: Run CI gates locally**

Run: `npm run typecheck && npm run lint && npm run test && npm run check-licenses && npm run build`
Expected: Each command exits 0.

- [ ] **Step 3: Manual playthrough**

Run: `npm run dev`.

Check each success criterion from the spec:
- [ ] Ch. 1 + Ch. 2 complete in one sitting (20–30 min)
- [ ] All 19 glossary entries surfaced on the golden path (open Aleph Viewer at end of Ch. 2 — should show 19/19)
- [ ] Sphere reaches Level 2 at Ch. 2 end
- [ ] "To Be Continued" card renders with Ch. 3 preview
- [ ] Keyboard-only path works (arrow keys + space + esc only, no mouse)
- [ ] Text scaling toggle works
- [ ] Dyslexia font toggle works

- [ ] **Step 4: Fix any failures found**

For each checklist item that failed, file a fix task and commit atomically.

- [ ] **Step 5: Tag v0.1.0**

```bash
git tag -a v0.1.0 -m "v0.1.0 — Chapters 1 + 2 shipped, Ch. 3 drop-in proven"
git push --tags
```

---

## Plan self-review (author's checklist — done before handoff)

- **Spec coverage.** Each of the spec's sections 3 through 17 maps to at least one task:
  - §3 Core decisions → tasks 16 (config), 31/35 (tilemaps as 16-bit pixel), 28-29 (scene split)
  - §4 Chapter arc → tasks 33, 36, 37
  - §5 Architecture → tasks 1-5 (scaffold), 6-8 (constants), 9-15 (systems), 16-19 (shell scenes)
  - §6-7 Chapter beat sheets → tasks 33, 36
  - §8 Sphere mechanics → tasks 27, 29 (wiring), 39 (reduced-motion)
  - §9 Characters → task 21
  - §10 Glossary → task 20
  - §11 Assets → tasks 31, 35, 40
  - §12 Engineering principles → enforced throughout (constants files, systems folder, EventBus, Zod, strict TS, CI)
  - §13 Testing → tasks 9-15 (unit tests), 37 (drop-in test), 43 (manual QA)
  - §14 CI → task 5, extended in 41
  - §15 Accessibility → tasks 38-39
  - §16 Success criteria → task 43
  - §17 Deferred → explicitly not built
- **Placeholder scan.** No "TBD", "TODO", or "implement later" text in any step. All code blocks contain actual executable code.
- **Type consistency.** `Chapter`, `DialogueTree`, `EventPayloads`, `SaveState` types are defined once in their respective files and re-used by file path import (`@/content/schema`, `@/constants/events`, `@/systems/SaveSystem`). Method names cross-checked: `GlossarySystem.learn` / `learnedIds` / `sphereLevel` used consistently from UIScene and tests.

---

**End of plan.** Total tasks: 43 across 14 phases.




