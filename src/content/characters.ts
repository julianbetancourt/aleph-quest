import type { Character } from './schema';
import { AssetKeys } from '@/constants/assets';

export const CHARACTERS: readonly Character[] = [
  {
    id: 'player',
    name: 'You',
    role: 'Finance hire #1',
    portraitKey: AssetKeys.Portrait.Player,
    spriteKey: AssetKeys.Sprite.Player,
  },
  {
    id: 'mia',
    name: 'Mia Okonkwo',
    role: 'CEO & founder',
    portraitKey: AssetKeys.Portrait.Mia,
    spriteKey: AssetKeys.Sprite.Mia,
  },
  {
    id: 'rafa',
    name: 'Rafa Mendez',
    role: 'COO',
    portraitKey: AssetKeys.Portrait.Rafa,
    spriteKey: AssetKeys.Sprite.Rafa,
  },
  {
    id: 'nora',
    name: 'Nora Kim',
    role: 'Senior AE',
    portraitKey: AssetKeys.Portrait.Nora,
    spriteKey: AssetKeys.Sprite.Nora,
  },
  {
    id: 'ana',
    name: 'Ana Vasquez',
    role: 'Fractional CFO · mentor',
    portraitKey: AssetKeys.Portrait.Ana,
    spriteKey: AssetKeys.Sprite.Ana,
  },
];

export function getCharacter(id: string): Character | undefined {
  return CHARACTERS.find((c) => c.id === id);
}
