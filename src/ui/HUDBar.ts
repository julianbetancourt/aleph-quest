import Phaser from 'phaser';
import { GAME_WIDTH } from '@/config';
import type { HUDState } from '@/constants/events';
import { textStyle } from './textStyle';

export class HUDBar extends Phaser.GameObjects.Container {
  private readonly bg: Phaser.GameObjects.Rectangle;
  private readonly monthText: Phaser.GameObjects.Text;
  private readonly runwayText: Phaser.GameObjects.Text;
  private readonly moraleText: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene) {
    super(scene, 0, 0);
    scene.add.existing(this);

    this.bg = scene.add
      .rectangle(GAME_WIDTH / 2, 16, GAME_WIDTH - 32, 28, 0x0f172a, 0.85)
      .setStrokeStyle(1, 0x334155);

    this.monthText = scene.add.text(24, 8, 'Month 1', textStyle(14, { color: '#e2e8f0' }));
    this.runwayText = scene.add.text(160, 8, 'Runway: --', textStyle(14, { color: '#e2e8f0' }));
    this.moraleText = scene.add.text(320, 8, 'Morale: ♥♥♥♥♥', textStyle(14, { color: '#e2e8f0' }));

    this.add([this.bg, this.monthText, this.runwayText, this.moraleText]);
    this.setDepth(900);
  }

  override update(state: HUDState): void {
    this.monthText.setText(`Month ${state.month}`);
    this.runwayText.setText(
      state.runwayMonths > 0 ? `Runway: ${state.runwayMonths} mo` : 'Runway: —',
    );
    const hearts = '♥'.repeat(Math.max(0, Math.min(10, state.morale)));
    const voids = '·'.repeat(10 - hearts.length);
    this.moraleText.setText(`Morale: ${hearts}${voids}`);
  }
}
