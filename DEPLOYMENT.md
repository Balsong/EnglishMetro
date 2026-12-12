# CI/CD и GitHub Pages

Стек: React 19, TypeScript strict, Vite 8, Tailwind 4, Dexie / IndexedDB, HashRouter, vite-plugin-pwa / Workbox. Сайт собирается в статический `dist/`; сервер для учебных функций MVP не нужен.

## Автоматическая публикация

Владелец разрешил публикацию и выбрал GitHub Actions в Settings → Pages. Workflow `.github/workflows/deploy.yml` запускается при push в `main`, Pull Request в `main` и вручную через workflow_dispatch.

1. Node.js 24 LTS и воспроизводимая установка `npm ci` по lockfile.
2. Расчёт GitHub Pages base path и публичного URL.
3. Prettier, ESLint, TypeScript, unit tests, валидация учебных материалов и production build (`npm run check`).
4. `npm run verify:build`: пути JS / CSS / иконок, manifest scope / start_url, наличие шрифта в офлайн-кеше, отсутствие PDF, приватных файлов и токенов в артефакте.
5. `npm audit --audit-level=moderate`.
6. Playwright Chromium / Firefox / WebKit и мобильные проекты на той же production-сборке с тем же base path.
7. Отчёт тестирования сохраняется как артефакт на 7 дней.
8. Для `main` успешный `dist/` передаётся в Pages и публикуется отдельным job с `pages: write` и `id-token: write`.

Pull Request проходит проверки без публикации. Отдельная переменная `ENABLE_PAGES` больше не нужна. Одновременные запуски одной ветки отменяют устаревшие; сбой проверки блокирует deploy. Предыдущая опубликованная версия остаётся доступной при неудачной новой сборке.

По просьбе владельца добавлен явный параметр ручного запуска `run_tests` (по умолчанию true). При false пропускаются только unit / Playwright и загрузка их отчёта; форматирование, линтер, TypeScript, валидация всех материалов, production build, проверка артефакта и аудит обязательны. Обычные push и Pull Request всегда выполняют тесты. Для публикации Workbook без тестов используется коммит с `[skip ci]` и отдельный workflow_dispatch с `run_tests=false`; режим отражается в summary запуска. Это разовая настройка запуска, не выключение CI для следующих изменений.

Стандартный адрес проекта: https://balsong.github.io/EnglishMetro/.

## Base path и маршруты

`scripts/pages-env.mjs` получает `GITHUB_REPOSITORY` и записывает переменные в GITHUB_ENV:

- Для `Balsong/EnglishMetro`: `VITE_BASE_PATH=/EnglishMetro/`.
- Для репозитория `OWNER.github.io`: `/`.
- `VITE_APP_URL` по умолчанию: `https://OWNER.github.io/REPOSITORY/`.

Для собственного домена можно задать repository variables `PAGES_BASE_PATH=/` и `VITE_APP_URL=https://your-domain.example/`, затем выполнить новый запуск workflow. Путь должен начинаться и заканчиваться `/`.

HashRouter даёт прямую ссылку `https://balsong.github.io/EnglishMetro/#/lesson/1a_grammar`. Путь до `#` всегда ведёт к существующему index.html, поэтому server rewrites и подмена 404.html не нужны. Vite, manifest, scope service worker, локальный шрифт, иконки и пакеты используют один base.

## Публичные настройки Telegram

Repository Settings → Secrets and variables → Actions → Variables:

| Переменная                       | Значение по умолчанию              |
| -------------------------------- | ---------------------------------- |
| `VITE_TELEGRAM_BOT_USERNAME`     | `ENGLISHMETRO_bot`                 |
| `VITE_TELEGRAM_APP_SHORT_NAME`   | Пусто — Main Mini App              |
| `VITE_TELEGRAM_CHANNEL_USERNAME` | Пусто                              |
| `VITE_APP_URL`                   | Автоматический URL Pages           |
| `PAGES_BASE_PATH`                | Автоматически из имени репозитория |

Это публичные значения, включаемые в frontend. Секреты бота, admin ID, channel ID и Supabase service role сюда не передаются. `.env.local` и `backend/.env` не публикуются и не используются CI. Серверный бот пока не реализован.

## Локальная проверка точно как на Pages

```sh
npm ci
VITE_BASE_PATH=/EnglishMetro/ npm run check
VITE_BASE_PATH=/EnglishMetro/ npm run verify:build
VITE_BASE_PATH=/EnglishMetro/ PLAYWRIGHT_PORT=4180 npm run test:e2e
VITE_BASE_PATH=/EnglishMetro/ npm run preview -- --port 4173
```

Откройте http://127.0.0.1:4173/EnglishMetro/. Для обычной локальной сборки без префикса используйте `npm run build` и `npm run preview`. Playwright по умолчанию работает с `/`; переменная VITE_BASE_PATH позволяет повторить тесты с production-префиксом.

Проверка артефакта не загружает исходный PDF и закрытые материалы: Vite копирует только public/. В `dist/` не должно быть private/, .env, .git и PDF.

Исключение для предоставленного Workbook разрешено владельцем: в public/workbook/ находятся 98 подготовленных WebP-страниц. Проверка артефакта требует их наличия, но не включает изображения в обязательный precache PWA. Исходные PDF по-прежнему не публикуются.

## Проверка после публикации

Проверьте успешный запуск deploy.yml на конкретном commit SHA, HTTPS-страницу, прямую ссылку урока, загрузку JS / CSS / шрифта / иконок / manifest, scope service worker и офлайн-перезагрузку. При обновлении открытое приложение предлагает «Обновить»; сохранённый IndexedDB не удаляется.

Отчёт конкретного развёртывания фиксируется в docs/TESTING.md. Реальные iPhone и Telegram WebView требуют отдельной ручной проверки. Для отката опубликуйте проверенный старый коммит; учитывайте совместимость схемы IndexedDB.
