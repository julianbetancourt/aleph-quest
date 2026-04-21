export const SceneKeys = {
  Boot: 'BootScene',
  Preload: 'PreloadScene',
  MainMenu: 'MainMenuScene',
  World: 'WorldScene',
  UI: 'UIScene',
  ChapterComplete: 'ChapterCompleteScene',
} as const;

export type SceneKey = (typeof SceneKeys)[keyof typeof SceneKeys];
