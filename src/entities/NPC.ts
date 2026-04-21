import Phaser from 'phaser';

export class NPC extends Phaser.Physics.Arcade.Sprite {
  readonly characterId: string;
  readonly dialogueTreeId: string;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    spriteKey: string,
    characterId: string,
    dialogueTreeId: string,
  ) {
    super(scene, x, y, spriteKey, 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setImmovable(true);
    (this.body as Phaser.Physics.Arcade.Body).setSize(14, 14);
    (this.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
    this.characterId = characterId;
    this.dialogueTreeId = dialogueTreeId;
  }
}
