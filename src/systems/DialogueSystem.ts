import type { DialogueNode, DialogueTree, Effect } from '@/content/schema';

export type AdvanceResult =
  | { kind: 'advanced' }
  | { kind: 'end'; effects: readonly Effect[] };

const TERM_REGEX = /\{\{term:([a-zA-Z0-9_]+)\}\}/g;

export class DialogueSystem {
  private currentId: string;

  constructor(private readonly tree: DialogueTree) {
    this.currentId = tree.startNode;
  }

  current(): DialogueNode {
    const node = this.tree.nodes[this.currentId];
    if (!node) throw new Error(`DialogueSystem: node "${this.currentId}" not found`);
    return node;
  }

  termRefsInCurrent(): string[] {
    const text = this.current().text;
    const refs: string[] = [];
    for (const match of text.matchAll(TERM_REGEX)) {
      const term = match[1];
      if (term) refs.push(term);
    }
    return refs;
  }

  advance(): AdvanceResult {
    const node = this.current();
    if (node.choices && node.choices.length > 0) {
      throw new Error(`DialogueSystem: advance() called on a choice node "${node.id}"`);
    }
    if (node.next === null || node.next === undefined) {
      return { kind: 'end', effects: [] };
    }
    this.currentId = node.next;
    return { kind: 'advanced' };
  }

  choose(choiceId: string): AdvanceResult {
    const node = this.current();
    const choice = node.choices?.find((c) => c.id === choiceId);
    if (!choice) {
      throw new Error(`DialogueSystem: unknown choice "${choiceId}" at node "${node.id}"`);
    }
    const effects = choice.effects ?? [];
    if (choice.next === null) {
      return { kind: 'end', effects };
    }
    this.currentId = choice.next;
    return { kind: 'advanced' };
  }

  reset(): void {
    this.currentId = this.tree.startNode;
  }
}
