# Развёртывание

Публикация ещё не выполнена. Для любой операции с удалённым репозиторием и развёртывания требуется явное разрешение владельца.

## Локальная production-версия

```sh
npm ci
npm run check
npm run preview
```

Сборка находится в dist/. Vite копирует только public/; assets/ и private/ не публикуются. Проверьте артефакт перед загрузкой.

## GitHub Pages

1. После разрешения создайте или подключите репозиторий и основную ветку main. Не добавляйте PDF.
2. GitHub Settings → Pages → Source: GitHub Actions.
3. Создайте repository variable `ENABLE_PAGES=true` только после разрешения публикации. По умолчанию workflow выполняет проверки, но deploy отключён.
4. Workflow сам вычисляет base: `/REPOSITORY_NAME/` для project Pages и `/` для `OWNER.github.io`. Для собственного домена задайте repository variable `PAGES_BASE_PATH=/`.
5. При push в main после проверок выполняется build и deploy. Pull Request не публикуется. Возможен ручной workflow_dispatch.

Вручную для project path:

```sh
VITE_BASE_PATH=/EnglishMetro/ npm run build
npm run preview
```

Открывайте URL с соответствующим префиксом. HashRouter даёт ссылки вида `https://OWNER.github.io/EnglishMetro/#/lesson/1a_grammar`, без server rewrites. Manifest start_url и scope, JS/CSS, JSON и service worker используют один base. Базовый путь должен начинаться и заканчиваться `/`.

После первого развёртывания проверьте сеть → installed SW → обновление → airplane mode → reload. Перед повторным развёртыванием версия не должна стирать IndexedDB. Для отката опубликуйте проверенный старый артефакт; учитывайте, что данные могли перейти на более новую схему.

Секреты бота и Supabase service role сюда не передаются. Серверный этап разворачивается отдельно.
