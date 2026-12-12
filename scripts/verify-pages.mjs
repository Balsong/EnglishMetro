import { chromium, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
const browser = await chromium.launch();
const context = await browser.newContext();
const page = await context.newPage();
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
await page.goto('http://127.0.0.1:4174/EnglishMetro/#/lesson/1a_grammar');
await expect(
  page.getByRole('heading', {
    name: 'Выберите правильный вопрос о месте работы.',
    exact: true,
  }),
).toBeVisible();
await page.evaluate(async () => {
  await navigator.serviceWorker.ready;
});
await page.reload();
const scope = await page.evaluate(
  async () => (await navigator.serviceWorker.getRegistration())?.scope,
);
expect(scope).toBe('http://127.0.0.1:4174/EnglishMetro/');
const manifest = JSON.parse(
  readFileSync('private/pages-build/manifest.webmanifest', 'utf8'),
);
expect(manifest.start_url).toBe('/EnglishMetro/');
expect(manifest.scope).toBe('/EnglishMetro/');
await context.setOffline(true);
await page.reload();
await expect(
  page.getByRole('heading', {
    name: 'Выберите правильный вопрос о месте работы.',
    exact: true,
  }),
).toBeVisible();
expect(errors).toEqual([]);
console.log(
  'Pages base path, deep link, manifest, scope and offline reload: PASS',
);
await browser.close();
