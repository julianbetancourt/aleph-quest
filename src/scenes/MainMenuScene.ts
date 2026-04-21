import Phaser from 'phaser';
import { SceneKeys } from '@/constants/scenes';
import { GAME_WIDTH, GAME_HEIGHT } from '@/config';
import { SaveSystem } from '@/systems/SaveSystem';

export class MainMenuScene extends Phaser.Scene {
  private save = new SaveSystem();

  constructor() {
    super(SceneKeys.MainMenu);
  }

  create(): void {
    const cx = GAME_WIDTH / 2;

    this.add
      .text(cx, 120, 'ALEPH', {
        fontFamily: 'monospace',
        fontSize: '64px',
        color: '#fde68a',
      })
      .setOrigin(0.5);

    this.add
      .text(cx, 190, 'An onboarding story', {
        fontFamily: 'monospace',
        fontSize: '16px',
        color: '#cbd5e1',
      })
      .setOrigin(0.5);

    const state = this.save.load();
    const hasProgress = state.sphereLevel > 0 || state.learnedTerms.length > 0;

    this.menuButton(cx, 300, hasProgress ? 'Continue' : 'New Game', () => {
      this.scene.start(SceneKeys.World, { chapterId: state.currentChapter });
      this.scene.launch(SceneKeys.UI);
    });

    if (hasProgress) {
      this.menuButton(cx, 350, 'New Game (reset save)', () => {
        this.save.reset();
        this.scene.restart();
      });
    }

    this.menuButton(cx, 400, 'Options', () => {
      // Options UI is a Task 38 concern — no-op for now.
    });

    this.add
      .text(cx, GAME_HEIGHT - 24, 'Arrow keys move · Space interacts · Esc opens menu', {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: '#64748b',
      })
      .setOrigin(0.5);
  }

  private menuButton(
    x: number,
    y: number,
    label: string,
    onClick: () => void,
  ): Phaser.GameObjects.Text {
    const text = this.add
      .text(x, y, label, {
        fontFamily: 'monospace',
        fontSize: '20px',
        color: '#e2e8f0',
        backgroundColor: '#1e293b',
        padding: { x: 20, y: 10 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    text.on('pointerover', () => text.setColor('#fde68a'));
    text.on('pointerout', () => text.setColor('#e2e8f0'));
    text.on('pointerdown', onClick);

    return text;
  }
}
