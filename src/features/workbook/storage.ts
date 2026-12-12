import { db } from '../../storage/db';
import {
  workbookAnswerSchema,
  type WorkbookAnswer,
} from '../../schemas/workbook';

export async function saveWorkbookAnswer(
  input: WorkbookAnswer,
  previous: number,
) {
  const answer = workbookAnswerSchema.parse(input);
  if (answer.id !== answer.taskId)
    throw new Error('Invalid workbook answer ID');
  await db.transaction('rw', db.workbookAnswers, async () => {
    const stored = await db.workbookAnswers.get(answer.id);
    if ((stored?.updatedAt ?? 0) !== previous)
      throw new Error(
        'Ответ изменён в другой вкладке. Перезагрузите страницу перед продолжением.',
      );
    await db.workbookAnswers.put(answer);
  });
}
