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
