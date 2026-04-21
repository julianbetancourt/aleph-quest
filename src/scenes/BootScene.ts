import Phaser from 'phaser';
import { SceneKeys } from '@/constants/scenes';

export class BootScene extends Phaser.Scene {
  constructor() {
    super(SceneKeys.Boot);
  }

  preload(): void {
    // Minimal progress-bar assets would load here; skipped for MVP.
  }

  create(): void {
    this.scene.start(SceneKeys.Preload);
  }
}
