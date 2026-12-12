import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  BookOpen,
  Check,
  Clock3,
  Monitor,
  Moon,
  Share2,
  Sun,
  Target,
} from 'lucide-react';
import {
  db,
  exportBackup,
  parseBackup,
  restoreBackup,
  type Backup,
} from '../../storage/db';
import {
  miniAppUrl,
  telegramChannelUrl,
  telegramConfig,
} from '../../integrations/telegram/links';
import { importWords } from '../../storage/word-import';
import { summarize, dayKey } from '../../app/stats';
import { coreLessons, course } from '../../app/content';
import { PageHeading, Pill } from '../../components/ui';
import { messageOf, notify, safely } from '../../app/notifications';
function downloadJSON(value: unknown, filename: string) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(value, null, 2)], { type: 'application/json' }),
  );
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function ProfilePage() {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('metro-theme') ?? 'system';
    } catch {
      return 'system';
    }
  });
  const [period, setPeriod] = useState(7);
  const [backup, setBackup] = useState<Backup | null>(null);
  const [restoring, setRestoring] = useState(false);
  const data = useLiveQuery(async () => ({
    attempts: await db.attempts.toArray(),
    progress: await db.progress.toArray(),
    words: await db.words.count(),
    cards: await db.cards.toArray(),
    workbookDone: await db.workbookAnswers
      .filter((answer) => answer.review === 'done')
      .count(),
  }));
  const stats = summarize(data?.attempts ?? []);
  const days = Array.from({ length: period }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - period + 1 + i);
    return {
      date: d,
      count:
        data?.attempts.filter((a) => dayKey(a.at) === dayKey(d.getTime()))
          .length ?? 0,
    };
  });
  const completed = coreLessons.filter((l) =>
    data?.progress.some((p) => p.lessonId === l.id && p.completed),
  ).length;
  const graded = (data?.attempts ?? []).filter((a) => a.correct !== null);
  const report = (data?.attempts ?? []).filter(
    (a) => a.at >= days[0].date.setHours(0, 0, 0, 0),
  );
  const reportStats = summarize(report);
  function changeTheme(value: string) {
    try {
      localStorage.setItem('metro-theme', value);
    } catch {
      notify('Настройка темы действует до закрытия страницы');
    }
    document.documentElement.dataset.theme = value;
    setTheme(value);
  }
  async function readBackup(file: File | undefined) {
    if (!file) return;
    if (file.size > 25 * 1024 * 1024) {
      notify('Максимальный размер копии — 25 МБ');
      return;
    }
    try {
      setBackup(parseBackup(JSON.parse(await file.text())));
    } catch {
      setBackup(null);
      notify(
        'Не удалось прочитать копию: неверный формат или версия. Данные не изменены.',
      );
    }
  }
  async function restore() {
    if (!backup || restoring) return;
    setRestoring(true);
    try {
      await restoreBackup(backup);
      setBackup(null);
      notify('Прогресс восстановлен');
    } catch (error) {
      notify(messageOf(error));
    } finally {
      setRestoring(false);
    }
  }
  async function readWords(file: File | undefined) {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      notify('Максимальный размер — 5 МБ');
      return;
    }
    try {
      const count = await importWords(JSON.parse(await file.text()));
      notify(`Добавлено слов: ${count}. Совпадающие слова пропущены.`);
    } catch {
      notify('Неверный формат словаря. Данные не изменены.');
    }
  }
  async function share() {
    const text = `Мой путь в English Metro: ${completed} микроуроков, ${data?.words ?? 0} слов, ${stats.activeDays} дней с английским.`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'English Metro',
          text,
          ...(telegramConfig.appUrl ? { url: telegramConfig.appUrl } : {}),
        });
      } catch (error) {
        if (!(error instanceof DOMException && error.name === 'AbortError'))
          notify(messageOf(error));
      }
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(text);
      notify('Текст прогресса скопирован');
    } else notify(text);
  }
  return (
    <>
      <PageHeading
        eyebrow="Статистика и настройки"
        title="Мой прогресс"
        description="Завершённые уроки, точность ответов и время занятий."
      >
        <button className="button secondary" onClick={() => void safely(share)}>
          <Share2 size={18} />
          Поделиться
        </button>
      </PageHeading>
      <div className="stat-grid">
        {[
          [Clock3, Math.floor(stats.seconds / 60), 'минут обучения'],
          [BookOpen, completed, 'микроуроков завершено'],
          [
            Target,
            stats.accuracy === null ? '—' : `${stats.accuracy}%`,
            'точность проверяемых ответов',
          ],
          [Check, data?.words ?? 0, 'слов в коллекции'],
        ].map(([Icon, value, label]) => {
          const I = Icon as typeof Clock3;
          return (
            <div className="card stat-tile" key={String(label)}>
              <I size={22} />
              <strong>{String(value)}</strong>
              <span>{String(label)}</span>
            </div>
          );
        })}
      </div>
      <div className="profile-grid">
        <section className="card activity-card">
          <div className="section-heading">
            <h3>Занятия по дням</h3>
            <div className="segmented">
              {[7, 30].map((n) => (
                <button
                  key={n}
                  className={period === n ? 'active' : ''}
                  onClick={() => setPeriod(n)}
                >
                  {n === 7 ? 'Неделя' : 'Месяц'}
                </button>
              ))}
            </div>
          </div>
          <div
            className="activity-chart"
            role="img"
            aria-label={`Активность за ${period} дней: ${report.length} ответов`}
          >
            {days.map(({ date, count }, i) => (
              <div
                className="activity-bar"
                key={i}
                title={`${date.toLocaleDateString('ru-RU')}: ${count} ответов`}
              >
                <div
                  style={{
                    height: `${Math.max(3, Math.min(100, (count / Math.max(1, ...days.map((d) => d.count))) * 100))}%`,
                  }}
                  className={count ? 'has-activity' : ''}
                />
                <small>
                  {period === 7
                    ? date.toLocaleDateString('ru-RU', { weekday: 'short' })
                    : i % 5 === 0
                      ? date.getDate()
                      : ''}
                </small>
              </div>
            ))}
          </div>
          <p className="small muted">
            За период: {report.length} ответов ·{' '}
            {Math.floor(reportStats.seconds / 60)} мин · точность{' '}
            {reportStats.accuracy ?? '—'}
            {reportStats.accuracy !== null ? '%' : ''}. Пропущенные дни ни на
            что не влияют.
          </p>
        </section>
        <section className="card skills-card">
          <h3>Навыки и темы</h3>
          {['1A', '1B', '1C'].map((unit) => {
            const answers = graded.filter((a) => a.skills.includes(unit));
            const accuracy = answers.length
              ? Math.round(
                  (answers.filter((a) => a.correct).length / answers.length) *
                    100,
                )
              : null;
            return (
              <div className="skill-row" key={unit}>
                <div>
                  <strong>
                    {unit} ·{' '}
                    {unit === '1A'
                      ? 'Вопросы'
                      : unit === '1B'
                        ? 'Present Simple'
                        : 'Present Continuous'}
                  </strong>
                  <span>
                    {accuracy === null
                      ? 'Нет данных'
                      : `${accuracy}% · ${answers.length} ответов`}
                  </span>
                </div>
                <div className="progress-track">
                  <div style={{ width: `${accuracy ?? 0}%` }} />
                </div>
              </div>
            );
          })}
          <p className="small muted">
            Это результаты упражнений, не оценка CEFR. Reading / Listening с
            текстом не разделены; Writing и Speaking требуют самопроверки.
          </p>
        </section>
      </div>
      <section className="card settings-card">
        <h3>Настройки</h3>
        <div className="setting-row">
          <div>
            <strong>Оформление</strong>
            <p>Светлая, тёмная или как на устройстве</p>
          </div>
          <div className="theme-selector">
            {[
              ['light', 'Светлая', Sun],
              ['dark', 'Тёмная', Moon],
              ['system', 'Системная', Monitor],
            ].map(([value, label, Icon]) => {
              const I = Icon as typeof Sun;
              return (
                <button
                  key={String(value)}
                  className={theme === value ? 'active' : ''}
                  aria-label={String(label)}
                  aria-pressed={theme === value}
                  onClick={() => changeTheme(String(value))}
                >
                  <I size={18} />
                  <span>{String(label)}</span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="setting-row">
          <div>
            <strong>Данные хранятся на этом устройстве</strong>
            <p>
              Облачная синхронизация пока не подключена. Safari и Telegram могут
              хранить прогресс отдельно.
            </p>
          </div>
          <Pill tone="green">Локально</Pill>
        </div>
      </section>
      {(miniAppUrl || telegramChannelUrl) && (
        <section className="card settings-card">
          <h3>Telegram</h3>
          <div className="telegram-actions">
            {miniAppUrl && (
              <a
                href={miniAppUrl}
                className="button secondary"
                target="_blank"
                rel="noreferrer"
              >
                Открыть в Telegram
              </a>
            )}
            {telegramChannelUrl && (
              <a
                href={telegramChannelUrl}
                className="button secondary"
                target="_blank"
                rel="noreferrer"
              >
                Учебный канал
              </a>
            )}
            <p>
              Прогресс в Telegram может храниться отдельно. Для переноса
              используйте резервную копию.
            </p>
          </div>
        </section>
      )}
      <section className="card backup-card">
        <h3>Резервная копия</h3>
        <p>
          Сохрани прогресс, ответы основного курса и Workbook, словарь и историю
          повторений в JSON. Браузер может очистить локальные данные.
        </p>
        <div className="backup-actions">
          <button
            className="button secondary"
            onClick={() =>
              void safely(async () =>
                downloadJSON(
                  await exportBackup(),
                  `english-metro-${dayKey(Date.now())}.json`,
                ),
              )
            }
          >
            <ArrowDownToLine size={18} />
            Экспортировать
          </button>
          <label className="button secondary file-input-label">
            <ArrowUpFromLine size={18} />
            Выбрать копию
            <input
              type="file"
              accept="application/json,.json"
              aria-label="Импорт резервной копии"
              onChange={(ev) => {
                void readBackup(ev.target.files?.[0]);
                ev.target.value = '';
              }}
            />
          </label>
          <button
            className="text-button"
            onClick={() =>
              void safely(async () =>
                downloadJSON(
                  { version: 1, words: await db.words.toArray() },
                  'english-metro-words.json',
                ),
              )
            }
          >
            Экспорт словаря
          </button>
        </div>
        <label className="button secondary file-input-label word-import">
          <ArrowUpFromLine size={18} />
          Импорт словаря
          <input
            type="file"
            accept="application/json,.json"
            aria-label="Импорт словаря"
            onChange={(event) => {
              void readWords(event.target.files?.[0]);
              event.target.value = '';
            }}
          />
        </label>
        {backup && (
          <div className="restore-preview">
            <strong>
              Копия от {new Date(backup.exportedAt).toLocaleString('ru-RU')}
            </strong>
            <p>
              {backup.progress.length} записей прогресса · {backup.words.length}{' '}
              слов · {backup.attempts.length} ответов курса ·{' '}
              {backup.workbookAnswers.length} ответов Workbook. Восстановление
              заменит текущие учебные данные на этом устройстве.
            </p>
            <button
              className="button primary"
              disabled={restoring}
              onClick={() => void restore()}
            >
              {restoring ? 'Восстанавливаем…' : 'Заменить данные этой копией'}
            </button>
            <button className="text-button" onClick={() => setBackup(null)}>
              Отмена
            </button>
          </div>
        )}
        <p className="small muted">
          Workbook: проверено вами {data?.workbookDone ?? 0} блоков. Резервные
          копии старой версии поддерживаются; в них нет ответов Workbook.
        </p>
      </section>
      <section className="about-note">
        <strong>English Metro · 0.2.0</strong>
        <p>
          Независимый образовательный проект. Не связан с Oxford University
          Press. Основной курс: {course.lessons.length} авторская сессия в
          предварительной версии. Отдельный Workbook содержит задания из
          предоставленного владельцем English File Pre-intermediate Fourth
          Edition, с ответами для самопроверки. Достижение B2 потребует
          дальнейшей программы.
        </p>
      </section>
    </>
  );
}
