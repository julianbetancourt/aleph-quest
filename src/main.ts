import Phaser from 'phaser';
import { buildGameConfig } from './config';
import { BootScene } from './scenes/BootScene';

const scenes: Phaser.Types.Scenes.SceneType[] = [BootScene];

void new Phaser.Game(buildGameConfig(scenes));
