import Phaser from 'phaser';
import { SceneKeys } from '@/constants/scenes';
import { EventNames } from '@/constants/events';
import { EventBus } from '@/systems/EventBus';
import { DialogueSystem } from '@/systems/DialogueSystem';
import { GlossarySystem } from '@/systems/GlossarySystem';
import { HUDSystem } from '@/systems/HUDSystem';
import { SaveSystem } from '@/systems/SaveSystem';
import { ChapterRegistry } from '@/systems/ChapterRegistry';
import { DialogueBox } from '@/ui/DialogueBox';
import { GlossaryPopup } from '@/ui/GlossaryPopup';
import { HUDBar } from '@/ui/HUDBar';
import { Sphere, type SphereLevel } from '@/ui/Sphere';
import { GLOSSARY } from '@/content/glossary';
import type { DialogueTree } from '@/content/schema';

export class UIScene extends Phaser.Scene {
  private bus!: EventBus;
  private save!: SaveSystem;
  private chapterRegistry!: ChapterRegistry;
  private glossary!: GlossarySystem;
  private hud!: HUDSystem;

  private dialogueBox!: DialogueBox;
  private glossaryPopup!: GlossaryPopup;
  private hudBar!: HUDBar;
  private sphere!: Sphere;

  private activeDialogue: DialogueSystem | null = null;
  private activeTreeId: string | null = null;

  constructor() {
    super(SceneKeys.UI);
  }

  create(): void {
    this.bus = this.game.registry.get('eventBus') as EventBus;
    this.chapterRegistry = this.game.registry.get('chapters') as ChapterRegistry;
    this.save = new SaveSystem();

    const state = this.save.load();
    this.glossary = new GlossarySystem(GLOSSARY);
    this.glossary.restore(state.learnedTerms);
    this.hud = new HUDSystem(state.hud);

    this.hudBar = new HUDBar(this);
    this.sphere = new Sphere(this);
    this.dialogueBox = new DialogueBox(this);
    this.glossaryPopup = new GlossaryPopup(this);

    this.hudBar.update(this.hud.state());
    this.sphere.setLevel(state.sphereLevel as SphereLevel);

    this.sphere.on('pointerdown', () => this.openAlephViewer());

    this.wireEvents();
  }

  private wireEvents(): void {
    this.bus.on(EventNames.DialogueStart, (p) => this.startDialogue(p.treeId));
    this.bus.on(EventNames.GlossaryTerm, (p) => this.showTerm(p.term));
    this.bus.on(EventNames.HudUpdate, (p) => {
      const next = this.hud.apply(p);
      this.hudBar.update(next);
      this.save.save({ ...this.save.load(), hud: next });
    });
    this.bus.on(EventNames.SphereBrighten, (p) => {
      this.sphere.setLevel(p.level);
      const state = this.save.load();
      this.save.save({ ...state, sphereLevel: p.level });
    });
  }

  private startDialogue(treeId: string): void {
    const chapterId = this.save.load().currentChapter;
    const chapter = this.chapterRegistry.get(chapterId);
    const tree: DialogueTree | undefined = chapter?.dialogues[treeId];
    if (!tree) {
      console.warn(`UIScene: dialogue tree "${treeId}" not found in chapter "${chapterId}"`);
      return;
    }
    this.activeDialogue = new DialogueSystem(tree);
    this.activeTreeId = treeId;
    this.renderCurrent();
  }

  private renderCurrent(): void {
    if (!this.activeDialogue) return;
    const node = this.activeDialogue.current();
    this.dialogueBox.show(
      node,
      (choiceId) => this.onChoice(choiceId),
      () => this.onAdvance(),
      (termId) => this.showTerm(termId),
    );
    const teaches = node.teaches ?? [];
    for (const termId of teaches) this.learnTerm(termId);
  }

  private onChoice(choiceId: string): void {
    if (!this.activeDialogue) return;
    const result = this.activeDialogue.choose(choiceId);
    if (result.kind === 'end') {
      for (const effect of result.effects) {
        if (effect.kind === 'teach') this.learnTerm(effect.term);
        if (effect.kind === 'morale') {
          this.bus.emit(EventNames.HudUpdate, {
            morale: this.hud.state().morale + effect.delta,
          });
        }
      }
      this.endDialogue();
    } else {
      this.renderCurrent();
    }
  }

  private onAdvance(): void {
    if (!this.activeDialogue) return;
    const result = this.activeDialogue.advance();
    if (result.kind === 'end') this.endDialogue();
    else this.renderCurrent();
  }

  private endDialogue(): void {
    this.dialogueBox.hide();
    const treeId = this.activeTreeId ?? '';
    this.activeDialogue = null;
    this.activeTreeId = null;
    this.bus.emit(EventNames.DialogueEnd, { treeId, outcome: 'completed' });
  }

  private showTerm(termId: string): void {
    const entry = this.glossary.lookup(termId);
    if (!entry) return;
    this.glossaryPopup.show(entry);
    this.learnTerm(termId);
  }

  private learnTerm(termId: string): void {
    const newly = this.glossary.learn(termId);
    if (!newly) return;
    this.bus.emit(EventNames.GlossaryLearned, { term: termId });
    const state = this.save.load();
    this.save.save({ ...state, learnedTerms: this.glossary.learnedIds() });
    this.sphere.brightenBlip();
  }

  private openAlephViewer(): void {
    const learned = this.glossary.learnedIds().length;
    const total = this.glossary.allEntries().length;
    const viewer = this.add
      .text(480, 270, `Aleph Viewer\n\n${learned} / ${total} terms learned`, {
        fontFamily: 'monospace',
        fontSize: '18px',
        color: '#fde68a',
        align: 'center',
        backgroundColor: '#0f172a',
        padding: { x: 20, y: 14 },
      })
      .setOrigin(0.5)
      .setDepth(3000)
      .setInteractive();
    viewer.on('pointerdown', () => viewer.destroy());
  }
}
