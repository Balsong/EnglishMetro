import { z } from 'zod';
import { wordSchema } from '../schemas/content';
import { db, type MetroDB } from './db';
import { newCard } from '../algorithms/srs';
const wordImportSchema = z.object({
  version: z.literal(1),
  words: z.array(wordSchema).min(1).max(2000),
});
export async function importWords(input: unknown, database: MetroDB = db) {
  const { words } = wordImportSchema.parse(input);
  if (new Set(words.map((w) => w.id)).size !== words.length)
    throw new Error('В словаре повторяются идентификаторы');
  let count = 0;
  await database.transaction('rw', database.words, database.cards, async () => {
    const existing = new Set(
      (await database.words.toArray()).map((w) => w.word.trim().toLowerCase()),
    );
    for (const word of words) {
      if (existing.has(word.word.trim().toLowerCase())) continue;
      const id = (await database.words.get(word.id))
        ? `custom_${crypto.randomUUID()}`
        : word.id;
      await database.words.add({
        ...word,
        id,
        favorite: false,
        addedAt: Date.now(),
      });
      await database.cards.add(newCard(id));
      existing.add(word.word.trim().toLowerCase());
      count++;
    }
  });
  return count;
}
