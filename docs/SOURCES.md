# Источники технических решений

Проверены перед установкой зависимостей 12 декабря 2026 года. Фактические версии зафиксированы в package-lock.json; воспроизводимая установка — npm ci.

- Vite: https://vite.dev/guide/ — требования Node и React/TypeScript.
- Tailwind: https://tailwindcss.com/docs/installation/using-vite — интеграция через @tailwindcss/vite.
- Vite PWA: https://vite-pwa-org.netlify.app/guide/service-worker-strategies-and-behaviors — generateSW; https://vite-pwa-org.netlify.app/guide/static-assets.html — precache.
- Dexie: https://dexie.org/docs/Tutorial/React — реактивные запросы IndexedDB.
- React Router: https://reactrouter.com/start/declarative/installation — declarative router; для статического хостинга используется HashRouter.
- Zod: https://zod.dev/basics — parse внешних JSON.
- Vitest: https://vitest.dev/guide/.
- Telegram: https://core.telegram.org/bots/webapps — ready, expand, theme, back button, safe area, initData и startapp.

Зависимости не требуют платных сервисов. Overrides glob/minimatch устраняют предупреждения npm audit в цепочке Workbox; обязательно проверять сборку после обновления.

GitHub Actions: [checkout](https://github.com/actions/checkout), [setup-node](https://github.com/actions/setup-node), [upload-artifact](https://github.com/actions/upload-artifact) — v7; [configure-pages](https://github.com/actions/configure-pages) — v6; [upload-pages-artifact](https://github.com/actions/upload-pages-artifact) и [deploy-pages](https://github.com/actions/deploy-pages) — v5. Схема публикации — [custom Pages workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages). Фактический результат каждого запуска доступен в [Actions проекта](https://github.com/Balsong/EnglishMetro/actions/workflows/deploy.yml).
