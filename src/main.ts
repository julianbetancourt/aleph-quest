import Phaser from 'phaser';
import { buildGameConfig } from './config';

// Scenes are imported and registered in Task 17 onwards.
const scenes: Phaser.Types.Scenes.SceneType[] = [];

void new Phaser.Game(buildGameConfig(scenes));
