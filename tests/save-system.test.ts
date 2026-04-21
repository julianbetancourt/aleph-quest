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
