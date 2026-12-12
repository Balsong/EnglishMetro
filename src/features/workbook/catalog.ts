import json from '../../../content/workbook/catalog.json' with { type: 'json' };
import { validateWorkbook } from '../../schemas/workbook';

export const workbook = validateWorkbook(json);
export const learningSections = workbook.sections.filter(
  (section) => section.kind !== 'reference',
);
export const workbookTasks = workbook.pages.flatMap((page) => page.tasks);
export const workbookBytes = workbook.pages.reduce(
  (total, page) => total + page.bytes,
  0,
);
export const workbookPage = (number: number) =>
  workbook.pages.find((page) => page.number === number)!;
export const workbookImageUrl = (image: string) =>
  new URL(`${import.meta.env.BASE_URL}${image}`, location.origin).href;
