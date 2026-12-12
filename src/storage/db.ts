import Dexie, { type Table } from 'dexie';
import { z } from 'zod';
import { type Word, wordSchema } from '../schemas/content';
import { workbookAnswerSchema, type WorkbookAnswer } from '../schemas/workbook';
import {
  type ReviewCard,
  type Rating,
  newCard,
  schedule,
} from '../algorithms/srs';

export interface Progress {
  lessonId: string;
  nextIndex: number;
  results: (boolean | null)[];
  completed: boolean;
  updatedAt: number;
}
export interface Attempt {
  id: string;
  lessonId: string;
  exerciseId: string;
  correct: boolean | null;
  answer: string;
  at: number;
  seconds: number;
  skills: string[];
}
export interface PersonalWord extends Word {
  favorite: boolean;
  addedAt: number;
}
export interface Mistake {
  id: string;
  lessonId: string;
  count: number;
  updatedAt: number;
}
export class MetroDB extends Dexie {
  progress!: Table<Progress, string>;
  attempts!: Table<Attempt, string>;
  words!: Table<PersonalWord, string>;
  cards!: Table<ReviewCard, string>;
  mistakes!: Table<Mistake, string>;
  workbookAnswers!: Table<WorkbookAnswer, string>;
  constructor(name = 'english-metro') {
    super(name);
    this.version(1).stores({
      progress: 'lessonId, updatedAt',
      attempts: 'id, lessonId, exerciseId, at',
      words: 'id, category, addedAt',
      cards: 'id, due',
      mistakes: 'id, updatedAt',
    });
    this.version(2).stores({
      workbookAnswers: 'id, sectionId, page, updatedAt',
    });
  }
}
export const db = new MetroDB();
export async function saveAnswer(
  input: Omit<Attempt, 'id' | 'at'>,
  index: number,
  total: number,
  database = db,
) {
  const now = Date.now();
  await database.transaction(
    'rw',
    database.progress,
    database.attempts,
    database.mistakes,
    async () => {
      const existing = await database.progress.get(input.lessonId);
      if ((existing?.nextIndex ?? 0) !== index)
        throw new Error(
          'Урок изменён в другой вкладке. Перезагрузите страницу.',
        );
      const results = [...(existing?.results ?? []), input.correct];
      await database.attempts.add({
        ...input,
        id: crypto.randomUUID(),
        at: now,
      });
      await database.progress.put({
        lessonId: input.lessonId,
        nextIndex: index + 1,
        results,
        completed: index + 1 >= total,
        updatedAt: now,
      });
      if (input.correct === false) {
        const previous = await database.mistakes.get(input.exerciseId);
        await database.mistakes.put({
          id: input.exerciseId,
          lessonId: input.lessonId,
          count: (previous?.count ?? 0) + 1,
          updatedAt: now,
        });
      } else if (input.correct === true)
        await database.mistakes.delete(input.exerciseId);
    },
  );
}
export async function addWord(word: Word, database = db) {
  await database.transaction('rw', database.words, database.cards, async () => {
    if (await database.words.get(word.id)) return;
    await database.words.add({ ...word, favorite: false, addedAt: Date.now() });
    await database.cards.add(newCard(word.id));
  });
}
export async function rateWord(id: string, rating: Rating, database = db) {
  await database.transaction('rw', database.cards, async () => {
    const card = await database.cards.get(id);
    if (!card) throw new Error('Карточка не найдена');
    await database.cards.put(schedule(card, rating));
  });
}
const timestamp = z.number().finite().nonnegative();
const cardSchema = z.object({
  id: z.string().min(1),
  due: timestamp,
  lastReview: timestamp.nullable(),
  interval: z.number().min(0).max(365),
  ease: z.number().min(1.3).max(100),
  repetitions: z.number().int().nonnegative(),
  lapses: z.number().int().nonnegative(),
  difficulty: z.number().min(1).max(10),
  stability: z.number().min(0).max(365),
  history: z
    .array(
      z.object({
        rating: z.enum(['again', 'hard', 'good', 'easy']),
        at: timestamp,
        interval: z.number().min(0).max(365),
      }),
    )
    .max(100000),
});
export const backupSchema = z.object({
  app: z.literal('english-metro'),
  version: z.union([z.literal(1), z.literal(2)]),
  exportedAt: timestamp,
  workbookAnswers: z.array(workbookAnswerSchema).max(10000).default([]),
  progress: z
    .array(
      z
        .object({
          lessonId: z.string().min(1),
          nextIndex: z.number().int().nonnegative(),
          results: z.array(z.boolean().nullable()).max(1000),
          completed: z.boolean(),
          updatedAt: timestamp,
        })
        .refine((p) => p.nextIndex === p.results.length),
    )
    .max(10000),
  attempts: z
    .array(
      z.object({
        id: z.string().min(1),
        lessonId: z.string().min(1),
        exerciseId: z.string().min(1),
        correct: z.boolean().nullable(),
        answer: z.string().max(10000),
        at: timestamp,
        seconds: z.number().min(0).max(600),
        skills: z.array(z.string()),
      }),
    )
    .max(100000),
  words: z
    .array(wordSchema.extend({ favorite: z.boolean(), addedAt: timestamp }))
    .max(20000),
  cards: z.array(cardSchema).max(20000),
  mistakes: z
    .array(
      z.object({
        id: z.string().min(1),
        lessonId: z.string().min(1),
        count: z.number().int().positive(),
        updatedAt: timestamp,
      }),
    )
    .max(10000),
});
export type Backup = z.infer<typeof backupSchema>;
export function parseBackup(input: unknown): Backup {
  const backup = backupSchema.parse(input);
  for (const [name, rows] of Object.entries({
    progress: backup.progress.map((p) => p.lessonId),
    attempts: backup.attempts.map((a) => a.id),
    words: backup.words.map((w) => w.id),
    cards: backup.cards.map((c) => c.id),
    mistakes: backup.mistakes.map((m) => m.id),
    workbookAnswers: backup.workbookAnswers.map((answer) => answer.id),
  }))
    if (new Set(rows).size !== rows.length)
      throw new Error(`Повторяющиеся ID: ${name}`);
  if (backup.cards.some((c) => !backup.words.some((w) => w.id === c.id)))
    throw new Error('Карточка ссылается на отсутствующее слово');
  return backup;
}
export async function exportBackup(database = db): Promise<Backup> {
  return database.transaction('r', database.tables, async () => ({
    app: 'english-metro',
    version: 2,
    exportedAt: Date.now(),
    progress: await database.progress.toArray(),
    attempts: await database.attempts.toArray(),
    words: await database.words.toArray(),
    cards: await database.cards.toArray(),
    mistakes: await database.mistakes.toArray(),
    workbookAnswers: await database.workbookAnswers.toArray(),
  }));
}
export async function restoreBackup(input: unknown, database = db) {
  const backup = parseBackup(input);
  await database.transaction('rw', database.tables, async () => {
    for (const table of database.tables) await table.clear();
    await database.progress.bulkPut(backup.progress);
    await database.attempts.bulkPut(backup.attempts);
    await database.words.bulkPut(backup.words);
    await database.cards.bulkPut(backup.cards);
    await database.mistakes.bulkPut(backup.mistakes);
    await database.workbookAnswers.bulkPut(backup.workbookAnswers);
  });
}
