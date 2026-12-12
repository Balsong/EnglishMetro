import { expect, test, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';

async function showAnswers(page: Page) {
  await expect(page.locator('.workbook-reader-toolbar')).toBeVisible();
  const tab = page.getByRole('button', { name: 'Мои ответы', exact: true });
  if (await tab.isVisible()) await tab.click();
}
const fieldName = 'Ответы: Vocabulary · 1a, страница 4';
const draft = '2. f\n3. h\n4. c';

test('Workbook drafts, self-review and v2 backup survive reload and restoration', async ({
  page,
}) => {
  await page.goto('./#/workbook');
  await expect(
    page.getByRole('heading', { name: 'Workbook', exact: true }),
  ).toBeVisible();
  await page
    .getByRole('searchbox', { name: 'Поиск в Workbook' })
    .fill('косвенная');
  await expect(
    page.getByRole('heading', { name: 'Think before you speak', exact: true }),
  ).toBeVisible();
  await page.goto('./#/workbook/wb-1a');
  await showAnswers(page);
  const field = page.getByRole('textbox', { name: fieldName, exact: true });
  const card = page.locator('.workbook-task').filter({ has: field });
  await field.pressSequentially(draft, { delay: 2 });
  await expect(card.getByRole('status')).toHaveText(
    'Ответ сохранён на устройстве',
  );
  await card.getByRole('button', { name: 'Проверено', exact: true }).click();
  await expect(card.getByRole('status')).toHaveText(
    'Ответ сохранён на устройстве',
  );
  await page
    .getByRole('button', { name: 'Посмотреть ключи', exact: true })
    .click();
  await expect(
    page.getByRole('heading', { name: 'Ключи · 1A', exact: true }),
  ).toBeVisible();
  await page
    .getByRole('button', { name: 'Вернуться к моим ответам', exact: true })
    .click();
  await expect(field).toHaveValue(draft);
  await expect(card.getByText('Проверено вами', { exact: true })).toBeVisible();
  await page.reload();
  await showAnswers(page);
  await expect(field).toHaveValue(draft);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);

  await page.goto('./#/profile');
  const downloadPromise = page.waitForEvent('download');
  await page
    .getByRole('button', { name: 'Экспортировать', exact: true })
    .click();
  const download = await downloadPromise;
  const backupPath = (await download.path())!;
  const backup = JSON.parse(await readFile(backupPath, 'utf8'));
  expect(backup.version).toBe(2);
  expect(backup.workbookAnswers).toContainEqual(
    expect.objectContaining({
      taskId: 'wb-1a-p4-1a',
      value: draft,
      review: 'done',
    }),
  );
  expect(backup.attempts).toHaveLength(0);
  await page.goto('./#/workbook/wb-1a');
  await showAnswers(page);
  await field.fill('Temporary edit');
  await expect(card.getByRole('status')).toHaveText(
    'Ответ сохранён на устройстве',
  );
  await page.goto('./#/profile');
  await page.getByLabel('Импорт резервной копии').setInputFiles(backupPath);
  await page
    .getByRole('button', { name: 'Заменить данные этой копией', exact: true })
    .click();
  await expect(page.getByRole('status')).toContainText('Прогресс восстановлен');
  await page.goto('./#/workbook/wb-1a');
  await showAnswers(page);
  await expect(field).toHaveValue(draft);
  await expect(card.getByText('Проверено вами', { exact: true })).toBeVisible();
});

test('all Workbook pages download and unseen exercises and keys open offline', async ({
  page,
  context,
  browserName,
}) => {
  test.skip(
    browserName === 'webkit',
    'Playwright WebKit service workers differ from iOS; real-device verification remains separate.',
  );
  await page.goto('./#/workbook');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await page
    .getByRole('button', { name: 'Скачать все страницы', exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: 'Всё сохранено', exact: true }),
  ).toBeDisabled({ timeout: 30000 });
  await context.setOffline(true);
  await page.goto('./#/workbook/wb-12c');
  await page.reload();
  const image = page.locator('.workbook-source img').first();
  await expect(image).toBeVisible();
  await expect
    .poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0);
  await page
    .getByRole('button', { name: 'Следующая страница', exact: true })
    .first()
    .click();
  await expect(
    page.getByText('Workbook · страница 87', { exact: true }),
  ).toBeVisible();
  await expect
    .poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0);
  await page
    .getByRole('button', { name: 'Посмотреть ключи', exact: true })
    .click();
  await expect(
    page.getByRole('heading', { name: 'Ключи · 12C', exact: true }),
  ).toBeVisible();
  await expect
    .poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0);
  await context.setOffline(false);
});
