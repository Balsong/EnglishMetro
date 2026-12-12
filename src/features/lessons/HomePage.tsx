import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Link } from 'react-router-dom';
import {
  ArrowDownToLine,
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Clock3,
  RotateCcw,
  Target,
} from 'lucide-react';
import { db } from '../../storage/db';
import { recommendLesson } from '../../algorithms/recommendation';
import { coreLessons, course } from '../../app/content';
import { summarize, dayKey } from '../../app/stats';
export function HomePage() {
  const [minutes, setMinutes] = useState(5);
  const [now] = useState(() => Date.now());
  const data = useLiveQuery(async () => ({
    progress: await db.progress.toArray(),
    attempts: await db.attempts.toArray(),
    words: await db.words.count(),
    due: await db.cards.where('due').belowOrEqual(Date.now()).count(),
    mistakes: await db.mistakes.count(),
  }));
  const progress = data?.progress ?? [];
  const stats = summarize(data?.attempts ?? [], now);
  const completed = coreLessons.filter((l) =>
    progress.some((p) => p.lessonId === l.id && p.completed),
  ).length;
  const current = recommendLesson(course.lessons, progress);
  const diagnostic = progress.find((p) => p.lessonId === 'diagnostic');
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + i);
    return d;
  });
  const date = new Date(now).toLocaleDateString('ru-RU', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  return (
    <>
      <div className="home-header">
        <div>
          <h1>Сегодня</h1>
          <p className="home-date">{date}</p>
        </div>
        <Link to="/offline" className="download-link">
          <ArrowDownToLine size={18} />
          <span>Загрузки</span>
        </Link>
      </div>
      <div className="home-layout">
        <div className="home-main">
          <section
            className="next-session"
            aria-labelledby="next-session-title"
          >
            <div className="session-caption">
              <span className="line-marker">
                {diagnostic?.completed ? current.unit : 'Старт'}
              </span>
              <span>
                {diagnostic?.completed
                  ? current.kind === 'foundation'
                    ? 'Foundation A1'
                    : 'File 1 / Everyday Communication'
                  : 'Входная диагностика'}
              </span>
            </div>
            <h2 id="next-session-title">
              {diagnostic?.completed
                ? current.title
                : diagnostic
                  ? 'Продолжим диагностику'
                  : 'Проверим основы английского'}
            </h2>
            <p>
              {diagnostic?.completed
                ? current.subtitle
                : 'Десять вопросов помогут выбрать подходящий старт: основы A1 или первый раздел курса.'}
            </p>
            <div className="session-action">
              <Link
                className="button primary"
                to={`/lesson/${diagnostic?.completed ? current.id : 'diagnostic'}`}
              >
                {diagnostic?.completed
                  ? 'Продолжить урок'
                  : diagnostic
                    ? 'Продолжить диагностику'
                    : 'Пройти диагностику'}
                <ArrowRight size={20} />
              </Link>
              <span className="session-duration">
                <Clock3 size={16} />
                {diagnostic?.completed ? current.minutes : 7} минут
              </span>
            </div>
            <div className="session-bottom">
              <span>
                {diagnostic?.completed
                  ? 'Прогресс сохраняется после каждого ответа'
                  : 'Без подсказок. Можно прерваться и вернуться.'}
              </span>
              <span>
                {diagnostic?.completed
                  ? 'Локальное сохранение'
                  : 'Не экзамен CEFR'}
              </span>
            </div>
          </section>
          <section className="quick-session">
            <div className="section-heading">
              <h2>Есть несколько минут?</h2>
              <span className="muted">Практика File 1</span>
            </div>
            <div className="quick-controls">
              <div
                className="time-selector"
                role="group"
                aria-label="Время занятия"
              >
                {[3, 5, 10, 15].map((n) => (
                  <button
                    key={n}
                    className={n === minutes ? 'active' : ''}
                    onClick={() => setMinutes(n)}
                    aria-pressed={n === minutes}
                  >
                    {n}
                    <span>мин</span>
                  </button>
                ))}
              </div>
              <Link
                className="button secondary"
                to={`/quick?minutes=${minutes}`}
              >
                Начать занятие
                <ArrowRight size={18} />
              </Link>
            </div>
          </section>
          <Link to="/workbook" className="workbook-home-link card">
            <BookOpen size={25} />
            <div>
              <span className="eyebrow">WORKBOOK · 12 FILES</span>
              <h3>Практика по всей тетради</h3>
              <p>98 страниц, задания и ключи. Ответы остаются на устройстве.</p>
            </div>
            <ChevronRight size={20} />
          </Link>
          <section className="home-course">
            <div className="section-heading">
              <div>
                <span className="section-label">Основной курс</span>
                <h2>Everyday Communication</h2>
              </div>
              <Link className="text-button" to="/course">
                Весь курс
                <ChevronRight size={17} />
              </Link>
            </div>
            <div className="course-stops">
              {[
                ['1A', 'Знакомство и вопросы', 'Word order in questions'],
                ['1B', 'Люди и привычки', 'Present Simple'],
                ['1C', 'Что происходит сейчас', 'Present Continuous'],
              ].map(([unit, title, subtitle]) => {
                const lessons = coreLessons.filter((l) => l.unit === unit);
                const done = lessons.filter((l) =>
                  progress.some((p) => p.lessonId === l.id && p.completed),
                ).length;
                const active = current.unit === unit;
                const target =
                  lessons.find(
                    (l) =>
                      !progress.some((p) => p.lessonId === l.id && p.completed),
                  ) ?? lessons[0];
                return (
                  <Link
                    key={unit}
                    className={`course-stop ${active ? 'current' : ''}`}
                    to={`/lesson/${target.id}`}
                  >
                    <span
                      className={`stop-code ${done === 5 ? 'complete' : ''}`}
                    >
                      {done === 5 ? <Check size={19} /> : unit}
                    </span>
                    <div className="stop-copy">
                      <h3>{title}</h3>
                      <p>{subtitle}</p>
                    </div>
                    <span className="stop-progress">{done} / 5</span>
                    <ChevronRight size={18} />
                  </Link>
                );
              })}
            </div>
            <div className="home-course-footer">
              <div className="progress-track">
                <div style={{ width: `${(completed / 15) * 100}%` }} />
              </div>
              <span>{completed} из 15 микроуроков завершено</span>
            </div>
          </section>
        </div>
        <aside className="home-side">
          <section className="daily-summary">
            <h2>Время на английский</h2>
            <div className="daily-number">
              {Math.floor(stats.todaySeconds / 60)}
              <span> / 10 мин</span>
            </div>
            <div className="progress-track">
              <div
                style={{
                  width: `${Math.min(100, (stats.todaySeconds / 600) * 100)}%`,
                }}
              />
            </div>
            <div className="week-dots">
              {days.map((d, i) => {
                const active = data?.attempts.some(
                  (a) => dayKey(a.at) === dayKey(d.getTime()),
                );
                const today = dayKey(d.getTime()) === dayKey(now);
                return (
                  <div key={i} className={today ? 'today' : ''}>
                    <span>{['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'][i]}</span>
                    <i className={active ? 'filled' : ''}>
                      {active ? <Check size={12} /> : today ? <span /> : null}
                    </i>
                  </div>
                );
              })}
            </div>
            <p>
              {stats.todayCount
                ? `Сегодня выполнено заданий: ${stats.todayCount}.`
                : 'Сегодня занятий ещё не было.'}
            </p>
            <Link className="text-button" to="/profile">
              Статистика
              <ChevronRight size={16} />
            </Link>
          </section>
          <section className="repeat-list">
            <h2>Повторить</h2>
            <Link to="/review">
              <BookOpen size={20} />
              <span>Слова</span>
              <strong>{data?.due ?? 0}</strong>
              <ChevronRight size={17} />
            </Link>
            <Link to="/errors">
              <Target size={20} />
              <span>Ошибки</span>
              <strong>{data?.mistakes ?? 0}</strong>
              <ChevronRight size={17} />
            </Link>
          </section>
          <Link to="/grammar" className="reference-link">
            <RotateCcw size={21} />
            <div>
              <h3>Забыли правило?</h3>
              <p>Три темы File 1 с примерами и практикой.</p>
            </div>
            <ChevronRight size={17} />
          </Link>
          <div className="home-local-note">
            <span className="status-dot" />
            Прогресс на этом устройстве
            <br />
            <Link to="/profile">Сохранить резервную копию</Link>
          </div>
        </aside>
      </div>
    </>
  );
}
