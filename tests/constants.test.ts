import { describe, it, expect } from 'vitest';
import { SceneKeys } from '@/constants/scenes';
import { EventNames, type EventPayloads } from '@/constants/events';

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
