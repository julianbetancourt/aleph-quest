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
