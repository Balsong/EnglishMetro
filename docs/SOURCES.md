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

GitHub Actions сверены с официальными README: [checkout](https://github.com/actions/checkout), [setup-node](https://github.com/actions/setup-node), [upload-artifact](https://github.com/actions/upload-artifact) — v7; [Pages workflow](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) и README upload-pages-artifact / deploy-pages — v3 / v4. Workflow подготовлен, на GitHub ещё не запускался.
