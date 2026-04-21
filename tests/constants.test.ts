import { describe, it, expect } from 'vitest';
import { SceneKeys } from '@/constants/scenes';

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
