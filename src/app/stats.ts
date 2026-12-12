import type { Attempt } from '../storage/db';
export function dayKey(at: number) {
  const d = new Date(at);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export function summarize(attempts: Attempt[], now = Date.now()) {
  const today = attempts.filter((a) => dayKey(a.at) === dayKey(now));
  const graded = attempts.filter((a) => a.correct !== null);
  return {
    seconds: attempts.reduce((n, a) => n + a.seconds, 0),
    todaySeconds: today.reduce((n, a) => n + a.seconds, 0),
    todayCount: today.length,
    accuracy: graded.length
      ? Math.round(
          (100 * graded.filter((a) => a.correct).length) / graded.length,
        )
      : null,
    activeDays: new Set(attempts.map((a) => dayKey(a.at))).size,
  };
}
