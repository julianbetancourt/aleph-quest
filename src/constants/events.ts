export const EventNames = {
  DialogueStart: 'dialogue:start',
  DialogueChoice: 'dialogue:choice',
  DialogueEnd: 'dialogue:end',
  GlossaryTerm: 'glossary:term',
  GlossaryLearned: 'glossary:learned',
  HudUpdate: 'hud:update',
  ChapterComplete: 'chapter:complete',
  SphereBrighten: 'sphere:brighten',
} as const;

export type EventName = (typeof EventNames)[keyof typeof EventNames];

export type DialogueOutcome = 'completed' | 'aborted';
export type TermId = string;
export type ChapterId = string;

export interface HUDState {
  month: number;
  runwayMonths: number;
  morale: number;
}

export interface EventPayloads {
  'dialogue:start': { treeId: string; speakerId: string };
  'dialogue:choice': { choiceId: string };
  'dialogue:end': { treeId: string; outcome: DialogueOutcome };
  'glossary:term': { term: TermId };
  'glossary:learned': { term: TermId };
  'hud:update': Partial<HUDState>;
  'chapter:complete': { chapterId: ChapterId; nextId: ChapterId | null };
  'sphere:brighten': { level: 1 | 2 | 3 | 4 | 5 };
}
