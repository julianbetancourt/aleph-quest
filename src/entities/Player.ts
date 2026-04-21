import Phaser from 'phaser';
import { AssetKeys } from '@/constants/assets';

const SPEED = 110; // px/s at world scale 1

export type Direction = 'up' | 'down' | 'left' | 'right';

export class Player extends Phaser.Physics.Arcade.Sprite {
  private facing: Direction = 'down';
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private movementLocked = false;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, AssetKeys.Sprite.Player, 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setCollideWorldBounds(true);
    this.setSize(12, 12);
    this.setOffset(2, 4);

    if (scene.input.keyboard) {
      this.cursors = scene.input.keyboard.createCursorKeys();
    }
  }

  override update(): void {
    if (this.movementLocked || !this.cursors) {
      this.setVelocity(0, 0);
      return;
    }
    let vx = 0;
    let vy = 0;
    if (this.cursors.left.isDown) {
      vx = -SPEED;
      this.facing = 'left';
    } else if (this.cursors.right.isDown) {
      vx = SPEED;
      this.facing = 'right';
    }
    if (this.cursors.up.isDown) {
      vy = -SPEED;
      this.facing = 'up';
    } else if (this.cursors.down.isDown) {
      vy = SPEED;
      this.facing = 'down';
    }
    this.setVelocity(vx, vy);
  }

  lockMovement(): void {
    this.movementLocked = true;
    this.setVelocity(0, 0);
  }

  unlockMovement(): void {
    this.movementLocked = false;
  }

  getFacing(): Direction {
    return this.facing;
  }
}
