import Phaser from 'phaser';
import { SceneKeys } from '@/constants/scenes';
import { EventNames } from '@/constants/events';
import { EventBus } from '@/systems/EventBus';
import { Player } from '@/entities/Player';
import { NPC } from '@/entities/NPC';
import { Interactable } from '@/entities/Interactable';
import { ChapterRegistry } from '@/systems/ChapterRegistry';
import type { Chapter } from '@/content/schema';
import { getCharacter } from '@/content/characters';
import { WORLD_SCALE } from '@/config';
import { SaveSystem } from '@/systems/SaveSystem';

export interface WorldSceneData {
  chapterId: string;
}

export class WorldScene extends Phaser.Scene {
  private bus!: EventBus;
  private chapterRegistry!: ChapterRegistry;
  private currentChapter!: Chapter;
  private player!: Player;
  private npcs: NPC[] = [];
  private interactables: Interactable[] = [];
  private spaceKey!: Phaser.Input.Keyboard.Key;
  private chapterEnded = false;
  private dialogueActive = false;

  constructor() {
    super(SceneKeys.World);
  }

  init(data: WorldSceneData): void {
    this.bus = this.game.registry.get('eventBus') as EventBus;
    this.chapterRegistry = this.game.registry.get('chapters') as ChapterRegistry;
    const chapter = this.chapterRegistry.get(data.chapterId);
    if (!chapter) throw new Error(`WorldScene: unknown chapter "${data.chapterId}"`);
    this.currentChapter = chapter;
  }

  create(): void {
    this.npcs = [];
    this.interactables = [];
    this.chapterEnded = false;
    this.dialogueActive = false;

    this.buildTilemap();
    this.spawnPlayer();
    this.spawnNPCs();
    this.spawnInteractables();

    if (this.input.keyboard) {
      this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
      this.spaceKey.on('down', () => this.handleInteract());
    }

    this.bus.on(EventNames.DialogueStart, () => {
      this.dialogueActive = true;
    });

    this.bus.on(EventNames.DialogueEnd, (p) => {
      this.dialogueActive = false;
      this.player.unlockMovement();
      this.handleDialogueEnd(p.treeId);
    });

    this.cameras.main.setZoom(WORLD_SCALE);
    this.cameras.main.startFollow(this.player, true);
  }

  override update(): void {
    this.player.update();
    this.updateIndicators();
  }

  private buildTilemap(): void {
    // Phase I / J: load actual .tmj via this.make.tilemap({ key: chapter.tilemapKey })
    // For now: paint a solid background so WorldScene boots even before maps exist.
    this.add.rectangle(0, 0, 2000, 2000, 0xd4a373).setOrigin(0);
  }

  private spawnPlayer(): void {
    this.player = new Player(this, 200, 200);
  }

  private spawnNPCs(): void {
    for (const spawn of this.currentChapter.npcs) {
      const character = getCharacter(spawn.characterId);
      if (!character) continue;
      const npc = new NPC(
        this,
        spawn.x,
        spawn.y,
        character.spriteKey,
        character.id,
        spawn.dialogueTreeId,
      );
      this.npcs.push(npc);
    }
  }

  private spawnInteractables(): void {
    for (const def of this.currentChapter.interactables) {
      const config = {
        id: def.id,
        dialogueTreeId: def.dialogueTreeId,
        teachesTerm: def.teachesTerm,
        ...(def.label !== undefined && { label: def.label }),
      };
      const zone = new Interactable(this, def.x, def.y, def.width, def.height, config);
      this.interactables.push(zone);
    }
  }

  private updateIndicators(): void {
    for (const zone of this.interactables) {
      const near = this.isNearZone(zone);
      if (near) zone.showIndicator();
      else zone.hideIndicator();
    }
  }

  private isNearZone(zone: Interactable): boolean {
    const halfW = zone.width / 2 + 20;
    const halfH = zone.height / 2 + 20;
    return (
      Math.abs(this.player.x - zone.x) < halfW && Math.abs(this.player.y - zone.y) < halfH
    );
  }

  private handleDialogueEnd(treeId: string): void {
    if (treeId !== 'chapter_end' || this.chapterEnded) return;
    this.chapterEnded = true;

    this.bus.emit(EventNames.SphereBrighten, {
      level: this.currentChapter.sphereLevel,
    });

    const save = new SaveSystem();
    const state = save.load();
    save.save({
      ...state,
      currentChapter: this.currentChapter.nextChapterId ?? this.currentChapter.id,
      sphereLevel: Math.max(state.sphereLevel, this.currentChapter.sphereLevel),
    });

    this.time.delayedCall(800, () => {
      this.scene.stop(SceneKeys.UI);
      this.scene.start(SceneKeys.ChapterComplete, {
        chapterId: this.currentChapter.id,
        nextId: this.currentChapter.nextChapterId,
      });
    });
  }

  private handleInteract(): void {
    if (this.dialogueActive) return;
    const npcInRange = this.npcs.find(
      (n) => Phaser.Math.Distance.BetweenPoints(this.player, n) < 36,
    );
    if (npcInRange) {
      const tree = this.currentChapter.dialogues[npcInRange.dialogueTreeId];
      if (!tree) return;
      this.player.lockMovement();
      this.bus.emit(EventNames.DialogueStart, {
        treeId: npcInRange.dialogueTreeId,
        speakerId: npcInRange.characterId,
      });
      return;
    }
    const zoneInRange = this.interactables.find((z) => this.isNearZone(z));
    if (zoneInRange) {
      if (zoneInRange.dialogueTreeId) {
        this.player.lockMovement();
        this.bus.emit(EventNames.DialogueStart, {
          treeId: zoneInRange.dialogueTreeId,
          speakerId: 'player',
        });
      } else if (zoneInRange.teachesTerm) {
        this.bus.emit(EventNames.GlossaryTerm, { term: zoneInRange.teachesTerm });
      }
    }
  }
}
