import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  MetroDB,
  addWord,
  exportBackup,
  parseBackup,
  rateWord,
  restoreBackup,
  saveAnswer,
} from '../src/storage/db';
import { course } from '../src/app/content';
let db: MetroDB;
beforeEach(() => {
  db = new MetroDB(`test-${crypto.randomUUID()}`);
});
afterEach(async () => {
  await db.delete();
});
const input = {
  lessonId: '1a_vocabulary',
  exerciseId: '1a_vocabulary_e1',
  correct: false,
  answer: 'wrong',
  seconds: 15,
  skills: ['1A'],
};
describe('atomic progress', () => {
  it('saves attempts, cursor and error together and restores the cursor', async () => {
    await saveAnswer(input, 0, 4, db);
    expect((await db.progress.get(input.lessonId))?.nextIndex).toBe(1);
    expect(await db.attempts.count()).toBe(1);
    expect(await db.mistakes.count()).toBe(1);
    db.close();
    await db.open();
    expect((await db.progress.get(input.lessonId))?.results).toEqual([false]);
  });
  it('rejects a stale second-tab submission without creating an attempt', async () => {
    await saveAnswer(input, 0, 4, db);
    await expect(saveAnswer(input, 0, 4, db)).rejects.toThrow('другой вкладке');
    expect(await db.attempts.count()).toBe(1);
  });
  it('finishes at the last answer and clears a corrected error', async () => {
    await saveAnswer(input, 0, 2, db);
    await saveAnswer({ ...input, correct: true }, 1, 2, db);
    expect((await db.progress.get(input.lessonId))?.completed).toBe(true);
    expect(await db.mistakes.count()).toBe(0);
  });
});
describe('personal vocabulary', () => {
  it('adds a word and review card once', async () => {
    await addWord(course.words[0], db);
    await addWord(course.words[0], db);
    expect(await db.words.count()).toBe(1);
    expect(await db.cards.count()).toBe(1);
  });
  it('persists review history', async () => {
    await addWord(course.words[0], db);
    await rateWord(course.words[0].id, 'good', db);
    const card = await db.cards.get(course.words[0].id);
    expect(card?.history[0].rating).toBe('good');
    expect(card?.due).toBeGreaterThan(Date.now());
  });
});
describe('backup', () => {
  it('round-trips progress, words, cards and mistakes', async () => {
    await saveAnswer(input, 0, 4, db);
    await addWord(course.words[0], db);
    const backup = await exportBackup(db);
    await db.progress.clear();
    await db.words.clear();
    await restoreBackup(backup, db);
    expect(await exportBackup(db)).toEqual({
      ...backup,
      exportedAt: expect.any(Number),
    });
  });
  it('rejects invalid imports before replacing existing data', async () => {
    await addWord(course.words[0], db);
    await expect(restoreBackup({ version: 42 }, db)).rejects.toThrow();
    expect(await db.words.count()).toBe(1);
  });
  it('rejects duplicates and orphaned review cards', async () => {
    await addWord(course.words[0], db);
    const backup = await exportBackup(db);
    expect(() =>
      parseBackup({ ...backup, words: [...backup.words, ...backup.words] }),
    ).toThrow('Повторяющиеся ID');
    expect(() => parseBackup({ ...backup, words: [] })).toThrow(
      'отсутствующее слово',
    );
  });
  it('rejects inconsistent lesson cursors', async () => {
    await saveAnswer(input, 0, 4, db);
    const backup = await exportBackup(db);
    backup.progress[0].nextIndex = 99;
    expect(() => parseBackup(backup)).toThrow();
  });
});

describe('dictionary import', () => {
  it('imports words and review cards atomically while skipping known words', async () => {
    const { importWords } = await import('../src/storage/word-import');
    expect(
      await importWords({ version: 1, words: [course.words[0]] }, db),
    ).toBe(1);
    expect(
      await importWords({ version: 1, words: [course.words[0]] }, db),
    ).toBe(0);
    expect(await db.cards.count()).toBe(1);
  });
  it('does not partially import a malformed dictionary', async () => {
    const { importWords } = await import('../src/storage/word-import');
    await expect(
      importWords(
        { version: 1, words: [course.words[0], { word: 'broken' }] },
        db,
      ),
    ).rejects.toThrow();
    expect(await db.words.count()).toBe(0);
  });
});
