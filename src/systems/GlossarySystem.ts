import type { GlossaryEntry } from '@/content/schema';

const SPHERE_GATES: readonly number[] = [0, 4, 12, 18, 22, 25];

export class GlossarySystem {
  private readonly byId = new Map<string, GlossaryEntry>();
  private readonly learned = new Set<string>();

  constructor(entries: readonly GlossaryEntry[]) {
    for (const entry of entries) {
      this.byId.set(entry.id, entry);
    }
  }

  lookup(id: string): GlossaryEntry | undefined {
    return this.byId.get(id);
  }

  learn(id: string): boolean {
    if (!this.byId.has(id)) return false;
    if (this.learned.has(id)) return false;
    this.learned.add(id);
    return true;
  }

  learnedIds(): string[] {
    return Array.from(this.learned);
  }

  isLearned(id: string): boolean {
    return this.learned.has(id);
  }

  progress(): number {
    if (this.byId.size === 0) return 0;
    return this.learned.size / this.byId.size;
  }

  restore(ids: readonly string[]): void {
    this.learned.clear();
    for (const id of ids) {
      if (this.byId.has(id)) this.learned.add(id);
    }
  }

  sphereLevel(): 0 | 1 | 2 | 3 | 4 | 5 {
    return GlossarySystem.sphereLevelFromLearned(this.learned.size);
  }

  static sphereLevelFromLearned(count: number): 0 | 1 | 2 | 3 | 4 | 5 {
    for (let level = 5; level >= 1; level--) {
      const gate = SPHERE_GATES[level];
      if (gate !== undefined && count >= gate) return level as 1 | 2 | 3 | 4 | 5;
    }
    return 0;
  }

  allEntries(): GlossaryEntry[] {
    return Array.from(this.byId.values());
  }
}
