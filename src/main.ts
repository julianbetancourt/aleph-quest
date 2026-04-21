import Phaser from 'phaser';
import { buildGameConfig } from './config';
import { BootScene } from './scenes/BootScene';
import { PreloadScene } from './scenes/PreloadScene';
import { MainMenuScene } from './scenes/MainMenuScene';

const scenes: Phaser.Types.Scenes.SceneType[] = [BootScene, PreloadScene, MainMenuScene];

void new Phaser.Game(buildGameConfig(scenes));
