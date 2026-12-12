import { chromium } from '@playwright/test';
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
});
for (const [name, viewport] of [
  ['desktop', { width: 1440, height: 1100 }],
  ['mobile', { width: 430, height: 932 }],
]) {
  const page = await browser.newPage({ viewport });
  page.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
  await page.goto('http://127.0.0.1:4173');
  await page.getByRole('heading', { name: 'Сегодня' }).waitFor();
  await page.screenshot({ path: `private/${name}-home.png`, fullPage: true });
  console.log(
    name,
    await page.evaluate(() => ({
      width: innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      text: document.querySelector('main').innerText.slice(0, 200),
    })),
  );
  await page.close();
}
await browser.close();
