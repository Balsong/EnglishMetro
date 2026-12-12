# Backend — следующий этап

В текущем MVP сервера нет и он не нужен для обучения. Этот документ — контракт дальнейшего этапа, не заглушка работающего API.

Предлагается Supabase PostgreSQL / Auth / Edge Functions. Таблицы пользователя: progress, attempts, words, review_cards, review_history, notification_preferences. Во всех записях server user_id, updated_at, revision и idempotency key. RLS: authenticated user_id = auth.uid(). Service role доступен только на сервере.

Telegram initData проверяется Edge Function по официальному алгоритму HMAC, сроку auth_date и правилам повтора. Данные initDataUnsafe не подтверждают личность. После проверки выдаётся краткоживущая серверная сессия; секреты не попадают в frontend.

Синхронизация: локальный outbox, стабильные IDs, серверные revisions, повторяемые идемпотентные запросы. История попыток и повторений дополняется, не перезаписывается; конфликт прогресса требует слияния по упражнениям, а не только времени устройства. Удаления оформляются tombstones. До реализации не обещать синхронизацию между Safari и Telegram.

Бот: отдельный worker или Edge webhook, token из secret store. opt-in для напоминаний, часовой пояс пользователя, выключение в /settings, rate limit и дедупликация. Команды и настройка — TELEGRAM_SETUP.md.

Канал: drafts → preview → approval → publish. Защита от дублирования по publication_id и channel_id, журнал Telegram message_id, расписание на сервере. Права бота выдаёт владелец, публикация требует разрешения.
