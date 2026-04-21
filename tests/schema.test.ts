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
