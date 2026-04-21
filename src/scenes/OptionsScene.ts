import Phaser from 'phaser';
import { SceneKeys } from '@/constants/scenes';
import { GAME_WIDTH, GAME_HEIGHT } from '@/config';
import { SettingsStore, type Settings } from '@/systems/SettingsStore';

export const OPTIONS_SCENE_KEY = 'OptionsScene';

export class OptionsScene extends Phaser.Scene {
  private store = new SettingsStore();
  private settings!: Settings;

  constructor() {
    super(OPTIONS_SCENE_KEY);
  }

  create(): void {
    this.settings = this.store.load();
    const cx = GAME_WIDTH / 2;
    this.add
      .text(cx, 80, 'Options', {
        fontFamily: 'monospace',
        fontSize: '32px',
        color: '#fde68a',
      })
      .setOrigin(0.5);

    this.toggleRow<1 | 1.25 | 1.5>(
      cx,
      180,
      'Text size:',
      [
        { label: '1×', value: 1 },
        { label: '1.25×', value: 1.25 },
        { label: '1.5×', value: 1.5 },
      ],
      this.settings.textScale,
      (v) => {
        this.settings = { ...this.settings, textScale: v };
        this.store.save(this.settings);
      },
    );

    this.boolRow(cx, 260, 'Dyslexia-friendly font', this.settings.useDyslexiaFont, (v) => {
      this.settings = { ...this.settings, useDyslexiaFont: v };
      this.store.save(this.settings);
    });

    this.boolRow(cx, 320, 'Reduced motion', this.settings.reducedMotion, (v) => {
      this.settings = { ...this.settings, reducedMotion: v };
      this.store.save(this.settings);
    });

    const back = this.add
      .text(cx, GAME_HEIGHT - 60, '[ back ]', {
        fontFamily: 'monospace',
        fontSize: '16px',
        color: '#cbd5e1',
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    back.on('pointerdown', () => this.scene.start(SceneKeys.MainMenu));
  }

  private toggleRow<T>(
    x: number,
    y: number,
    label: string,
    options: { label: string; value: T }[],
    current: T,
    onSelect: (value: T) => void,
  ): void {
    this.add
      .text(x - 160, y, label, {
        fontFamily: 'monospace',
        fontSize: '14px',
        color: '#e2e8f0',
      })
      .setOrigin(0, 0.5);
    options.forEach((opt, idx) => {
      const bx = x + 40 + idx * 70;
      const colour = opt.value === current ? '#fde68a' : '#94a3b8';
      const t = this.add
        .text(bx, y, `[${opt.label}]`, {
          fontFamily: 'monospace',
          fontSize: '14px',
          color: colour,
        })
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true });
      t.on('pointerdown', () => {
        onSelect(opt.value);
        this.scene.restart();
      });
    });
  }

  private boolRow(
    x: number,
    y: number,
    label: string,
    current: boolean,
    onChange: (v: boolean) => void,
  ): void {
    this.add
      .text(x - 160, y, label, {
        fontFamily: 'monospace',
        fontSize: '14px',
        color: '#e2e8f0',
      })
      .setOrigin(0, 0.5);
    const t = this.add
      .text(x + 80, y, current ? '[ on ]' : '[ off ]', {
        fontFamily: 'monospace',
        fontSize: '14px',
        color: current ? '#4ade80' : '#94a3b8',
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    t.on('pointerdown', () => {
      onChange(!current);
      this.scene.restart();
    });
  }
}
