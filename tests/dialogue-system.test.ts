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
