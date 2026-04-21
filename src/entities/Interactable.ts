import Phaser from 'phaser';

export interface InteractableConfig {
  id: string;
  dialogueTreeId: string | null;
  teachesTerm: string | null;
  label?: string;
}

export class Interactable extends Phaser.GameObjects.Zone {
  readonly interactableId: string;
  readonly dialogueTreeId: string | null;
  readonly teachesTerm: string | null;
  readonly label: string | undefined;
  private indicator: Phaser.GameObjects.Arc | null = null;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    width: number,
    height: number,
    config: InteractableConfig,
  ) {
    super(scene, x, y, width, height);
    scene.add.existing(this);
    scene.physics.world.enable(this);
    (this.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
    (this.body as Phaser.Physics.Arcade.Body).setImmovable(true);

    this.interactableId = config.id;
    this.dialogueTreeId = config.dialogueTreeId;
    this.teachesTerm = config.teachesTerm;
    this.label = config.label;
  }

  showIndicator(): void {
    if (this.indicator) return;
    this.indicator = this.scene.add
      .circle(this.x, this.y - this.height / 2 - 10, 4, 0xfde68a)
      .setAlpha(0.9);
    this.scene.tweens.add({
      targets: this.indicator,
      scale: { from: 1, to: 1.4 },
      alpha: { from: 0.9, to: 0.4 },
      duration: 600,
      yoyo: true,
      repeat: -1,
    });
  }

  hideIndicator(): void {
    this.indicator?.destroy();
    this.indicator = null;
  }
}
