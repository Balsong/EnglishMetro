import { z } from 'zod';

const text = z.string().trim().min(1);
export const workbookTaskSchema = z.object({
  id: text,
  label: text,
  instruction: text,
  audioRequired: z.boolean(),
});
export const workbookPageSchema = z.object({
  number: z.number().int().min(1).max(98),
  image: z.string().regex(/^workbook\/pages\/page-\d{3}\.webp$/),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  bytes: z.number().int().positive(),
  transcript: z.string(),
  tasks: z.array(workbookTaskSchema),
});
export const workbookSectionSchema = z.object({
  id: text,
  file: z.number().int().min(0).max(12),
  code: text,
  title: text,
  summary: text,
  kind: z.enum(['unit', 'practical', 'review', 'reference']),
  pages: z.array(z.number().int().min(1).max(98)).min(1),
  keyPages: z.array(z.number().int().min(88).max(95)),
});
export const workbookCatalogSchema = z.object({
  version: z.literal(1),
  id: text,
  title: text,
  edition: text,
  source: text,
  totalPages: z.literal(98),
  status: z.literal('Generated'),
  sections: z.array(workbookSectionSchema),
  pages: z.array(workbookPageSchema).length(98),
});
export const workbookAnswerSchema = z
  .object({
    id: text,
    sectionId: text,
    page: z.number().int().min(1).max(98),
    taskId: text,
    value: z.string().max(20000),
    review: z.enum(['draft', 'done', 'repeat']),
    updatedAt: z.number().finite().nonnegative(),
  })
  .refine(
    (answer) =>
      answer.id === answer.taskId &&
      (answer.review === 'draft' || answer.value.trim().length > 0),
    'Workbook answer ID or review is inconsistent',
  );
export type WorkbookCatalog = z.infer<typeof workbookCatalogSchema>;
export type WorkbookSection = z.infer<typeof workbookSectionSchema>;
export type WorkbookTask = z.infer<typeof workbookTaskSchema>;
export type WorkbookPage = z.infer<typeof workbookPageSchema>;
export type WorkbookAnswer = z.infer<typeof workbookAnswerSchema>;

export function validateWorkbook(input: unknown): WorkbookCatalog {
  const catalog = workbookCatalogSchema.parse(input);
  const pages = new Set(catalog.pages.map((page) => page.number));
  if (pages.size !== 98) throw new Error('Workbook contains duplicate pages');
  const ids = [
    ...catalog.sections.map((s) => s.id),
    ...catalog.pages.flatMap((p) => p.tasks.map((t) => t.id)),
  ];
  if (new Set(ids).size !== ids.length)
    throw new Error('Duplicate workbook ID');
  const assigned = catalog.sections.flatMap((section) => section.pages);
  if (assigned.length !== 98 || new Set(assigned).size !== 98)
    throw new Error('Every workbook page must belong to exactly one section');
  for (const section of catalog.sections)
    for (const number of [...section.pages, ...section.keyPages]) {
      const page = catalog.pages.find((p) => p.number === number);
      if (
        !page ||
        (section.kind !== 'reference' &&
          section.pages.includes(number) &&
          !page.tasks.length)
      )
        throw new Error(
          `Missing workbook content: ${section.id}, page ${number}`,
        );
    }
  return catalog;
}
