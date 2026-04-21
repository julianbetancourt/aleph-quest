import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '@/config';
import type { GlossaryEntry } from '@/content/schema';

export class GlossaryPopup extends Phaser.GameObjects.Container {
  private readonly panel: Phaser.GameObjects.Rectangle;
  private readonly titleText: Phaser.GameObjects.Text;
  private readonly defText: Phaser.GameObjects.Text;
  private readonly soWhatText: Phaser.GameObjects.Text;
  private readonly closeBtn: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene) {
    super(scene, 0, 0);
    scene.add.existing(this);

    const w = 420;
    const h = 220;
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;

    const overlay = scene.add
      .rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.5)
      .setInteractive();

    this.panel = scene.add
      .rectangle(cx, cy, w, h, 0xfef3c7)
      .setStrokeStyle(3, 0xb45309);

    this.titleText = scene.add
      .text(cx, cy - h / 2 + 24, '', {
        fontFamily: 'monospace',
        fontSize: '20px',
        color: '#451a03',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0);

    this.defText = scene.add
      .text(cx - w / 2 + 16, cy - h / 2 + 60, '', {
        fontFamily: 'monospace',
        fontSize: '14px',
        color: '#1e293b',
        wordWrap: { width: w - 32 },
        lineSpacing: 4,
      });

    this.soWhatText = scene.add
      .text(cx - w / 2 + 16, cy + 20, '', {
        fontFamily: 'monospace',
        fontSize: '13px',
        color: '#78350f',
        fontStyle: 'italic',
        wordWrap: { width: w - 32 },
        lineSpacing: 3,
      });

    this.closeBtn = scene.add
      .text(cx, cy + h / 2 - 20, '[ press space or click to close ]', {
        fontFamily: 'monospace',
        fontSize: '11px',
        color: '#92400e',
      })
      .setOrigin(0.5);

    this.add([overlay, this.panel, this.titleText, this.defText, this.soWhatText, this.closeBtn]);
    this.setDepth(2000);
    this.setVisible(false);

    overlay.on('pointerdown', () => this.hide());
  }

  show(entry: GlossaryEntry, onClose?: () => void): void {
    this.titleText.setText(entry.term);
    this.defText.setText(entry.definition);
    this.soWhatText.setText(`Why it matters: ${entry.soWhat}`);
    this.setVisible(true);
    const spaceKey = this.scene.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    spaceKey?.once('down', () => {
      this.hide();
      onClose?.();
    });
  }

  hide(): void {
    this.setVisible(false);
  }
}
