import { chromium, expect } from '@playwright/test';
const browser = await chromium.launch();
const routes = [
  ['today', '/'],
  ['course', '/#/course'],
  ['vocabulary', '/#/vocabulary'],
  ['practice', '/#/practice'],
  ['grammar', '/#/grammar'],
  ['lesson', '/#/lesson/1a_grammar'],
  ['profile', '/#/profile'],
  ['offline', '/#/offline'],
];
const failures = [];
for (const width of [320, 390, 768, 1024, 1440]) {
  const page = await browser.newPage({
    viewport: { width, height: width < 761 ? 844 : 1000 },
  });
  page.on('pageerror', (error) => failures.push(`${width}: ${error.message}`));
  for (const [name, path] of routes) {
    await page.goto(`http://127.0.0.1:4173${path}`);
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('main')).toBeVisible();
    const layout = await page.evaluate(() => ({
      width: innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      font: document.fonts.check('16px "Golos Text"'),
    }));
    if (layout.scrollWidth > layout.width || !layout.font)
      failures.push(`${name} ${width}: ${JSON.stringify(layout)}`);
    if (width === 390 || width === 1440)
      await page.screenshot({
        path: `private/design-v2/${name}-${width}.png`,
        fullPage: true,
      });
  }
  await page.close();
}
const dark = await browser.newPage({
  viewport: { width: 390, height: 844 },
  colorScheme: 'dark',
});
await dark.goto('http://127.0.0.1:4173');
await dark.evaluate(() => document.fonts.ready);
await dark.screenshot({
  path: 'private/design-v2/today-dark.png',
  fullPage: true,
});
await dark.close();
await browser.close();
console.log(JSON.stringify({ screens: 40, failures }, null, 2));
if (failures.length) process.exitCode = 1;
