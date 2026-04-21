import type Phaser from 'phaser';
import { SettingsStore } from '@/systems/SettingsStore';

const store = new SettingsStore();

export function textStyle(
  baseSize: number,
  extra: Partial<Phaser.Types.GameObjects.Text.TextStyle> = {},
): Phaser.Types.GameObjects.Text.TextStyle {
  const settings = store.load();
  const family = settings.useDyslexiaFont ? 'Atkinson Hyperlegible, monospace' : 'monospace';
  const size = Math.round(baseSize * settings.textScale);
  return {
    fontFamily: family,
    fontSize: `${size}px`,
    ...extra,
  };
}

export function prefersReducedMotion(): boolean {
  return store.load().reducedMotion;
}
