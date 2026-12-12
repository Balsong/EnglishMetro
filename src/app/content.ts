import json from '../../content/mvp.json' with { type: 'json' };
import { validateCourse } from '../schemas/content';
export const course = validateCourse(json);
export const coreLessons = course.lessons.filter(
  (l) => l.file === 1 && l.unit !== 'Hotel',
);
export const lessonById = (id: string) =>
  course.lessons.find((l) => l.id === id);
export const exerciseById = (id: string) =>
  course.lessons.flatMap((l) => l.exercises).find((e) => e.id === id);
export const fileTitles = [
  'Everyday Communication',
  'Past Events',
  'Future Plans',
  'Experiences & Everyday Life',
  'Comparisons & Quantity',
  'Predictions & Decisions',
  'Work & Responsibilities',
  'Advice & Conditions',
  'Situations & Experiences',
  'Movement & Inventions',
  'Habits & Possibilities',
  'Stories & Communication',
];
