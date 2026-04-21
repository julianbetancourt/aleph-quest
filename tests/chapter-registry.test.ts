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
