import { z } from 'zod';

export const CharacterSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  role: z.string().min(1),
  portraitKey: z.string().min(1),
  spriteKey: z.string().min(1),
});
export type Character = z.infer<typeof CharacterSchema>;

export const GlossaryEntrySchema = z.object({
  id: z.string().min(1),
  term: z.string().min(1),
  definition: z.string().min(10),
  soWhat: z.string().min(10),
  category: z.enum(['finance', 'aleph']),
});
export type GlossaryEntry = z.infer<typeof GlossaryEntrySchema>;

export const EffectSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('morale'), delta: z.number() }),
  z.object({ kind: z.literal('teach'), term: z.string() }),
  z.object({ kind: z.literal('flag'), flag: z.string(), value: z.boolean() }),
]);
export type Effect = z.infer<typeof EffectSchema>;

export const DialogueChoiceSchema = z.object({
  id: z.string(),
  label: z.string().min(1),
  next: z.string().nullable(),
  effects: z.array(EffectSchema).optional(),
});
export type DialogueChoice = z.infer<typeof DialogueChoiceSchema>;

export const DialogueNodeSchema = z.object({
  id: z.string().min(1),
  speaker: z.string().min(1),
  text: z.string().min(1),
  teaches: z.array(z.string()).optional(),
  choices: z.array(DialogueChoiceSchema).optional(),
  next: z.string().nullable().optional(),
});
export type DialogueNode = z.infer<typeof DialogueNodeSchema>;

export const DialogueTreeSchema = z.object({
  id: z.string().min(1),
  startNode: z.string().min(1),
  nodes: z.record(z.string(), DialogueNodeSchema),
});
export type DialogueTree = z.infer<typeof DialogueTreeSchema>;

export const NPCSpawnSchema = z.object({
  characterId: z.string().min(1),
  x: z.number(),
  y: z.number(),
  dialogueTreeId: z.string().min(1),
});
export type NPCSpawn = z.infer<typeof NPCSpawnSchema>;

export const InteractableSchema = z.object({
  id: z.string().min(1),
  x: z.number(),
  y: z.number(),
  width: z.number().positive(),
  height: z.number().positive(),
  dialogueTreeId: z.string().nullable(),
  teachesTerm: z.string().nullable(),
  label: z.string().optional(),
});
export type Interactable = z.infer<typeof InteractableSchema>;

export const ChapterSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  months: z.tuple([z.number().int(), z.number().int()]),
  tilemapKey: z.string().min(1),
  npcs: z.array(NPCSpawnSchema),
  interactables: z.array(InteractableSchema),
  dialogues: z.record(z.string(), DialogueTreeSchema),
  teaches: z.array(z.string()),
  alephConcept: z.object({
    name: z.string().min(1),
    reveal: z.enum(['connectors', 'addin', 'models', 'ai_scan', 'platform']),
  }),
  sphereLevel: z.union([
    z.literal(1),
    z.literal(2),
    z.literal(3),
    z.literal(4),
    z.literal(5),
  ]),
  nextChapterId: z.string().nullable(),
});
export type Chapter = z.infer<typeof ChapterSchema>;
