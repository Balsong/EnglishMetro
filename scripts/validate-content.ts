import { readFileSync, existsSync } from 'node:fs';
import { validateCourse } from '../src/schemas/content';
const course = validateCourse(
  JSON.parse(readFileSync('content/mvp.json', 'utf8')),
);
for (const lesson of course.lessons)
  for (const e of lesson.exercises)
    if (e.audio && !existsSync(`public/${e.audio}`))
      throw new Error(`Missing audio: ${e.audio}`);
for (const pack of ['file-01', 'foundation'])
  validateCourse(JSON.parse(readFileSync(`public/packs/${pack}.json`, 'utf8')));
const packaged = ['file-01', 'foundation'].flatMap(
  (name) =>
    validateCourse(
      JSON.parse(readFileSync(`public/packs/${name}.json`, 'utf8')),
    ).lessons,
);
if (
  JSON.stringify([...packaged].sort((a, b) => a.id.localeCompare(b.id))) !==
  JSON.stringify([...course.lessons].sort((a, b) => a.id.localeCompare(b.id)))
)
  throw new Error('Public packs are out of date');
console.log(
  `Valid: ${course.lessons.length} lessons, ${course.lessons.flatMap((l) => l.exercises).length} exercises, ${course.words.length} words. Language review is separate.`,
);
