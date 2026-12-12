import type { Exercise } from '../../schemas/content';
const contractions: Record<string, string> = {
  "i'm": 'i am',
  "you're": 'you are',
  "he's": 'he is',
  "she's": 'she is',
  "it's": 'it is',
  "we're": 'we are',
  "they're": 'they are',
  "isn't": 'is not',
  "aren't": 'are not',
  "don't": 'do not',
  "doesn't": 'does not',
  "can't": 'cannot',
  "won't": 'will not',
  "didn't": 'did not',
};
export function normalizeAnswer(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/\b[a-z]+'[a-z]+\b/g, (word) => contractions[word] ?? word)
    .replace(/[.,!?;:"“”]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
export function checkAnswer(
  exercise: Exercise,
  value: string | string[],
): boolean | null {
  if (exercise.type === 'speaking' || exercise.type === 'writing') return null;
  if (exercise.type === 'multi-select' || exercise.type === 'matching') {
    const given = (Array.isArray(value) ? value : [value])
      .map(normalizeAnswer)
      .sort();
    const expected = exercise.answer.map(normalizeAnswer).sort();
    return (
      given.length === expected.length &&
      given.every((v, i) => v === expected[i])
    );
  }
  const text = Array.isArray(value) ? value.join(' ') : value;
  return [...exercise.answer, ...exercise.alternatives].some(
    (a) => normalizeAnswer(a) === normalizeAnswer(text),
  );
}
