import type { Chapter } from '@/content/schema';
import { AssetKeys } from '@/constants/assets';

/**
 * Chapter 3 drop-in proof.
 *
 * This file demonstrates the engine's data-driven contract: a new chapter
 * becomes playable as soon as it exists as a valid Chapter object. No code
 * in src/scenes/ or src/systems/ changed to add this file.
 *
 * Minimum viable chapter: no NPCs, no interactables — the map is just
 * walkable. Kept intentionally sparse to prove the boundary.
 */
export const CH03_STUB: Chapter = {
  id: 'ch03-stub',
  title: 'The Board Meeting',
  months: [6, 8],
  tilemapKey: AssetKeys.Tilemap.Ch01, // reuses Ch. 1 map until authored
  npcs: [],
  interactables: [
    {
      id: 'placeholder_end',
      x: 480,
      y: 270,
      width: 32,
      height: 32,
      dialogueTreeId: 'placeholder_end',
      teachesTerm: null,
      label: '(Chapter 3 coming soon)',
    },
  ],
  dialogues: {
    placeholder_end: {
      id: 'placeholder_end',
      startNode: 'n1',
      nodes: {
        n1: {
          id: 'n1',
          speaker: 'ana',
          text: 'Chapter 3 is a placeholder. When the real content ships, this stub is replaced — no engine code changes.',
          next: null,
        },
      },
    },
  },
  teaches: [],
  alephConcept: { name: 'Models & Drivers', reveal: 'models' },
  sphereLevel: 3,
  nextChapterId: null,
};
