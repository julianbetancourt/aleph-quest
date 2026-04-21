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
import type { DialogueTree, Effect } from '@/content/schema';

const TERM_REGEX = /\{\{term:([a-zA-Z0-9_]+)\}\}/g;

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

  private teachQueue: string[] = [];
  private popupOpen = false;
  private pendingEndAfterTeaches = false;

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

    const keyboard = this.input.keyboard;
    if (keyboard) {
      const spaceKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
      spaceKey.on('down', () => this.handleAdvance());
    }

    this.wireEvents();
  }

  private wireEvents(): void {
    this.bus.on(EventNames.DialogueStart, (p) => this.startDialogue(p.treeId));
    this.bus.on(EventNames.GlossaryTerm, (p) => this.queueTermFromWorld(p.term));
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
    this.queueTeachesForNode(node.text, node.teaches);
    this.dialogueBox.show(
      node,
      (choiceId) => this.onChoice(choiceId),
      () => this.handleAdvance(),
      () => {
        // onTermClick is intentionally a no-op now — all teaching happens via the queue.
      },
    );
  }

  private onChoice(choiceId: string): void {
    if (!this.activeDialogue) return;
    const result = this.activeDialogue.choose(choiceId);
    if (result.kind === 'end') {
      this.applyNonTeachEffects(result.effects);
      this.queueTeachesFromEffects(result.effects);
      this.dialogueBox.hide();
      if (this.teachQueue.length > 0) {
        this.pendingEndAfterTeaches = true;
        this.showNextTeach();
      } else {
        this.endDialogue();
      }
    } else {
      this.renderCurrent();
    }
  }

  private handleAdvance(): void {
    // Popup currently open → close it, learn the term, show next or resume.
    if (this.popupOpen) {
      this.closePopupAndContinue();
      return;
    }
    // Popup not open, but teaches pending → show the next teach card.
    if (this.teachQueue.length > 0) {
      this.showNextTeach();
      return;
    }
    // Nothing pending, a dialogue is active → advance it.
    if (this.activeDialogue) {
      const result = this.activeDialogue.advance();
      if (result.kind === 'end') {
        this.applyNonTeachEffects(result.effects);
        this.queueTeachesFromEffects(result.effects);
        this.dialogueBox.hide();
        if (this.teachQueue.length > 0) {
          this.pendingEndAfterTeaches = true;
          this.showNextTeach();
        } else {
          this.endDialogue();
        }
      } else {
        this.renderCurrent();
      }
    }
  }

  private closePopupAndContinue(): void {
    const closed = this.teachQueue.shift();
    this.glossaryPopup.hide();
    this.popupOpen = false;
    if (closed) this.learnTerm(closed);

    if (this.teachQueue.length > 0) {
      this.showNextTeach();
      return;
    }

    if (this.pendingEndAfterTeaches) {
      this.pendingEndAfterTeaches = false;
      this.endDialogue();
    }
    // Otherwise we are back in the middle of a dialogue node — the user
    // presses space again to advance to the next node.
  }

  private showNextTeach(): void {
    const termId = this.teachQueue[0];
    if (termId === undefined) return;
    const entry = this.glossary.lookup(termId);
    if (!entry) {
      // Unknown term — drop it and try the next.
      this.teachQueue.shift();
      if (this.teachQueue.length > 0) this.showNextTeach();
      return;
    }
    this.popupOpen = true;
    this.glossaryPopup.show(entry, () => this.closePopupAndContinue());
  }

  private queueTeachesForNode(text: string, teaches: readonly string[] | undefined): void {
    const fromText: string[] = [];
    for (const match of text.matchAll(TERM_REGEX)) {
      const id = match[1];
      if (id) fromText.push(id);
    }
    const combined = [...new Set([...fromText, ...(teaches ?? [])])];
    const unseen = combined.filter((id) => !this.glossary.isLearned(id));
    // Append in case the player interrupted a node mid-queue.
    this.teachQueue.push(...unseen.filter((id) => !this.teachQueue.includes(id)));
  }

  private queueTeachesFromEffects(effects: readonly Effect[]): void {
    const terms = effects
      .filter((e): e is Extract<Effect, { kind: 'teach' }> => e.kind === 'teach')
      .map((e) => e.term)
      .filter((id) => !this.glossary.isLearned(id));
    for (const id of terms) {
      if (!this.teachQueue.includes(id)) this.teachQueue.push(id);
    }
  }

  private applyNonTeachEffects(effects: readonly Effect[]): void {
    for (const effect of effects) {
      if (effect.kind === 'morale') {
        this.bus.emit(EventNames.HudUpdate, {
          morale: this.hud.state().morale + effect.delta,
        });
      }
      // 'flag' effects are reserved for a future task; no-op in v1.
    }
  }

  private queueTermFromWorld(termId: string): void {
    if (this.glossary.isLearned(termId)) return;
    if (this.teachQueue.includes(termId)) return;
    this.teachQueue.push(termId);
    if (!this.popupOpen) this.showNextTeach();
  }

  private endDialogue(): void {
    this.dialogueBox.hide();
    const treeId = this.activeTreeId ?? '';
    this.activeDialogue = null;
    this.activeTreeId = null;
    this.bus.emit(EventNames.DialogueEnd, { treeId, outcome: 'completed' });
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
