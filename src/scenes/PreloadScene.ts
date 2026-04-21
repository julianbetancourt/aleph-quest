import Phaser from 'phaser';
import { SceneKeys } from '@/constants/scenes';
import { AssetKeys } from '@/constants/assets';
import { GAME_WIDTH, GAME_HEIGHT } from '@/config';

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super(SceneKeys.Preload);
  }

  preload(): void {
    this.drawProgressBar();

    // Placeholder sprite textures generated programmatically.  Real art
    // ships when Plan Tasks 31 + 32 land (manual tilemap authoring in Tiled).
    // Until then the game is fully playable on coloured placeholders.
    this.load.on('complete', () => {
      this.generatePlaceholderSprites();
      this.scene.start(SceneKeys.MainMenu);
    });

    if (this.load.list.size === 0) {
      this.time.delayedCall(100, () => {
        this.generatePlaceholderSprites();
        this.scene.start(SceneKeys.MainMenu);
      });
    }
  }

  private drawProgressBar(): void {
    const centerX = GAME_WIDTH / 2;
    const centerY = GAME_HEIGHT / 2;
    const barWidth = 320;
    const barHeight = 18;

    const frame = this.add.rectangle(centerX, centerY, barWidth + 4, barHeight + 4, 0x475569);
    frame.setStrokeStyle(1, 0x94a3b8);
    const fill = this.add.rectangle(
      centerX - barWidth / 2,
      centerY,
      0,
      barHeight,
      0xfde68a,
    );
    fill.setOrigin(0, 0.5);

    this.add
      .text(centerX, centerY - 40, 'Loading the Aleph…', {
        fontFamily: 'monospace',
        fontSize: '14px',
        color: '#e2e8f0',
      })
      .setOrigin(0.5);

    this.load.on('progress', (p: number) => {
      fill.width = barWidth * p;
    });

    void frame;
  }

  private generatePlaceholderSprites(): void {
    const palette: Record<string, number> = {
      [AssetKeys.Sprite.Player]: 0x4f46e5,
      [AssetKeys.Sprite.Mia]: 0xc084fc,
      [AssetKeys.Sprite.Rafa]: 0xb45309,
      [AssetKeys.Sprite.Nora]: 0xdc2626,
      [AssetKeys.Sprite.Ana]: 0x64748b,
    };
    const g = this.add.graphics();
    for (const [key, colour] of Object.entries(palette)) {
      if (this.textures.exists(key)) continue;
      g.clear();
      g.fillStyle(colour, 1);
      g.fillRect(0, 0, 16, 16);
      g.fillStyle(0x1e293b, 1);
      g.fillRect(4, 2, 8, 6); // head/helmet strip
      g.generateTexture(key, 16, 16);
    }
    g.destroy();
  }
}
