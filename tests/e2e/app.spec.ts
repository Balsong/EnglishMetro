import { expect, test } from '@playwright/test';
test('dashboard, navigation and responsive layout', async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Сегодня' })).toBeVisible();
  await page.screenshot({
    path: `test-results/${testInfo.project.name}-home.png`,
    fullPage: true,
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.getByRole('main').getByRole('link', { name: 'Весь курс' }).click();
  await expect(
    page.getByRole('heading', { name: 'Курс английского' }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});
test('checks answers, explains mistakes and resumes on reload', async ({
  page,
}) => {
  await page.goto('./#/lesson/1a_vocabulary');
  await page
    .getByRole('button', { name: 'What are you doing?', exact: false })
    .click();
  await page.getByRole('button', { name: 'Проверить ответ' }).click();
  await expect(page.getByText('Пока неверно')).toBeVisible();
  await expect(
    page.getByText('Правильный ответ:', { exact: false }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole('heading', { name: 'Соедините выражение с переводом.' }),
  ).toBeVisible();
  await page.getByLabel('Перевод: get up').selectOption('вставать');
  await page.getByLabel('Перевод: go to work').selectOption('ехать на работу');
  await page.getByLabel('Перевод: live in').selectOption('жить в');
  await page.getByRole('button', { name: 'Проверить ответ' }).click();
  await expect(page.getByText('Верно')).toBeVisible();
});
test('completes diagnostic and recommends Foundation honestly', async ({
  page,
}) => {
  await page.goto('./#/lesson/diagnostic');
  for (let i = 0; i < 10; i++) {
    if (i === 3) {
      for (const token of ['Where', 'do', 'you', 'live'])
        await page.getByRole('button', { name: token, exact: true }).click();
    } else await page.locator('.answer-option').first().click();
    await expect(
      page.getByRole('button', { name: 'Нужна подсказка?' }),
    ).toHaveCount(0);
    await page.getByRole('button', { name: 'Проверить ответ' }).click();
    await page
      .getByRole('button', {
        name: i === 9 ? 'Посмотреть результат' : 'Дальше',
        exact: true,
      })
      .click();
  }
  await expect(
    page.getByRole('heading', { name: 'Начните с Foundation A1' }),
  ).toBeVisible();
  await expect(
    page.getByText('Listening и Speaking не оценены.', { exact: false }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole('heading', { name: 'Ваша отправная точка найдена' }),
  ).toBeVisible();
});
test('personal dictionary, favorite and spaced repetition persist', async ({
  page,
}) => {
  await page.goto('./#/vocabulary');
  await page.getByLabel('Поиск слов').fill('commute');
  await page
    .getByRole('button', { name: 'Добавить в мой словарь', exact: true })
    .click();
  await page.getByRole('button', { name: 'В избранное: commute' }).click();
  await page.getByRole('button', { name: 'Избранное', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'commute', exact: true }),
  ).toBeVisible();
  await page.goto('./#/review');
  await page.getByRole('button', { name: 'Показать значение' }).click();
  await expect(
    page.getByRole('heading', { name: 'ездить на работу' }),
  ).toBeVisible();
  await page
    .getByRole('button', { name: 'Помню', exact: false })
    .filter({ hasText: 'По расписанию' })
    .click();
  await expect(
    page.getByRole('heading', { name: 'На сегодня достаточно' }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole('heading', { name: 'Всё повторено' }),
  ).toBeVisible();
});
test('backup export/import and invalid file preserve data', async ({
  page,
}) => {
  await page.goto('./#/vocabulary');
  await page
    .getByRole('button', { name: 'Добавить в мой словарь', exact: true })
    .first()
    .click();
  await page.goto('./#/profile');
  const downloadPromise = page.waitForEvent('download');
  await page
    .getByRole('button', { name: 'Экспортировать', exact: true })
    .click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/english-metro-.*\.json/);
  await page.getByLabel('Импорт резервной копии').setInputFiles({
    name: 'invalid.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{"version":500}'),
  });
  await expect(page.getByRole('status')).toContainText('Данные не изменены');
  await page
    .getByLabel('Импорт резервной копии')
    .setInputFiles((await download.path())!);
  await expect(
    page.getByText('1 слов · 0 ответов', { exact: false }),
  ).toBeVisible();
  await page
    .getByRole('button', { name: 'Заменить данные этой копией' })
    .click();
  await expect(page.getByRole('status')).toContainText('Прогресс восстановлен');
});
test('theme and quick session selection work', async ({ page }) => {
  await page.goto('./#/profile');
  await page.getByRole('button', { name: 'Тёмная', exact: true }).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.goto('./');
  await page.getByRole('button', { name: '3 мин', exact: true }).click();
  await page.getByRole('link', { name: 'Начать занятие' }).click();
  await expect(
    page.getByText('3 минуты для себя', { exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
test('offline package, reload and lesson persistence without network', async ({
  page,
  context,
  browserName,
}) => {
  test.skip(
    browserName === 'webkit',
    'Playwright WebKit service workers differ from iOS; real-device checklist covers PWA.',
  );
  await page.goto('./');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await page.goto('./#/offline');
  await expect(
    page.getByRole('heading', { name: 'Приложение готово к работе без сети' }),
  ).toBeVisible();
  await page
    .getByRole('button', { name: 'Скачать', exact: true })
    .first()
    .click();
  await expect(page.getByText('Скачан', { exact: true })).toBeVisible();
  await context.setOffline(true);
  await page.reload();
  await expect(
    page.getByRole('heading', { name: 'Офлайн-материалы' }),
  ).toBeVisible();
  await page.goto('./#/lesson/1a_vocabulary');
  await page
    .getByRole('button', { name: 'What do you do?', exact: false })
    .click();
  await page.getByRole('button', { name: 'Проверить ответ' }).click();
  await expect(page.getByText('Верно')).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole('heading', { name: 'Соедините выражение с переводом.' }),
  ).toBeVisible();
  await context.setOffline(false);
});

test('correcting the last queued mistake keeps feedback visible', async ({
  page,
}) => {
  await page.goto('./#/lesson/1a_vocabulary');
  await page.locator('.answer-option').first().click();
  await page.getByRole('button', { name: 'Проверить ответ' }).click();
  await expect(page.getByText('Пока неверно')).toBeVisible();
  await page.goto('./#/errors');
  await page
    .getByRole('button', { name: 'What do you do?', exact: false })
    .click();
  await page.getByRole('button', { name: 'Проверить ответ' }).click();
  await expect(page.getByText('Верно')).toBeVisible();
  await page.getByRole('button', { name: 'Посмотреть результат' }).click();
  await expect(
    page.getByRole('heading', { name: 'Урок завершён' }),
  ).toBeVisible();
  await page.goto('./');
  await page.goto('./#/errors');
  await expect(
    page.getByRole('heading', { name: 'Пока нет ошибок на повторение' }),
  ).toBeVisible();
});
test('custom word and dictionary import are usable', async ({ page }) => {
  await page.goto('./#/vocabulary');
  await page
    .getByRole('button', { name: 'Добавить слово', exact: true })
    .click();
  await page
    .getByRole('textbox', { name: 'По-английски', exact: true })
    .fill('deploy');
  await page
    .getByRole('textbox', { name: 'Перевод', exact: true })
    .fill('развёртывать');
  await page
    .getByRole('textbox', { name: 'Пример на английском', exact: true })
    .fill('We deploy the app.');
  await page
    .getByRole('textbox', { name: 'Перевод примера', exact: true })
    .fill('Мы развёртываем приложение.');
  await page.getByRole('button', { name: 'Сохранить', exact: true }).click();
  await page.getByRole('button', { name: 'Мои слова', exact: false }).click();
  await expect(
    page.getByRole('heading', { name: 'deploy', exact: true }),
  ).toBeVisible();
  await page.goto('./#/profile');
  const word = {
    id: 'my_word',
    word: 'server',
    translation: 'сервер',
    ipa: '',
    part: 'noun',
    meaning: 'A computer providing a service.',
    example: 'The server is ready.',
    exampleRu: 'Сервер готов.',
    category: 'Мои слова',
    level: 'A2',
    related: [],
  };
  await page.getByLabel('Импорт словаря', { exact: true }).setInputFiles({
    name: 'words.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ version: 1, words: [word] })),
  });
  await expect(page.getByRole('status')).toContainText('Добавлено слов: 1');
  await page.goto('./#/vocabulary');
  await page.getByRole('button', { name: 'Мои слова', exact: false }).click();
  await expect(
    page.getByRole('heading', { name: 'server', exact: true }),
  ).toBeVisible();
});

test('help dialog supports keyboard dismissal and returns focus', async ({
  page,
}, info) => {
  await page.goto('./');
  if (info.project.name.startsWith('mobile'))
    await page
      .getByRole('button', { name: 'Открыть меню', exact: true })
      .click();
  const help = page.getByRole('button', {
    name: 'Как это работает',
    exact: true,
  });
  await help.click();
  await expect(
    page.getByRole('dialog', { name: 'Как устроены занятия' }),
  ).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(help).toBeFocused();
});
