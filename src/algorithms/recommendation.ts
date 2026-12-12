import type { Lesson } from '../schemas/content';
import type { Progress } from '../storage/db';
export function recommendLesson(lessons: Lesson[], progress: Progress[]) {
  const diagnostic = progress.find(
    (p) => p.lessonId === 'diagnostic' && p.completed,
  );
  const graded = diagnostic?.results.filter((r) => r !== null) ?? [];
  const needsFoundation =
    graded.length > 0 && graded.filter(Boolean).length / graded.length < 0.7;
  const available = lessons.filter((l) =>
    needsFoundation
      ? l.kind === 'foundation'
      : l.file === 1 && l.unit !== 'Hotel',
  );
  const paused = available.find((l) =>
    progress.some((p) => p.lessonId === l.id && !p.completed),
  );
  const next = available.find(
    (l) => !progress.some((p) => p.lessonId === l.id && p.completed),
  );
  return paused ?? next ?? lessons.find((l) => l.id === '1a_vocabulary')!;
}
