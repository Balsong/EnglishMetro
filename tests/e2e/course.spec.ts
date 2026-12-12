import { test, expect } from '@playwright/test';
import { coreLessons } from '../../src/app/content';
test('every File 1 micro lesson can be completed through its UI', async ({
  page,
}) => {
  test.setTimeout(120000);
  for (const lesson of coreLessons) {
    await page.goto(`./#/lesson/${lesson.id}`);
    for (let i = 0; i < lesson.exercises.length; i++) {
      const e = lesson.exercises[i];
      await expect(
        page.getByRole('heading', { name: e.prompt, exact: true }),
      ).toBeVisible();
      if (
        [
          'choice',
          'reading',
          'listening',
          'dialogue',
          'true-false',
          'multi-select',
        ].includes(e.type)
      ) {
        for (const answer of e.type === 'multi-select'
          ? e.answer
          : [e.answer[0]])
          await page
            .locator('.answer-option')
            .filter({ has: page.getByText(answer, { exact: true }) })
            .click();
      } else if (e.type === 'order') {
        for (const token of e.answer[0].replace(/[?.!]/g, '').split(' '))
          await page
            .locator('.token-options .word-token:enabled')
            .filter({
              hasText: new RegExp(
                `^${token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`,
              ),
            })
            .first()
            .click();
      } else if (e.type === 'matching') {
        for (const pair of e.answer) {
          const [left, right] = pair.split('=');
          await page
            .getByLabel(`Перевод: ${left}`, { exact: true })
            .selectOption(right);
        }
      } else
        await page
          .getByRole('textbox', { name: 'Ваш ответ', exact: true })
          .fill(e.answer[0]);
      await page
        .getByRole('button', {
          name: e.rubric ? 'Сохранить и свериться' : 'Проверить ответ',
          exact: true,
        })
        .click();
      await expect(
        page.getByText(e.rubric ? 'Сравните с образцом' : 'Верно', {
          exact: true,
        }),
      ).toBeVisible();
      await page
        .getByRole('button', {
          name:
            i === lesson.exercises.length - 1
              ? 'Посмотреть результат'
              : 'Дальше',
          exact: true,
        })
        .click();
    }
    await expect(
      page.getByRole('heading', { name: 'Урок завершён' }),
    ).toBeVisible();
  }
  await page.goto('./#/course');
  await expect(page.getByText('15 / 15', { exact: true })).toBeVisible();
});
