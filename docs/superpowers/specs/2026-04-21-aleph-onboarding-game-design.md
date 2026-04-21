# Aleph Onboarding Game — Design Spec

**Date:** 2026-04-21
**Status:** Approved — ready for implementation planning
**Owner:** Julian Betancourt
**Next step:** Produce executable implementation plan via `writing-plans` skill

---

## 1. Purpose

A browser-based, narrative-driven game that onboards new Aleph employees — especially those with no finance background — by teaching core **finance-domain vocabulary** and **Aleph's reason to exist**. The game's secondary purpose is to be a showcase of outstanding software engineering: a small, polished, well-tested codebase that future chapters can be dropped into with zero engine changes.

A new hire should leave the game understanding:

1. What their customers (FP&A leaders, CFOs, controllers) do all day.
2. The specific pain points Aleph solves, felt emotionally — not just listed.
3. The finance terms Aleph employees hear every day (runway, close, variance, reconciliation, etc.).
4. Aleph's origin story — including the Borges metaphor the company is named after.

---

## 2. Research summary

Key research findings that drive the design:

- **Aleph** is an AI-native FP&A platform — tagline "**AI-native FP&A that connects your data, strategy, and spreadsheets.**" Founded 2020 in NYC by Albert Gozzi (CEO, ex-Bain, ex-startup-CFO) and Santiago Perez De Rosso (CTO, ex-DocuSign, MIT PhD). YC-backed. Series B $29M Sept 2025 led by Khosla.
- **The name comes from Jorge Luis Borges' short story *"The Aleph"*** — a mystical point that contains all other points. The founders picked it deliberately: a single place from which you can see your whole business, without distortion.
- **Positioning:** hybrid — not an Excel-killer. Aleph's Excel/Sheets add-in with bi-directional sync is the key differentiator vs. Anaplan, Pigment, Mosaic, Cube, Datarails.
- **Tone:** literary, pro-practitioner, slightly irreverent. Recent blog titles include "*AI can build the model, but it can't tell the story.*" Careers page line used as the game's voice anchor: "*Write the future of finance, one line of code, one design, and one spreadsheet at a time.*"
- **Named customers we can reference:** Zapier, Notion, Y Combinator, Harvey, Chess.com, Turo, Public.com.
- **Core product concepts surfaced in the game:** Connectors · Spreadsheet Add-In · Bi-directional sync · Dashboards · Models & Drivers · Aleph Intelligence (AI Scan) · Workspaces.

---

## 3. Core design decisions (locked)

| Decision | Choice | Rationale |
|---|---|---|
| Narrative framing | **Startup Survival** at fictional "FinCo" | Maps directly to Aleph's ICP (Series A → mid-market). Player is hire #1 in finance, grows through chapters. |
| Scope for v1 | **Chapters 1 + 2** shipped; Chapters 3–5 architected-for, not built | "Outstanding engineering" priority over content volume. Ends on "To Be Continued". |
| Gameplay archetype | **Top-down pixel-art RPG** | Most "game-like," most memorable, Phaser's native sweet spot. |
| Art direction | **16-bit pixel art** | Free tileset backbone, custom hero assets, signals "this is a game" which boosts completion. |
| Meta-device | **The Borges Sphere** | Always-visible progress indicator + narrative device + clickable summary dashboard. Threads Aleph's origin into the entire journey. |
| Tech stack | **Phaser 3 + TypeScript (strict) + Vite + Vitest + Zod** | Phaser is the engine; TypeScript enforces contracts; Zod validates content at load; Vitest covers pure logic. |
| Delivery | Static SPA, desktop web first | Netlify/Vercel/GH Pages. Mobile responsive is nice-to-have, touch input deferred. |
| Engineering north star | **Adding Chapters 3–5 later requires zero engine changes.** | Forcing function for every architectural decision. |

---

## 4. Chapter arc

Five chapters total. Ch. 1–2 ship; Ch. 3–5 are the unbuilt future.

| # | Title | In-game months | Sphere level at end | Finance terms | Aleph concept revealed | Ship? |
|---|---|---|---|---|---|---|
| 1 | The First Day | M1–M2 | L1 | burn rate, runway, cash flow, ERP, GL, chart of accounts, source systems, FP&A | **Connectors** | ✅ |
| 2 | The Close | M3–M5 | L2 | month-end close, actuals, reconciliation, variance analysis, accruals, AR/AP, fiscal period, variance commentary | **Spreadsheet Add-In** + **bi-directional sync** | ✅ |
| 3 | The Board Meeting | M6–M8 | L3 | forecast, budget, three-statement model, driver-based planning, MRR/ARR, headcount planning | Models + Drivers + Dashboards | ❌ deferred |
| 4 | The Curveball | M9–M10 | L4 | scenario planning, sensitivity, opex cuts | Aleph Intelligence / AI Scan | ❌ deferred |
| 5 | The Aleph | M11–M12 | L5 | consolidation, multi-entity, FX translation | The full Aleph platform + the Borges reveal | ❌ deferred |

---

## 5. Architecture

### 5.1 File structure

```
aleph-game-2/
├── public/
│   ├── assets/
│   │   ├── tilesets/         # PNG + .tmj Tiled maps
│   │   ├── sprites/          # character atlases
│   │   └── audio/
│   └── favicon.ico
├── src/
│   ├── main.ts                     # entry: boots Phaser game
│   ├── config.ts                   # Phaser.GameConfig constants
│   ├── constants/
│   │   ├── scenes.ts               # scene keys (no magic strings)
│   │   ├── events.ts               # typed event names
│   │   └── assets.ts               # asset keys
│   ├── scenes/
│   │   ├── BootScene.ts            # loads minimal assets for preload UI
│   │   ├── PreloadScene.ts         # loads everything, shows progress bar
│   │   ├── MainMenuScene.ts        # new game · continue · options
│   │   ├── WorldScene.ts           # tilemap + player + NPCs (per chapter)
│   │   ├── UIScene.ts              # HUD + dialogue overlay + glossary (parallel)
│   │   └── ChapterCompleteScene.ts # end-of-chapter / "To Be Continued"
│   ├── systems/                    # testable, mostly Phaser-agnostic
│   │   ├── DialogueSystem.ts       # tree walker, branch resolution
│   │   ├── GlossarySystem.ts       # term lookup + learned tracker
│   │   ├── ChapterRegistry.ts      # loads + validates chapter data
│   │   ├── SaveSystem.ts           # localStorage I/O, versioned schema
│   │   ├── EventBus.ts             # typed wrapper over Phaser events
│   │   └── HUDSystem.ts            # runway/morale/month state
│   ├── entities/
│   │   ├── Player.ts               # movement, input, animation state
│   │   ├── NPC.ts                  # interactable NPC with dialogue ref
│   │   └── Interactable.ts         # base for hotspots (docs, monitors)
│   ├── ui/
│   │   ├── DialogueBox.ts          # renders DialogueSystem output
│   │   ├── GlossaryPopup.ts        # click a term → definition card
│   │   ├── HUDBar.ts
│   │   └── Sphere.ts               # the Borges sphere (corner HUD)
│   ├── content/                    # data-driven (no engine code)
│   │   ├── schema.ts               # Zod schemas + inferred TS types
│   │   ├── chapters/
│   │   │   ├── ch01-first-day.ts
│   │   │   ├── ch02-the-close.ts
│   │   │   └── ch03-stub.ts        # empty-but-valid; proves drop-in
│   │   ├── glossary.ts             # all 19 terms grouped
│   │   └── characters.ts           # NPC personalities, portraits
│   └── utils/
│       └── typeGuards.ts
├── tests/
│   ├── dialogue-system.test.ts
│   ├── chapter-registry.test.ts
│   ├── save-system.test.ts
│   ├── glossary-system.test.ts
│   └── event-bus.test.ts
├── .github/workflows/ci.yml
├── tsconfig.json                    # strict + noUncheckedIndexedAccess
├── vite.config.ts
├── vitest.config.ts
├── eslint.config.js
└── package.json
```

### 5.2 Scene graph at runtime

```
BootScene → PreloadScene → MainMenuScene → [ WorldScene ∥ UIScene ] → ChapterCompleteScene
```

- `WorldScene` owns the tilemap, player, NPCs.
- `UIScene` runs in parallel on top: HUD, dialogue box, glossary popup, the Sphere.
- They communicate **only** via the typed `EventBus`. No cross-scene reach-ins.
- Switching chapters = `WorldScene` restarts with a different `chapterId` in its init payload; `UIScene` persists across the transition.

### 5.3 Event contracts

| Event | Payload | Direction |
|---|---|---|
| `dialogue:start` | `{ treeId: string; speakerId: string }` | WorldScene → UIScene |
| `dialogue:choice` | `{ choiceId: string }` | UIScene → WorldScene |
| `dialogue:end` | `{ treeId: string; outcome: Outcome }` | UIScene → WorldScene |
| `glossary:term` | `{ term: TermId }` | any → UIScene |
| `glossary:learned` | `{ term: TermId }` | UIScene → SaveSystem + Sphere |
| `hud:update` | `Partial<HUDState>` | any → UIScene |
| `chapter:complete` | `{ chapterId: string; nextId: string \| null }` | WorldScene → ChapterCompleteScene |
| `sphere:brighten` | `{ level: 1 \| 2 \| 3 \| 4 \| 5 }` | GlossarySystem → UIScene.Sphere |

The `EventBus` module is a typed wrapper over `Phaser.Events.EventEmitter` that enforces these contracts at compile time. Emitting an undeclared event or a wrong payload shape is a TypeScript error.

### 5.4 Content schema

All game content is data. The schema lives in `src/content/schema.ts`.

```typescript
// src/content/schema.ts
import { z } from 'zod';

export const DialogueNodeSchema = z.object({
  id: z.string(),
  speaker: z.string(),                            // CharacterId
  text: z.string(),                               // supports {{term:burn_rate}} for glossary hooks
  teaches: z.array(z.string()).optional(),        // TermIds surfaced here
  choices: z.array(z.object({
    id: z.string(),
    label: z.string(),
    next: z.string().nullable(),                  // next node id or null = end
    effects: z.array(EffectSchema).optional(),
  })).optional(),
  next: z.string().nullable().optional(),
});

export const ChapterSchema = z.object({
  id: z.string(),                                 // e.g. 'ch01-first-day'
  title: z.string(),
  months: z.tuple([z.number(), z.number()]),     // [startMonth, endMonth]
  tilemapKey: z.string(),                         // asset key
  npcs: z.array(NPCSpawnSchema),
  interactables: z.array(InteractableSchema),
  dialogues: z.record(z.string(), DialogueTreeSchema),
  teaches: z.array(z.string()),                   // master list of terms in this chapter
  alephConcept: z.object({
    name: z.string(),
    reveal: z.enum(['connectors', 'addin', 'models', 'ai_scan', 'platform']),
  }),
  sphereLevel: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]),
  nextChapterId: z.string().nullable(),           // null for "To Be Continued"
});

export type Chapter = z.infer<typeof ChapterSchema>;
export type DialogueNode = z.infer<typeof DialogueNodeSchema>;
```

`ChapterRegistry` calls `ChapterSchema.parse()` on every chapter file at boot. A malformed chapter fails loudly with a useful Zod error — never mid-playthrough.

---

## 6. Chapter 1 — The First Day (beat sheet)

**Months:** 1–2 · **Target length:** 8–12 min · **Sphere:** dim → Level 1 · **Aleph reveal:** Connectors

| # | Beat | Teaches | Engineering notes |
|---|---|---|---|
| 1 | **Cold open.** Black screen, typewriter: "*Day one. Hire #17. First finance hire.*" Fade in to player outside FinCo door. | movement + space-key tutorial | WorldScene `init` accepts chapter id |
| 2 | **Meet Mia (CEO).** She hands you the sphere: "*This is the Aleph. Every finance hire before me fought for this. It's dim because the company's young.*" | dialogue UX + sphere reveal | Sphere.ts renders UIScene corner |
| 3 | **Explore the office.** Free-roam. NPCs: Mia, Rafa (COO), Nora (AE). Hotspots on monitors. | free-play familiarity | Interactable base entity |
| 4 | **Discover source systems.** Click Rafa's monitor → QuickBooks (GL). HR corner → Gusto. Nora's monitor → Stripe. Glossary pops each. | ERP · GL · chart of accounts · source systems | `glossary:term` event; Sphere ticks up |
| 5 | **The question ★.** Mia: "*How much runway do we have?*" Choice: "I'll figure it out" / "What's runway?" Both teach; honest gains morale. | runway · burn rate · first meaningful choice | DialogueSystem branch |
| 6 | **Calculate burn (mini-moment).** Drag monthly burn bars from stack; cash bar shrinks; reveal "11 months runway." | cash flow | `SliderInteraction` primitive — reused in future Ch. 4 |
| 7 | **Meet Ana (mentor).** She foreshadows the Aleph concept without naming the brand. | recurring-NPC setup | Ana's dialogue tree |
| 8 | **The Connectors reveal ✦.** Ana shows a prototype: three source-system icons animating into one table. Chapter ends. Sphere → L1. | Aleph concept: **Connectors** | `chapter:complete` event |

---

## 7. Chapter 2 — The Close (beat sheet)

**Months:** 3–5 · **Target length:** 12–18 min · **Sphere:** Level 1 → Level 2 · **Aleph reveal:** Spreadsheet Add-In + bi-directional sync

| # | Beat | Teaches | Engineering notes |
|---|---|---|---|
| 1 | **Time jump.** "*Three months later.*" Office subtly changed (one new desk, grown plant). | continuity detail | Tilemap variant — reuse base map with a swap layer |
| 2 | **Pressure.** Mia: "*Investor needs Q1 by Friday. First real close. You ready?*" You say yes. | month-end close | — |
| 3 | **The close checklist.** HUD checklist with 5 tasks: pull AR · pull AP · log accruals · reconcile to bank · draft commentary. | actuals · accruals | Task-checklist HUD component |
| 4 | **The mismatch ★.** QuickBooks: $847K. Stripe: $835K. Red "$12K?" indicator appears. | reconciliation · variance | — |
| 5 | **The copy-paste gauntlet.** Deliberately slow: CSV → walk across office → paste. Timer visible. The pain is the point. | intentional friction | Shows Aleph's problem viscerally |
| 6 | **The Spreadsheet Add-In reveal ✦.** Ana opens a sheet with an ALEPH sidebar. Types `=ALEPH(revenue, Q1, stripe)` → number appears. Swaps to `quickbooks` → number changes. | Aleph concepts: **Spreadsheet Add-In · bi-directional sync** | Animated sequence in a dialogue node |
| 7 | **Variance commentary (mini-game).** Four candidate explanations as tiles. Drag two into "plausible" column; pick a word-bank sentence. | variance commentary | `TileDragInteraction` primitive — reused in future Ch. 4 scenarios |
| 8 | **Deliver & recognition.** Mia: "*This is why we hired you.*" Morale +1. New plant appears on your desk. | persistent world change | SaveSystem writes world flag |
| 9 | **"To Be Continued..." ★.** Screen dims. Typewriter: "*Two months later, Mia will book a room at the top of the Standard…*" Next: Chapter 3 — The Board Meeting. Tag: "*Engineered to drop in without a single line of engine code changing.*" | — | ChapterCompleteScene renders stub Ch. 3 preview |

---

## 8. The Borges Sphere — mechanics

The sphere is three devices at once:

1. **Narrative device.** A gift from Mia on day one. Grows brighter as the player understands more of the business.
2. **Progress indicator.** Always visible top-right of UIScene. Has 5 levels — starts at Level 0 (dim), one level per chapter complete.
3. **Summary modal.** Click the sphere anytime → opens the *Aleph Viewer*: terms learned, Aleph concepts discovered, chapter progress, re-playable glossary entries.

| Level | Unlocks at | State |
|---|---|---|
| 0 | Start | Barely visible, 12px, opacity 0.6 |
| 1 | End of Ch. 1 | Warm glow, 18px |
| 2 | End of Ch. 2 | Brighter warm, 24px, soft pulse |
| 3 | End of Ch. 3 (future) | — |
| 4 | End of Ch. 4 (future) | — |
| 5 | End of Ch. 5 (future) | Full Aleph — becomes a real in-game dashboard in the Borges moment |

**Rule:** inside-chapter glossary pops incrementally brighten the sphere (tiny visual blip). Chapter completion snaps it to the gate level via a `sphere:brighten` event. Respects `prefers-reduced-motion` — glow animation disabled when the OS asks.

---

## 9. Character roster

| Name | Role | Personality | Voice sample |
|---|---|---|---|
| **[Player]** | Finance hire #1 | Silent protagonist. Expressed through dialogue choices. Gender-neutral avatar. | (never speaks — picks) |
| **Mia Okonkwo** | CEO & founder | Warm, urgent, first-time founder. Ex-PM. Trusts you completely. In a hurry. | "I need three numbers by Friday and I don't care how. Actually I do care — teach me. Just not right now." |
| **Rafa Mendez** | COO | Practical, numbers-fluent, ex-ops. Dry humor. Your ally for the close. | "QuickBooks says $847K. Stripe says $835K. Twelve grand is either a refund or a very fast intern. Check the intern first." |
| **Nora Kim** | Senior AE | Pure sales energy. Hates accounting. Unintentionally creates half your reconciliation problems. | "Deal slipped to next quarter — they'll definitely sign by EOQ. Like, 90%. 85%. Let's call it 80%." |
| **Ana Vasquez** | Fractional CFO · mentor | Quiet, direct, seen everything twice. Every chapter's reveal is hers. The voice of Aleph without naming it. | "You'll spend more time moving numbers than using them. That's the job most places. It doesn't have to be." |

Background NPCs (static, non-interactive): engineers at their desks. Provide ambient life; use LimeZu tileset characters with no custom palette.

---

## 10. Glossary — shipped content

19 entries total. Full content in `src/content/glossary.ts`, Zod-validated.

### Chapter 1 terms (8)

| Term | Definition | Why it matters |
|---|---|---|
| Burn rate | The rate at which a company spends cash each month — typically "net burn," after revenue offsets. | The single most-watched number at an early-stage startup. |
| Runway | Cash ÷ net monthly burn — months until the company runs out of money. | Under 6 = crisis; 18+ = comfortable. Every decision is implicitly about runway. |
| Cash flow | Actual cash moving in and out, different from profit (which counts accruals). | Profitable companies can still go bankrupt. Cash flow is reality. |
| ERP | Enterprise Resource Planning — system of record for financial transactions (QuickBooks, NetSuite, Sage Intacct). | Aleph doesn't replace your ERP — it connects to it. |
| GL (General Ledger) | Master list of every transaction inside the ERP, organized by account. | Where all the real data lives. Everything else is a view into it. |
| Chart of accounts | The taxonomy that organizes the GL — the folder structure of your financial data. | Every company's is slightly different. Changing it is painful. |
| Source systems | Any tool producing financial data — ERP, payroll, billing, CRM, HRIS. | Most FP&A work is "make these sing together." |
| FP&A | Financial Planning & Analysis — explains *why* numbers happened, forecasts what's next. | Different from accounting (records history). FP&A tells the story forward. |

### Chapter 2 terms (8)

| Term | Definition | Why it matters |
|---|---|---|
| Month-end close | Monthly ritual of finalizing transactions, reconciling accounts, producing statements for the prior month. | The default pain point of finance. |
| Actuals | What actually happened. Contrast with *budget* (planned) and *forecast* (current expectation). | Ground truth every other number is compared against. |
| Reconciliation | Proving two sources of the same number agree (bank statement and GL cash, etc.). | If they don't match, someone has to find the delta. Usually at 10pm. |
| Variance analysis | Explaining the gap between expected and actual. | The answer is usually a story. This is the value finance adds. |
| Variance commentary | The written explanation accompanying a variance. | Finance spends hours writing this monthly. Aleph AI Scan drafts it. |
| Accruals | Recording revenue/expenses when earned/incurred, not when cash moves. | Makes monthly reporting smooth; adds complexity the tool must handle. |
| AR & AP | Accounts Receivable (customers owe you) and Accounts Payable (you owe vendors). | Both live in the ERP and feed cash-flow forecasting. |
| Fiscal period | A reporting window — month, quarter, year. | The heartbeat of finance. |

### Aleph concepts (3)

| Term | Definition | Why it matters |
|---|---|---|
| **Connectors** | Pre-built, no-code integrations pulling data from 150+ source systems into Aleph's centralized data layer. | "Meet finance where their data lives." You don't migrate to Aleph; Aleph comes to your data. |
| **Spreadsheet Add-In** | Excel/Sheets plugin — sidebar that lets you query centralized data with live formulas. | Aleph's philosophical stance: "keep your spreadsheets." Finance doesn't learn a new tool. |
| **Bi-directional sync** | Data flows both ways — spreadsheet reads from Aleph AND writes back. | The differentiator vs. one-way competitors. It's why "keep your spreadsheets" is real. |

---

## 11. Asset plan

### Tilesets (office interior)
- **LimeZu Modern Interiors** (permissive license). Complete office kit: floors, walls, desks, chairs, monitors, plants, coffee station, whiteboard, bookshelf.
- Custom: QuickBooks / Stripe / Gusto logo overlays on monitors. The Aleph Sphere (5 glow-state frames).

### Character sprites
- 4-directional walk + idle per character. Base from LimeZu character sheets, **palette-swapped** per cast member to make each identifiable while keeping visual family coherent.
- Required: Player, Mia, Rafa, Nora, Ana. Background engineers use LimeZu defaults.

### UI (custom)
- 5 character portraits (48×48 pixel art)
- Dialogue box 9-slice
- Glossary popup card
- HUD bar (month / runway / morale)
- Sphere (5 glow levels)
- Chapter-complete card ("To Be Continued")

### Audio (all CC0 / free)
- Ch. 1 BGM: chill lo-fi loop (Pixabay)
- Ch. 2 BGM: tenser loop (Pixabay)
- SFX: footsteps, dialogue beep, glossary pop, sphere brighten fanfare (Kenney)

### Typography (all free / OFL)
- Body: **Silver** (pixel serif)
- UI: **m5x7** / **m3x6**
- Accessibility toggle: **Atkinson Hyperlegible**

### Maps
- `ch01-office.tmj` and `ch02-office.tmj` authored in Tiled, exported as JSON. Phaser has first-class Tiled support.

### License discipline
Every asset source + its license recorded in `public/assets/LICENSES.md`. CI has a gate that fails if that file is missing or shrinks unexpectedly.

---

## 12. Engineering principles (the charter)

1. **Content-as-data.** Chapters, dialogue, NPCs, glossary are typed data files. The engine never hardcodes Ch. 1 behavior.
2. **Zod schemas on content load.** Invalid data fails loudly at startup with a clear error.
3. **Systems, not god-scenes.** `DialogueSystem`, `HUDSystem`, `SaveSystem` are testable modules. Scenes compose systems.
4. **Pure logic unit-tested.** Dialogue branching, concept unlock, save/load — all pure TS, all covered.
5. **TypeScript strict + `noUncheckedIndexedAccess`.** No implicit `any`, no `undefined` surprises.
6. **One scene per concern.** WorldScene = tilemap + player. UIScene = HUD + dialogue. Never mixed.
7. **No magic strings.** All asset keys, event names, scene keys are exported constants.
8. **Event-driven between scenes.** Typed `EventBus`. Zero cross-scene reach-ins.
9. **Accessibility from day one.** Keyboard-only, text scaling, dyslexia font, reduced-motion.
10. **CI gates every PR.** Typecheck + lint + test + build must all pass. Non-negotiable.

---

## 13. Testing strategy

**Pyramid:** ~70% unit (pure logic) · ~20% integration (schema + content round-trip) · ~10% manual playthrough. **E2E / rendering tests are explicitly out of scope** for v1.

| Test file | Covers | Why |
|---|---|---|
| `dialogue-system.test.ts` | Tree walking, choice resolution, branch effects, `{{term:X}}` parsing | Most complex pure logic — branches must never dead-end |
| `glossary-system.test.ts` | Term learning, dedup, sphere-level calculation | Sphere visuals depend on correct count |
| `chapter-registry.test.ts` | Zod validation on real chapter files + bad-chapter rejection | This *is* the contract that makes future chapters drop-in |
| `save-system.test.ts` | Serialize → localStorage → deserialize round-trip, version migration | Schema will evolve — migrations must be covered |
| `event-bus.test.ts` | Type safety on emit/listen, payload shape | Compile- and runtime-time guard against the spaghetti it exists to prevent |

**Manual playthrough QA** is a checklist in `docs/qa/playthrough-checklist.md` run before each release: all beats hit, all 19 glossary entries surfacing, sphere reaching Level 2, "To Be Continued" card rendering.

---

## 14. CI pipeline

GitHub Actions (`.github/workflows/ci.yml`), runs on every PR and push to `main`. Target total time ≤ 2 minutes.

| Stage | Command | Target time |
|---|---|---|
| typecheck | `tsc --noEmit` | ~15s |
| lint | `eslint .` | ~10s |
| test | `vitest run` | ~20s |
| licenses | `./scripts/check-licenses.sh` (verifies `LICENSES.md` exists, non-empty) | ~2s |
| build | `vite build` | ~25s |
| preview deploy | `netlify deploy --preview` (or Vercel) | ~40s |

`main` is branch-protected: 1 approval + all gates green to merge. Preview-deploy URL is posted back to the PR so reviewers can **play** the build before approving.

---

## 15. Accessibility (day-one commitments)

- **Keyboard-only play.** Arrow keys + space + esc reaches every interaction. No mouse required.
- **Text scaling.** Options menu: 1× / 1.25× / 1.5×. Dialogue box grows with it.
- **Dyslexia-friendly font.** Options toggle: pixel font ↔ Atkinson Hyperlegible.
- **Colorblind-safe HUD.** Runway/morale use shape + color, never color alone.
- **Dialogue pacing control.** Auto-advance off by default. Skip key for re-players.
- **`prefers-reduced-motion` respected.** Sphere glow animation disabled when OS asks.

---

## 16. Success criteria — "done" is defined

A v1 release is complete when **all** of the following are true:

1. **Playable end-to-end.** A first-time player completes Ch. 1 + Ch. 2 in one sitting without getting stuck.
2. **All 19 glossary entries reachable on the golden path.**
3. **Sphere reaches Level 2 at Ch. 2 end.**
4. **"To Be Continued" card renders** with Ch. 3 preview thumbnail.
5. **CI: 100% gates green** on `main`.
6. **Ch. 3 drop-in proven.** A stub `ch03-stub.ts` chapter file can be loaded and run by the engine without touching `src/scenes/` or `src/systems/`.
7. **Readable to a Phaser novice.** A teammate unfamiliar with Phaser can read the repo and explain the architecture in 15 minutes.
8. **Accessibility baseline met.** Keyboard-only path works; text scaling works; dyslexia font toggle works.

---

## 17. Deferred / out of scope

These are explicitly excluded from v1 so they don't scope-creep:

- **Chapters 3, 4, 5.** Architected-for, not shipped. Stub Ch. 3 data file exists to prove drop-in.
- **Voice acting.** Text-only dialogue.
- **Localization.** Keys are structured to allow it, but only English ships.
- **Mobile / touch controls.** Responsive layout nice-to-have; touch input not wired up.
- **Analytics / telemetry.** Adding Segment/PostHog later = one file.
- **Cloud saves.** localStorage only.
- **Multiplayer / leaderboard.** Permanently out of scope.
- **New-game+ / chapter select.** Linear first playthrough; save-reset button only.

---

## 18. Open risks

1. **LimeZu license terms** — need to confirm commercial use permitted; if not, fall back to Kenney 1-Bit or Sprout Lands. (Resolve during plan-phase.)
2. **Tilemap authoring time** — custom office layouts in Tiled can absorb more hours than estimated. Mitigation: prototype Ch. 1 map in the first week to calibrate.
3. **Dialogue tree complexity** — branches + effects + glossary hooks may overrun the simple-walker design. Mitigation: write the `DialogueSystem` tests first (TDD); let tests drive the API surface.
4. **Save-format migrations** — once content ships, save shape is frozen. Mitigation: version tag in save payload from day one; migration path tested.

---

## 19. References

- Aleph company site: https://www.getaleph.com/
- Aleph careers page (tone anchor): https://www.getaleph.com/careers
- Aleph customers page (logos, testimonials): https://www.getaleph.com/customers
- TechCrunch on Aleph Series A: https://techcrunch.com/2023/10/24/aleph-is-building-a-platform-to-reconcile-disparate-financial-data/
- AlleyWatch on Aleph Series B (90% automation claim): https://www.alleywatch.com/2025/09/aleph-ai-native-fpa-platform-automation-finance-data-consolidation-albert-gozzi/
- Jorge Luis Borges, *The Aleph* (1945) — the story the company is named after
- Phaser 3 docs: https://phaser.io/
- Tiled Map Editor: https://www.mapeditor.org/
- LimeZu Modern Interiors: https://limezu.itch.io/moderninteriors
- Kenney asset packs: https://kenney.nl/
- Atkinson Hyperlegible: https://brailleinstitute.org/freefont
