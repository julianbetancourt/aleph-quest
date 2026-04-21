import Phaser from 'phaser';
import { GAME_WIDTH } from '@/config';
import { prefersReducedMotion } from './textStyle';

export type SphereLevel = 0 | 1 | 2 | 3 | 4 | 5;

const RADIUS_PER_LEVEL: Record<SphereLevel, number> = {
  0: 5,
  1: 7,
  2: 9,
  3: 11,
  4: 13,
  5: 16,
};

const ALPHA_PER_LEVEL: Record<SphereLevel, number> = {
  0: 0.45,
  1: 0.7,
  2: 0.85,
  3: 0.92,
  4: 1,
  5: 1,
};

export class Sphere extends Phaser.GameObjects.Container {
  private readonly glow: Phaser.GameObjects.Arc;
  private readonly core: Phaser.GameObjects.Arc;
  private level: SphereLevel = 0;
  private pulseTween: Phaser.Tweens.Tween | null = null;

  constructor(scene: Phaser.Scene) {
    super(scene, GAME_WIDTH - 36, 56);
    scene.add.existing(this);

    this.glow = scene.add.circle(0, 0, 18, 0xfde68a, 0.2);
    this.core = scene.add.circle(0, 0, 5, 0xfef3c7, 0.5);

    this.add([this.glow, this.core]);
    this.setDepth(950);
    this.setInteractive(
      new Phaser.Geom.Circle(0, 0, 20),
      Phaser.Geom.Circle.Contains,
    );
  }

  setLevel(level: SphereLevel): void {
    this.level = level;
    const radius = RADIUS_PER_LEVEL[level];
    const alpha = ALPHA_PER_LEVEL[level];
    this.core.setRadius(radius);
    this.core.setAlpha(alpha);
    this.glow.setRadius(radius * 2.5);
    this.glow.setAlpha(alpha * 0.3);

    this.pulseTween?.stop();
    if (level >= 2 && !prefersReducedMotion()) {
      this.pulseTween = this.scene.tweens.add({
        targets: this.core,
        scale: { from: 1, to: 1.1 },
        duration: 2000,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.inOut',
      });
    }
  }

  brightenBlip(): void {
    this.scene.tweens.add({
      targets: this.glow,
      alpha: ALPHA_PER_LEVEL[this.level] * 0.6,
      duration: 180,
      yoyo: true,
    });
  }

  currentLevel(): SphereLevel {
    return this.level;
  }
}
