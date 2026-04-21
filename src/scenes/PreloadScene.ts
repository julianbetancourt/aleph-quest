import Phaser from 'phaser';
import { SceneKeys } from '@/constants/scenes';
import { GAME_WIDTH, GAME_HEIGHT } from '@/config';

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super(SceneKeys.Preload);
  }

  preload(): void {
    this.drawProgressBar();

    // Asset loading registered in later tasks. For now: nothing to load.
    // Phaser fires 'complete' immediately when queue is empty.
    this.load.on('complete', () => {
      this.scene.start(SceneKeys.MainMenu);
    });

    if (this.load.list.size === 0) {
      // Trigger advance on next tick to respect lifecycle.
      this.time.delayedCall(100, () => this.scene.start(SceneKeys.MainMenu));
    }
  }

  private drawProgressBar(): void {
    const centerX = GAME_WIDTH / 2;
    const centerY = GAME_HEIGHT / 2;
    const barWidth = 320;
    const barHeight = 18;

    const frame = this.add.rectangle(centerX, centerY, barWidth + 4, barHeight + 4, 0x475569);
    frame.setStrokeStyle(1, 0x94a3b8);
    const fill = this.add.rectangle(
      centerX - barWidth / 2,
      centerY,
      0,
      barHeight,
      0xfde68a,
    );
    fill.setOrigin(0, 0.5);

    this.add
      .text(centerX, centerY - 40, 'Loading the Aleph…', {
        fontFamily: 'monospace',
        fontSize: '14px',
        color: '#e2e8f0',
      })
      .setOrigin(0.5);

    this.load.on('progress', (p: number) => {
      fill.width = barWidth * p;
    });

    // silence unused var warning
    void frame;
  }
}
