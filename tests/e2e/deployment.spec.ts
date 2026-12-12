import { expect, test } from '@playwright/test';
test('Pages deep link, manifest, icons and local font use the configured base', async ({
  page,
  request,
  baseURL,
}) => {
  const base = new URL(baseURL!).pathname;
  const failed: string[] = [];
  page.on('pageerror', (error) => failed.push(error.message));
  page.on('response', (response) => {
    if (response.url().startsWith(baseURL!) && response.status() >= 400)
      failed.push(`${response.status()} ${response.url()}`);
  });
  const response = await request.get('manifest.webmanifest');
  expect(response.ok()).toBe(true);
  const manifest = await response.json();
  expect(manifest.scope).toBe(base);
  expect(manifest.start_url).toBe(base);
  for (const icon of manifest.icons) {
    const url = new URL(icon.src, response.url()).href;
    expect(url.startsWith(baseURL!)).toBe(true);
    expect((await request.get(url)).ok()).toBe(true);
  }
  await page.goto('./#/lesson/1a_grammar');
  await expect(
    page.getByRole('heading', {
      name: 'Выберите правильный вопрос о месте работы.',
      exact: true,
    }),
  ).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  expect(
    await page.evaluate(() =>
      [...document.fonts].some(
        (font) =>
          font.family.replaceAll('"', '') === 'Golos Text' &&
          font.status === 'loaded',
      ),
    ),
  ).toBe(true);
  await page.reload();
  await expect(
    page.getByRole('heading', {
      name: 'Выберите правильный вопрос о месте работы.',
      exact: true,
    }),
  ).toBeVisible();
  expect(failed).toEqual([]);
});
