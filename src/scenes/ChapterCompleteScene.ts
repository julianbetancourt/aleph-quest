import Phaser from 'phaser';
import { SceneKeys } from '@/constants/scenes';
import { GAME_WIDTH, GAME_HEIGHT } from '@/config';
import { ChapterRegistry } from '@/systems/ChapterRegistry';
import { SaveSystem } from '@/systems/SaveSystem';

export interface ChapterCompleteData {
  chapterId: string;
  nextId: string | null;
}

export class ChapterCompleteScene extends Phaser.Scene {
  constructor() {
    super(SceneKeys.ChapterComplete);
  }

  create(data: ChapterCompleteData): void {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;
    const chapterRegistry = this.game.registry.get('chapters') as ChapterRegistry;
    const chapter = chapterRegistry.get(data.chapterId);
    const next = data.nextId ? chapterRegistry.get(data.nextId) : null;

    this.add.rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, 0x0f172a);

    this.add
      .text(cx, cy - 120, `Chapter complete: ${chapter?.title ?? data.chapterId}`, {
        fontFamily: 'monospace',
        fontSize: '28px',
        color: '#fde68a',
      })
      .setOrigin(0.5);

    if (data.nextId === null || !next) {
      this.add
        .text(cx, cy - 40, 'To Be Continued…', {
          fontFamily: 'monospace',
          fontSize: '36px',
          color: '#e2e8f0',
          fontStyle: 'italic',
        })
        .setOrigin(0.5);

      this.add
        .text(cx, cy + 20, 'Next: Chapter 3 — The Board Meeting', {
          fontFamily: 'monospace',
          fontSize: '16px',
          color: '#cbd5e1',
        })
        .setOrigin(0.5);

      this.add
        .text(cx, cy + 56, 'Engineered to drop in without a single line of engine code changing.', {
          fontFamily: 'monospace',
          fontSize: '12px',
          color: '#64748b',
          fontStyle: 'italic',
        })
        .setOrigin(0.5);
    } else {
      const nextId = data.nextId;
      const btn = this.add
        .text(cx, cy + 40, `Continue › ${next.title}`, {
          fontFamily: 'monospace',
          fontSize: '20px',
          color: '#fde68a',
          backgroundColor: '#1e293b',
          padding: { x: 20, y: 10 },
        })
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true });
      btn.on('pointerdown', () => {
        const save = new SaveSystem();
        const state = save.load();
        save.save({ ...state, currentChapter: nextId });
        this.scene.stop(SceneKeys.UI);
        this.scene.start(SceneKeys.World, { chapterId: nextId });
        this.scene.launch(SceneKeys.UI);
      });
    }

    const menuBtn = this.add
      .text(cx, GAME_HEIGHT - 60, '[ back to main menu ]', {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: '#94a3b8',
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    menuBtn.on('pointerdown', () => {
      this.scene.stop(SceneKeys.UI);
      this.scene.start(SceneKeys.MainMenu);
    });
  }
}
