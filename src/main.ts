import Phaser from 'phaser';
import { buildGameConfig } from './config';
import { BootScene } from './scenes/BootScene';
import { PreloadScene } from './scenes/PreloadScene';

const scenes: Phaser.Types.Scenes.SceneType[] = [BootScene, PreloadScene];

void new Phaser.Game(buildGameConfig(scenes));
