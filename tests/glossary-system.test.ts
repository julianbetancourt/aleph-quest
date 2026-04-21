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
