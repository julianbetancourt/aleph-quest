import Phaser from 'phaser';
import { buildGameConfig } from './config';
import { BootScene } from './scenes/BootScene';
import { PreloadScene } from './scenes/PreloadScene';
import { MainMenuScene } from './scenes/MainMenuScene';
import { WorldScene } from './scenes/WorldScene';
import { UIScene } from './scenes/UIScene';
import { ChapterCompleteScene } from './scenes/ChapterCompleteScene';
import { OptionsScene } from './scenes/OptionsScene';
import { EventBus } from './systems/EventBus';
import { ChapterRegistry } from './systems/ChapterRegistry';
import { CHAPTERS } from './content/chapters';

const scenes: Phaser.Types.Scenes.SceneType[] = [
  BootScene,
  PreloadScene,
  MainMenuScene,
  OptionsScene,
  WorldScene,
  UIScene,
  ChapterCompleteScene,
];

const game = new Phaser.Game(buildGameConfig(scenes));
game.registry.set('eventBus', new EventBus());
game.registry.set('chapters', new ChapterRegistry(CHAPTERS));
