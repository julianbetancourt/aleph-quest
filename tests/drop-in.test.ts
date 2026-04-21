import { describe, it, expect } from 'vitest';
import { ChapterRegistry } from '@/systems/ChapterRegistry';
import { CH01_FIRST_DAY } from '@/content/chapters/ch01-first-day';
import { CH02_THE_CLOSE } from '@/content/chapters/ch02-the-close';
import { CH03_STUB } from '@/content/chapters/ch03-stub';

describe('Chapter 3 drop-in claim', () => {
  it('the registry accepts a valid Ch. 3 stub alongside Ch. 1 and Ch. 2', () => {
    const reg = new ChapterRegistry([CH01_FIRST_DAY, CH02_THE_CLOSE, CH03_STUB]);
    expect(reg.get('ch03-stub')?.title).toMatch(/board/i);
  });

  it('ordered chain extends to Ch. 3 when Ch. 2 points to it', () => {
    const ch02WithNext = { ...CH02_THE_CLOSE, nextChapterId: 'ch03-stub' };
    const reg = new ChapterRegistry([CH01_FIRST_DAY, ch02WithNext, CH03_STUB]);
    expect(reg.orderedIds()).toEqual(['ch01-first-day', 'ch02-the-close', 'ch03-stub']);
  });

  it('Ch. 3 stub has sphereLevel 3 and a declared Aleph concept', () => {
    expect(CH03_STUB.sphereLevel).toBe(3);
    expect(CH03_STUB.alephConcept.reveal).toBe('models');
  });
});
