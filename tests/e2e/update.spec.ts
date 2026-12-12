import { test, expect } from '@playwright/test';
import { readFile, writeFile } from 'node:fs/promises';
test('service worker update waits for approval and preserves saved progress', async ({
  page,
}, info) => {
  test.skip(
    info.project.name !== 'chromium',
    'One isolated production SW mutation; shared preview uses a single worker.',
  );
  await page.goto('./#/lesson/1a_vocabulary');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await page
    .getByRole('button', { name: 'What do you do?', exact: false })
    .click();
  await page.getByRole('button', { name: 'Проверить ответ' }).click();
  await expect(page.getByText('Верно')).toBeVisible();
  const file = 'dist/sw.js';
  const original = await readFile(file, 'utf8');
  try {
    await writeFile(
      file,
      `${original}\n// Update lifecycle test ${Date.now()}\n`,
    );
    await page.evaluate(async () => {
      const registration = await navigator.serviceWorker.getRegistration();
      await registration?.update();
    });
    await expect(
      page.getByText('Есть обновление English Metro', { exact: true }),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Обновить', exact: true }).click();
    await expect(
      page.getByRole('heading', { name: 'Соедините выражение с переводом.' }),
    ).toBeVisible();
  } finally {
    await writeFile(file, original);
  }
});
