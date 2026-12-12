import Dexie from 'dexie';
import { afterEach, describe, expect, it } from 'vitest';
import { course } from '../src/app/content';
import { newCard } from '../src/algorithms/srs';
import { db, MetroDB, exportBackup, restoreBackup } from '../src/storage/db';
import { saveWorkbookAnswer } from '../src/features/workbook/storage';
import type { WorkbookAnswer } from '../src/schemas/workbook';

const answer: WorkbookAnswer = {
  id: 'wb-1a-p4-1a',
  taskId: 'wb-1a-p4-1a',
  sectionId: 'wb-1a',
  page: 4,
  value: '2. f\n3. h',
  review: 'done',
  updatedAt: 10,
};
afterEach(async () => {
  await db.workbookAnswers.clear();
});

describe('Workbook data compatibility', () => {
  it('upgrades a real v1 database without losing course progress, vocabulary or review cards', async () => {
    const name = `workbook-upgrade-${crypto.randomUUID()}`;
    const legacy = new Dexie(name);
    legacy.version(1).stores({
      progress: 'lessonId, updatedAt',
      attempts: 'id, lessonId, exerciseId, at',
      words: 'id, category, addedAt',
      cards: 'id, due',
      mistakes: 'id, updatedAt',
    });
    const progress = {
      lessonId: '1a_grammar',
      nextIndex: 1,
      results: [true],
      completed: false,
      updatedAt: 1,
    };
    const word = { ...course.words[0], favorite: true, addedAt: 1 };
    const card = newCard(word.id, 1);
    await legacy.table('progress').put(progress);
    await legacy.table('words').put(word);
    await legacy.table('cards').put(card);
    legacy.close();
    const upgraded = new MetroDB(name);
    try {
      await upgraded.open();
      expect(await upgraded.progress.get(progress.lessonId)).toEqual(progress);
      expect(await upgraded.words.get(word.id)).toEqual(word);
      expect(await upgraded.cards.get(word.id)).toEqual(card);
      await upgraded.workbookAnswers.put(answer);
      expect(await upgraded.workbookAnswers.get(answer.id)).toEqual(answer);
    } finally {
      await upgraded.delete();
    }
  });

  it('round-trips v2 Workbook responses and restores a legacy v1 copy without a Workbook table', async () => {
    const database = new MetroDB(`workbook-backup-${crypto.randomUUID()}`);
    try {
      await database.workbookAnswers.put(answer);
      const backup = await exportBackup(database);
      expect(backup.version).toBe(2);
      await database.workbookAnswers.clear();
      await restoreBackup(backup, database);
      expect(await database.workbookAnswers.get(answer.id)).toEqual(answer);
      const legacy: Record<string, unknown> = { ...backup, version: 1 };
      delete legacy.workbookAnswers;
      await restoreBackup(legacy, database);
      expect(await database.workbookAnswers.count()).toBe(0);
      expect((await exportBackup(database)).progress).toEqual(backup.progress);
    } finally {
      await database.delete();
    }
  });

  it('rejects a stale second-tab edit and never counts self-review as a graded course answer', async () => {
    await saveWorkbookAnswer(answer, 0);
    await expect(
      saveWorkbookAnswer({ ...answer, value: 'stale edit', updatedAt: 11 }, 0),
    ).rejects.toThrow('другой вкладке');
    expect(await db.workbookAnswers.get(answer.id)).toEqual(answer);
    expect(await db.attempts.count()).toBe(0);
  });

  it('rejects a malformed Workbook import before replacing saved answers', async () => {
    const database = new MetroDB(`workbook-invalid-${crypto.randomUUID()}`);
    try {
      await database.workbookAnswers.put(answer);
      const backup = await exportBackup(database);
      await expect(
        restoreBackup(
          {
            ...backup,
            workbookAnswers: [{ ...answer, taskId: 'different-task' }],
          },
          database,
        ),
      ).rejects.toThrow();
      expect(await database.workbookAnswers.get(answer.id)).toEqual(answer);
    } finally {
      await database.delete();
    }
  });
});
