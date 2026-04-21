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
