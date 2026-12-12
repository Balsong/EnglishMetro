export type Rating = 'again' | 'hard' | 'good' | 'easy';
export interface ReviewCard {
  id: string;
  due: number;
  lastReview: number | null;
  interval: number;
  ease: number;
  repetitions: number;
  lapses: number;
  difficulty: number;
  stability: number;
  history: { rating: Rating; at: number; interval: number }[];
}
export const newCard = (id: string, now = Date.now()): ReviewCard => ({
  id,
  due: now,
  lastReview: null,
  interval: 0,
  ease: 2.5,
  repetitions: 0,
  lapses: 0,
  difficulty: 5,
  stability: 0,
  history: [],
});
export function schedule(
  card: ReviewCard,
  rating: Rating,
  now = Date.now(),
): ReviewCard {
  let { interval, ease, repetitions, lapses } = card;
  if (rating === 'again') {
    interval = 1 / 144;
    repetitions = 0;
    lapses++;
    ease = Math.max(1.3, ease - 0.2);
  } else {
    const multiplier =
      rating === 'hard' ? 1.2 : rating === 'easy' ? ease * 1.3 : ease;
    interval =
      repetitions === 0
        ? rating === 'hard'
          ? 0.5
          : rating === 'easy'
            ? 4
            : 1
        : repetitions === 1
          ? rating === 'hard'
            ? Math.max(1, interval * 1.2)
            : rating === 'easy'
              ? 8
              : 6
          : Math.max(1, Math.round(interval * multiplier));
    ease = Math.max(
      1.3,
      ease + (rating === 'easy' ? 0.15 : rating === 'hard' ? -0.15 : 0),
    );
    repetitions++;
  }
  interval = Math.min(interval, 365);
  return {
    ...card,
    due: now + Math.round(interval * 86_400_000),
    lastReview: now,
    interval,
    ease,
    repetitions,
    lapses,
    difficulty: Math.max(
      1,
      Math.min(
        10,
        card.difficulty +
          (rating === 'again'
            ? 1
            : rating === 'hard'
              ? 0.3
              : rating === 'easy'
                ? -0.5
                : -0.2),
      ),
    ),
    stability: interval,
    history: [...card.history, { rating, at: now, interval }],
  };
}
