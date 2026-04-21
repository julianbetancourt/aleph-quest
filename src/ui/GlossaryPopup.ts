import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '@/config';
import type { GlossaryEntry } from '@/content/schema';
import { textStyle } from './textStyle';

export type GlossaryPopupCloseHandler = () => void;

export class GlossaryPopup extends Phaser.GameObjects.Container {
  private readonly overlay: Phaser.GameObjects.Rectangle;
  private readonly headerBar: Phaser.GameObjects.Rectangle;
  private readonly headerLabel: Phaser.GameObjects.Text;
  private readonly titleText: Phaser.GameObjects.Text;
  private readonly defText: Phaser.GameObjects.Text;
  private readonly soWhatLabel: Phaser.GameObjects.Text;
  private readonly soWhatText: Phaser.GameObjects.Text;
  private readonly closeHint: Phaser.GameObjects.Text;
  private currentCloseHandler: GlossaryPopupCloseHandler | null = null;

  constructor(scene: Phaser.Scene) {
    super(scene, 0, 0);
    scene.add.existing(this);

    const w = 560;
    const h = 320;
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;

    this.overlay = scene.add
      .rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.7)
      .setInteractive();

    const panel = scene.add
      .rectangle(cx, cy, w, h, 0xfef3c7)
      .setStrokeStyle(4, 0xf59e0b);

    const headerHeight = 44;
    this.headerBar = scene.add.rectangle(cx, cy - h / 2 + headerHeight / 2, w, headerHeight, 0xf59e0b);

    this.headerLabel = scene.add
      .text(
        cx,
        cy - h / 2 + headerHeight / 2,
        'NEW TERM LEARNED',
        textStyle(14, {
          color: '#451a03',
          fontStyle: 'bold',
        }),
      )
      .setOrigin(0.5);

    this.titleText = scene.add
      .text(cx, cy - h / 2 + headerHeight + 20, '', textStyle(26, { color: '#0f172a', fontStyle: 'bold' }))
      .setOrigin(0.5, 0);

    this.defText = scene.add.text(
      cx - w / 2 + 24,
      cy - h / 2 + headerHeight + 70,
      '',
      textStyle(15, { color: '#1e293b', wordWrap: { width: w - 48 }, lineSpacing: 5 }),
    );

    this.soWhatLabel = scene.add
      .text(cx - w / 2 + 24, cy + 30, 'Why it matters:', textStyle(11, { color: '#92400e', fontStyle: 'bold' }));

    this.soWhatText = scene.add.text(
      cx - w / 2 + 24,
      cy + 48,
      '',
      textStyle(13, {
        color: '#78350f',
        fontStyle: 'italic',
        wordWrap: { width: w - 48 },
        lineSpacing: 3,
      }),
    );

    this.closeHint = scene.add
      .text(cx, cy + h / 2 - 20, '▼ space or click to continue', textStyle(12, { color: '#b45309', fontStyle: 'bold' }))
      .setOrigin(0.5);

    this.add([
      this.overlay,
      panel,
      this.headerBar,
      this.headerLabel,
      this.titleText,
      this.defText,
      this.soWhatLabel,
      this.soWhatText,
      this.closeHint,
    ]);
    this.setDepth(2000);
    this.setVisible(false);

    this.overlay.on('pointerdown', () => this.triggerClose());
  }

  show(entry: GlossaryEntry, onClose: GlossaryPopupCloseHandler): void {
    this.titleText.setText(entry.term);
    this.defText.setText(entry.definition);
    this.soWhatText.setText(entry.soWhat);
    this.currentCloseHandler = onClose;
    this.setVisible(true);
  }

  hide(): void {
    this.setVisible(false);
    this.currentCloseHandler = null;
  }

  private triggerClose(): void {
    if (!this.visible) return;
    const handler = this.currentCloseHandler;
    this.hide();
    handler?.();
  }
}
