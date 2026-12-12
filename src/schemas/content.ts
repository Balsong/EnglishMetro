import { z } from 'zod';
const nonempty = z.string().trim().min(1);
export const exerciseTypes = [
  'choice',
  'multi-select',
  'fill',
  'order',
  'matching',
  'translation',
  'correction',
  'true-false',
  'reading',
  'listening',
  'dictation',
  'dialogue',
  'flashcard',
  'short-answer',
  'speaking',
  'writing',
] as const;
export const exerciseSchema = z
  .object({
    id: nonempty,
    lessonId: nonempty,
    type: z.enum(exerciseTypes),
    difficulty: z.enum(['A1', 'A2', 'B1']),
    prompt: nonempty,
    answer: z.array(nonempty).min(1),
    alternatives: z.array(nonempty),
    explanation: nonempty,
    skills: z.array(nonempty).min(1),
    hint: nonempty,
    seconds: z.number().int().positive(),
    options: z.array(nonempty).optional(),
    passage: nonempty.optional(),
    audioText: nonempty.optional(),
    rubric: z.array(nonempty).optional(),
    audio: nonempty.optional(),
  })
  .superRefine((e, ctx) => {
    const optionTypes = [
      'choice',
      'multi-select',
      'true-false',
      'reading',
      'listening',
      'dialogue',
    ];
    if (optionTypes.includes(e.type) && (!e.options || e.options.length < 2))
      ctx.addIssue({ code: 'custom', message: 'Options are required' });
    if (
      optionTypes.includes(e.type) &&
      e.answer.some((a) => !e.options?.includes(a))
    )
      ctx.addIssue({ code: 'custom', message: 'Answer must be an option' });
    if ((e.type === 'speaking' || e.type === 'writing') && !e.rubric?.length)
      ctx.addIssue({ code: 'custom', message: 'Open tasks require a rubric' });
    if (e.type === 'order' && !e.options?.length)
      ctx.addIssue({ code: 'custom', message: 'Ordering requires tokens' });
    if (
      (e.type === 'listening' || e.type === 'dictation') &&
      !e.audioText &&
      !e.audio
    )
      ctx.addIssue({ code: 'custom', message: 'Audio source required' });
  });
export const lessonSchema = z.object({
  id: nonempty,
  file: z.number().int().min(0).max(12),
  unit: nonempty,
  title: nonempty,
  subtitle: nonempty,
  kind: z.enum([
    'vocabulary',
    'grammar',
    'pronunciation',
    'comprehension',
    'practice',
    'assessment',
    'foundation',
  ]),
  minutes: z.number().int().min(3).max(15),
  status: z.enum(['Draft', 'Generated', 'Reviewed', 'Published']),
  objective: nonempty,
  theory: nonempty,
  exercises: z.array(exerciseSchema).min(3),
});
export const wordSchema = z.object({
  id: nonempty,
  word: nonempty,
  translation: nonempty,
  ipa: z.string(),
  part: nonempty,
  meaning: nonempty,
  example: nonempty,
  exampleRu: nonempty,
  category: nonempty,
  level: z.enum(['A1', 'A2', 'B1']),
  related: z.array(nonempty),
});
export const grammarSchema = z.object({
  id: nonempty,
  title: nonempty,
  summary: nonempty,
  rule: nonempty,
  formula: nonempty,
  positive: nonempty,
  negative: nonempty,
  question: nonempty,
  mistake: nonempty,
  comparison: nonempty,
  lessonId: nonempty,
});
export const courseSchema = z.object({
  version: z.literal(1),
  lessons: z.array(lessonSchema),
  words: z.array(wordSchema),
  grammar: z.array(grammarSchema),
});
export type Exercise = z.infer<typeof exerciseSchema>;
export type Lesson = z.infer<typeof lessonSchema>;
export type Word = z.infer<typeof wordSchema>;
export type Course = z.infer<typeof courseSchema>;
export function validateCourse(input: unknown): Course {
  const course = courseSchema.parse(input);
  const ids = new Set<string>();
  for (const entity of [
    ...course.lessons,
    ...course.words,
    ...course.grammar,
    ...course.lessons.flatMap((l) => l.exercises),
  ]) {
    if (ids.has(entity.id)) throw new Error(`Duplicate ID: ${entity.id}`);
    ids.add(entity.id);
  }
  const prompts = new Set<string>();
  for (const lesson of course.lessons)
    for (const ex of lesson.exercises) {
      if (ex.lessonId !== lesson.id)
        throw new Error(`Invalid lesson reference: ${ex.id}`);
      const signature = `${ex.prompt}|${ex.passage ?? ''}|${ex.answer.join('|')}`;
      if (prompts.has(signature))
        throw new Error(`Duplicate exercise: ${ex.id}`);
      prompts.add(signature);
      if (!ex.skills.includes(lesson.unit) && lesson.kind !== 'assessment')
        throw new Error(`Missing topic skill: ${ex.id}`);
    }
  for (const topic of course.grammar)
    if (!course.lessons.some((l) => l.id === topic.lessonId))
      throw new Error(`Unknown grammar lesson: ${topic.id}`);
  return course;
}
