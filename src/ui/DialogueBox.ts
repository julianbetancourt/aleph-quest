import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '@/config';
import { getCharacter } from '@/content/characters';
import type { DialogueNode } from '@/content/schema';
import { textStyle } from './textStyle';

export interface DialogueBoxChoiceHandler {
  (choiceId: string): void;
}

export interface DialogueBoxAdvanceHandler {
  (): void;
}

export class DialogueBox extends Phaser.GameObjects.Container {
  private readonly bg: Phaser.GameObjects.Rectangle;
  private readonly nameText: Phaser.GameObjects.Text;
  private readonly bodyText: Phaser.GameObjects.Text;
  private choiceTexts: Phaser.GameObjects.Text[] = [];
  private advanceHint: Phaser.GameObjects.Text;
  private keyboardAdvance: Phaser.Input.Keyboard.Key | null = null;
  private keyboardChoice: Phaser.Input.Keyboard.Key[] = [];

  constructor(scene: Phaser.Scene) {
    super(scene, 0, 0);
    scene.add.existing(this);

    const boxHeight = 140;
    const boxY = GAME_HEIGHT - boxHeight - 16;

    this.bg = scene.add
      .rectangle(GAME_WIDTH / 2, boxY + boxHeight / 2, GAME_WIDTH - 32, boxHeight, 0x0f172a, 0.94)
      .setStrokeStyle(2, 0x6366f1);

    this.nameText = scene.add.text(32, boxY + 10, '', textStyle(16, { color: '#fde68a', fontStyle: 'bold' }));

    this.bodyText = scene.add.text(32, boxY + 36, '', textStyle(16, { color: '#e2e8f0', wordWrap: { width: GAME_WIDTH - 96 }, lineSpacing: 4 }));

    this.advanceHint = scene.add
      .text(GAME_WIDTH - 40, boxY + boxHeight - 20, '▼ space / click', textStyle(12, { color: '#fde68a' }))
      .setOrigin(1, 0.5);

    this.add([this.bg, this.nameText, this.bodyText, this.advanceHint]);
    this.setDepth(1000);
    this.setVisible(false);
  }

  show(
    node: DialogueNode,
    onChoice: DialogueBoxChoiceHandler,
    onAdvance: DialogueBoxAdvanceHandler,
    onTermClick: (termId: string) => void,
  ): void {
    this.setVisible(true);
    const speakerName = getCharacter(node.speaker)?.name ?? node.speaker;
    this.nameText.setText(speakerName);

    const plainText = node.text.replace(/\{\{term:([a-zA-Z0-9_]+)\}\}/g, (_, id) => `[${id.replace(/_/g, ' ')}]`);
    this.bodyText.setText(plainText);

    this.clearChoices();

    if (node.choices && node.choices.length > 0) {
      this.advanceHint.setVisible(false);
      const startY = this.bg.y + this.bg.height / 2 - 20 - node.choices.length * 22;
      node.choices.forEach((choice, idx) => {
        const y = startY + idx * 24;
        const label = `${idx + 1}. ${choice.label}`;
        const txt = this.scene.add
          .text(this.bg.x, y, label, textStyle(14, { color: '#cbd5e1', backgroundColor: '#1e293b', padding: { x: 10, y: 4 } }))
          .setOrigin(0.5, 0)
          .setInteractive({ useHandCursor: true });
        txt.on('pointerover', () => txt.setColor('#fde68a'));
        txt.on('pointerout', () => txt.setColor('#cbd5e1'));
        txt.on('pointerdown', () => onChoice(choice.id));
        this.choiceTexts.push(txt);
        this.add(txt);
      });

      // Number keys 1-9 select the matching choice.
      const keyboard = this.scene.input.keyboard;
      if (keyboard) {
        const digitCodes = [
          Phaser.Input.Keyboard.KeyCodes.ONE,
          Phaser.Input.Keyboard.KeyCodes.TWO,
          Phaser.Input.Keyboard.KeyCodes.THREE,
          Phaser.Input.Keyboard.KeyCodes.FOUR,
          Phaser.Input.Keyboard.KeyCodes.FIVE,
          Phaser.Input.Keyboard.KeyCodes.SIX,
          Phaser.Input.Keyboard.KeyCodes.SEVEN,
          Phaser.Input.Keyboard.KeyCodes.EIGHT,
          Phaser.Input.Keyboard.KeyCodes.NINE,
        ];
        node.choices.forEach((choice, idx) => {
          const code = digitCodes[idx];
          if (code === undefined) return;
          const key = keyboard.addKey(code);
          key.once('down', () => onChoice(choice.id));
          this.keyboardChoice.push(key);
        });
      }
    } else {
      this.advanceHint.setVisible(true);
      this.bg.setInteractive({ useHandCursor: true });
      this.bg.once('pointerdown', onAdvance);

      if (this.scene.input.keyboard) {
        this.keyboardAdvance = this.scene.input.keyboard.addKey(
          Phaser.Input.Keyboard.KeyCodes.SPACE,
        );
        this.keyboardAdvance.once('down', onAdvance);
      }
    }

    for (const match of node.text.matchAll(/\{\{term:([a-zA-Z0-9_]+)\}\}/g)) {
      const termId = match[1];
      if (termId) onTermClick(termId);
    }
  }

  hide(): void {
    this.setVisible(false);
    this.clearChoices();
  }

  private clearChoices(): void {
    for (const t of this.choiceTexts) t.destroy();
    this.choiceTexts = [];
    this.bg.removeInteractive();
    this.bg.off('pointerdown');
    if (this.keyboardAdvance) {
      this.keyboardAdvance.removeAllListeners();
      this.keyboardAdvance = null;
    }
    for (const key of this.keyboardChoice) {
      key.removeAllListeners();
    }
    this.keyboardChoice = [];
  }
}
