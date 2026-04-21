import { ChapterSchema, type Chapter } from '@/content/schema';

export class ChapterRegistry {
  private readonly byId = new Map<string, Chapter>();

  constructor(chapters: readonly Chapter[]) {
    for (const chapter of chapters) {
      if (this.byId.has(chapter.id)) {
        throw new Error(`ChapterRegistry: duplicate chapter id "${chapter.id}"`);
      }
      this.byId.set(chapter.id, chapter);
    }
  }

  static fromRaw(raw: readonly unknown[]): ChapterRegistry {
    const parsed = raw.map((r, idx) => {
      const result = ChapterSchema.safeParse(r);
      if (!result.success) {
        throw new Error(
          `ChapterRegistry: chapter at index ${idx} failed validation:\n${result.error.message}`,
        );
      }
      return result.data;
    });
    return new ChapterRegistry(parsed);
  }

  get(id: string): Chapter | undefined {
    return this.byId.get(id);
  }

  all(): Chapter[] {
    return Array.from(this.byId.values());
  }

  orderedIds(): string[] {
    const candidates = new Set(this.byId.keys());
    const referencedAsNext = new Set<string>();
    for (const c of this.byId.values()) {
      if (c.nextChapterId) referencedAsNext.add(c.nextChapterId);
    }
    const starts = Array.from(candidates).filter((id) => !referencedAsNext.has(id));
    if (starts.length !== 1) {
      return Array.from(this.byId.keys());
    }
    const ordered: string[] = [];
    let next: string | null = starts[0] ?? null;
    while (next) {
      ordered.push(next);
      const chapter = this.byId.get(next);
      next = chapter?.nextChapterId ?? null;
      if (ordered.includes(next ?? '')) break;
    }
    return ordered;
  }
}
