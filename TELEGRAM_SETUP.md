# Подключение Telegram

В проекте уже подготовлены два локальных файла для заполнения. Они исключены из git. Токен в переписку присылать не нужно.

## Куда вписать значения

| Значение                 | Файл и переменная                               | Что указывать                                                                                    |
| ------------------------ | ----------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Username бота            | `.env.local` → `VITE_TELEGRAM_BOT_USERNAME`     | Имя без `@`, например `english_metro_bot`                                                        |
| Short name Mini App      | `.env.local` → `VITE_TELEGRAM_APP_SHORT_NAME`   | Для Main Mini App оставить пустым. Для именованного приложения — short name из BotFather         |
| Адрес приложения         | `.env.local` → `VITE_APP_URL`                   | Опубликованный HTTPS URL, включая путь проекта, например `https://OWNER.github.io/EnglishMetro/` |
| Публичный канал          | `.env.local` → `VITE_TELEGRAM_CHANNEL_USERNAME` | Необязательно: username канала без `@`                                                           |
| Секретный токен бота     | `backend/.env` → `TELEGRAM_BOT_TOKEN`           | Токен, выданный BotFather                                                                        |
| Ваш личный Telegram ID   | `backend/.env` → `TELEGRAM_ADMIN_ID`            | Числовой ID вашего аккаунта, не номер телефона и не username                                     |
| ID канала                | `backend/.env` → `TELEGRAM_CHANNEL_ID`          | Числовой chat ID канала, обычно начинается с `-100`. Для будущих публикаций                      |
| Адрес Mini App для бота  | `backend/.env` → `MINI_APP_URL`                 | Тот же HTTPS URL, что указан в `VITE_APP_URL`                                                    |
| Username бота на сервере | `backend/.env` → `TELEGRAM_BOT_USERNAME`        | То же имя без `@`, что в публичном файле                                                         |

Для Mini App ваш личный числовой ID не нужен: Telegram передаёт launch data при открытии приложения. Admin ID предназначен для будущей серверной проверки прав. ID самого бота в frontend отдельно не требуется.

`api_id` и `api_hash` из my.telegram.org для этой схемы Bot API / Mini App не требуются. Нужен токен бота из BotFather.

Файлы-примеры: `.env.example` и `backend/.env.example`. На другом компьютере можно скопировать их, не перезаписывая уже заполненные файлы:

```sh
cp -n .env.example .env.local
cp -n backend/.env.example backend/.env
```

Пример публичного файла с условными значениями:

```dotenv
VITE_TELEGRAM_BOT_USERNAME=english_metro_bot
VITE_TELEGRAM_APP_SHORT_NAME=
VITE_APP_URL=https://OWNER.github.io/EnglishMetro/
VITE_TELEGRAM_CHANNEL_USERNAME=
VITE_BASE_PATH=/EnglishMetro/
```

Все `VITE_*` доступны посетителю в коде страницы. Не добавляйте туда токен, приватные ID или пароли. Сборка отклоняет известные варианты секретных ключей с префиксом `VITE_`, не выводя их значения.

## Что работает после заполнения

После изменения `.env.local` перезапустите `npm run dev`, а production-сборку выполните заново через `npm run build`. В Профиле появятся «Открыть в Telegram» и ссылка на учебный канал, если соответствующие usernames заполнены. `VITE_APP_URL` используется при добровольной отправке прогресса через системное меню «Поделиться». Пустые настройки не мешают браузерной версии.

`backend/.env` сейчас — защищённое место для будущих серверных настроек. **Серверный бот пока не реализован и этот файл ещё не запускает команды, напоминания или публикации.** Для этих функций потребуется отдельный backend; GitHub Pages исполняет только frontend.

## Настройка в BotFather

1. Создайте бота через официальный [BotFather](https://t.me/BotFather), команда `/newbot`. Запишите токен только в `backend/.env`.
2. После согласованной публикации frontend получите HTTPS URL. `localhost` не подходит для запуска Mini App с телефона.
3. В `/mybots` выберите бота и настройте Main Mini App, указав этот URL. Для кнопки в чате настройте menu button через BotFather (`/setmenubutton`) или серверный метод `setChatMenuButton`.
4. Для Main Mini App используйте `https://t.me/BOT_USERNAME?startapp=lesson_1a_grammar`. Для именованного приложения: `https://t.me/BOT_USERNAME/SHORT_NAME?startapp=lesson_1a_grammar`.
5. Откройте ссылку из Telegram и проверьте тему, safe area, нативную кнопку назад и переход к уроку. Реальные клиенты пока не проверены.

Адрес GitHub Pages: `https://balsong.github.io/EnglishMetro/`. Автоматическая публикация из main настроена с разрешения владельца: DEPLOYMENT.md. Этот URL нужно указать в BotFather самостоятельно. При сборке в GitHub Actions публичные `VITE_TELEGRAM_*` и `VITE_APP_URL` берутся из repository variables; локальный `.env.local` на GitHub не загружается.

## Адаптер и доверие

Один frontend работает в браузере и Telegram. Адаптер динамически загружает SDK при наличии Telegram launch params, вызывает ready / expand, учитывает тему и content safe area, управляет BackButton / haptic и разбирает start parameter. Неизвестный урок ведёт на главную.

`start_param` используется для навигации. `initDataUnsafe` не подтверждает личность. Для серверных прав, включая доступ по `TELEGRAM_ADMIN_ID`, backend должен проверить подлинность `initData`, его срок и повторное использование. Не сохранять initData в analytics / localStorage / логи.

Safari, установленное PWA и Telegram WebView могут иметь раздельные хранилища. Пока перенос — через экспорт / импорт прогресса. Для офлайн-старта используйте PWA.

## Серверный этап

Планируемые команды: /start, /learn, /lesson, /words, /daily, /review, /progress, /settings, /help. Нужен сервер или Edge Function с секретами в окружении. Для публикаций канала — соответствующие права бота, preview, согласование, уникальные ID и журнал отправки. Напоминания — только по добровольному opt-in.

Официальные источники: [Mini Apps](https://core.telegram.org/bots/webapps), [получение токена](https://core.telegram.org/bots/tutorial#obtain-your-bot-token), [публичные переменные Vite](https://vite.dev/guide/env-and-mode).
