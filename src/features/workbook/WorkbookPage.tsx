import { useEffect, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowDownToLine,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  ExternalLink,
  Headphones,
  RotateCcw,
  Search,
} from 'lucide-react';
import { PageHeading, Pill, EmptyState } from '../../components/ui';
import { db } from '../../storage/db';
import { messageOf, notify } from '../../app/notifications';
import type {
  WorkbookAnswer,
  WorkbookPage as SourcePage,
  WorkbookSection,
  WorkbookTask,
} from '../../schemas/workbook';
import {
  workbook,
  learningSections,
  workbookTasks,
  workbookBytes,
  workbookPage,
  workbookImageUrl,
} from './catalog';
import { downloadWorkbook, workbookCachedPages } from './offline';
import { saveWorkbookAnswer } from './storage';
import './workbook.css';

const kindLabels = {
  unit: 'Основные темы',
  practical: 'Practical English',
  review: 'Повторение',
  reference: 'Справочные страницы',
};

export function WorkbookPage() {
  const { sectionId } = useParams();
  if (!sectionId) return <WorkbookIndex />;
  const section = workbook.sections.find((item) => item.id === sectionId);
  return section ? (
    <WorkbookReader key={section.id} section={section} />
  ) : (
    <EmptyState title="Раздел Workbook не найден">
      <Link to="/workbook">Открыть Workbook</Link>
    </EmptyState>
  );
}

function WorkbookDownload() {
  const [cached, setCached] = useState<number | null>(null);
  const [progress, setProgress] = useState<{
    done: number;
    total: number;
  } | null>(null);
  const controller = useRef<AbortController | null>(null);
  useEffect(() => {
    let active = true;
    void workbookCachedPages()
      .then((count) => {
        if (active) setCached(count);
      })
      .catch(() => {});
    return () => {
      active = false;
      controller.current?.abort();
    };
  }, []);
  async function download() {
    const request = new AbortController();
    controller.current = request;
    try {
      await downloadWorkbook(
        (done, total) => setProgress({ done, total }),
        request.signal,
      );
      setCached(98);
      notify('Все 98 страниц Workbook и ключи сохранены для работы без сети');
    } catch (error) {
      if (!request.signal.aborted) notify(messageOf(error));
    } finally {
      setProgress(null);
      controller.current = null;
      void workbookCachedPages()
        .then(setCached)
        .catch(() => {});
    }
  }
  return (
    <section className="workbook-download card">
      <ArrowDownToLine size={25} />
      <div>
        <h3>Вся тетрадь без сети</h3>
        <p>
          {progress
            ? `Сохраняем страницу ${progress.done} из ${progress.total}…`
            : `${(workbookBytes / 1024 / 1024).toFixed(1)} МБ · ${cached === null ? 'Проверяем кеш' : `На устройстве: ${cached} из 98 страниц`}`}
        </p>
      </div>
      {progress ? (
        <button
          className="button secondary"
          onClick={() => controller.current?.abort()}
        >
          Остановить
        </button>
      ) : (
        <button
          className="button secondary"
          disabled={cached === 98}
          onClick={() => void download()}
        >
          {cached === 98 ? 'Всё сохранено' : 'Скачать все страницы'}
          <ArrowDownToLine size={17} />
        </button>
      )}
    </section>
  );
}

function WorkbookIndex() {
  const [params] = useSearchParams();
  const requestedFile = Number(params.get('file'));
  const [file, setFile] = useState(
    requestedFile >= 1 && requestedFile <= 12 ? requestedFile : 0,
  );
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState('all');
  const answers = useLiveQuery(() => db.workbookAnswers.toArray()) ?? [];
  const done = new Set(
    answers
      .filter((answer) => answer.review === 'done')
      .map((answer) => answer.taskId),
  );
  const repeat = new Set(
    answers
      .filter((answer) => answer.review === 'repeat')
      .map((answer) => answer.taskId),
  );
  const saved = new Set(
    answers
      .filter((answer) => answer.value.trim())
      .map((answer) => answer.taskId),
  );
  const normalized = query.trim().toLocaleLowerCase();
  const sections = learningSections.filter(
    (section) =>
      (!file || section.file === file) &&
      (kind === 'all' || section.kind === kind) &&
      `${section.code} ${section.title} ${section.summary}`
        .toLocaleLowerCase()
        .includes(normalized),
  );
  return (
    <>
      <PageHeading
        eyebrow="Рабочая тетрадь"
        title="Workbook"
        description="Все 12 Files: исходные задания, иллюстрации и ключи из вашей тетради."
      >
        <Pill tone="green">A2 · Pre-intermediate</Pill>
      </PageHeading>
      <div className="workbook-summary">
        <div>
          <strong>36</strong>
          <span>основных тем</span>
        </div>
        <div>
          <strong>6 + 6</strong>
          <span>ситуаций и повторений</span>
        </div>
        <div>
          <strong>98</strong>
          <span>страниц с ключами</span>
        </div>
        <div>
          <strong>
            {done.size} / {workbookTasks.length}
          </strong>
          <span>блоков проверено вами</span>
        </div>
      </div>
      <div className="notice">
        Условия и изображения сохранены из Workbook. Ответы сверяйте с ключами:
        это самостоятельная проверка, она не добавляет автоматические баллы
        точности. Оригинальные аудиозаписи к тетради не предоставлены.
      </div>
      <div className="workbook-filters">
        <label className="workbook-search">
          <Search size={18} />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Тема, грамматика или номер…"
            aria-label="Поиск в Workbook"
          />
        </label>
        <label>
          Раздел
          <select
            value={file}
            onChange={(event) => setFile(Number(event.target.value))}
          >
            <option value={0}>Все Files</option>
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i} value={i + 1}>
                File {i + 1}
              </option>
            ))}
          </select>
        </label>
        <label>
          Практика
          <select
            value={kind}
            onChange={(event) => setKind(event.target.value)}
          >
            <option value="all">Все задания</option>
            <option value="unit">Основные темы</option>
            <option value="practical">Practical English</option>
            <option value="review">Повторение</option>
          </select>
        </label>
      </div>
      <div className="workbook-files">
        {Array.from(new Set(sections.map((section) => section.file))).map(
          (number) => (
            <section key={number} className="workbook-file">
              <div className="section-heading">
                <h2>File {String(number).padStart(2, '0')}</h2>
                <span className="muted">
                  {sections.filter((section) => section.file === number).length}{' '}
                  раздела
                </span>
              </div>
              <div className="lesson-list">
                {sections
                  .filter((section) => section.file === number)
                  .map((section) => {
                    const tasks = section.pages.flatMap(
                      (page) => workbookPage(page).tasks,
                    );
                    const completed = tasks.filter((task) =>
                      done.has(task.id),
                    ).length;
                    const needsReview = tasks.some((task) =>
                      repeat.has(task.id),
                    );
                    const started = tasks.some((task) => saved.has(task.id));
                    const targetPage =
                      section.pages.find((number) =>
                        workbookPage(number).tasks.some(
                          (task) => !done.has(task.id),
                        ),
                      ) ?? section.pages[0];
                    return (
                      <Link
                        key={section.id}
                        to={`/workbook/${section.id}?page=${targetPage}`}
                        className="lesson-row card workbook-row"
                      >
                        <span
                          className={`lesson-kind ${completed === tasks.length ? 'done' : ''}`}
                        >
                          {completed === tasks.length ? (
                            <Check size={21} />
                          ) : (
                            <BookOpen size={21} />
                          )}
                        </span>
                        <div>
                          <span className="eyebrow">
                            {section.code} · {kindLabels[section.kind]}
                          </span>
                          <h3>{section.title}</h3>
                          <p>{section.summary}</p>
                          <small>
                            Стр. {section.pages.join('–')} · {tasks.length}{' '}
                            блоков заданий
                          </small>
                        </div>
                        <div className="workbook-row-progress">
                          <strong>
                            {completed} / {tasks.length}
                          </strong>
                          <span>
                            {needsReview
                              ? 'Повторить'
                              : completed === tasks.length
                                ? 'Проверено вами'
                                : started
                                  ? 'Продолжить'
                                  : 'Начать'}
                          </span>
                        </div>
                        <ChevronRight size={18} />
                      </Link>
                    );
                  })}
              </div>
            </section>
          ),
        )}
      </div>
      {!sections.length && (
        <EmptyState title="Ничего не найдено">
          Попробуйте другое слово или выберите все Files.
        </EmptyState>
      )}
      <WorkbookDownload />
      <section className="workbook-references">
        <h2>Оглавление и ответы</h2>
        {workbook.sections
          .filter((section) => section.kind === 'reference')
          .map((section) => (
            <Link
              className="foundation-link"
              key={section.id}
              to={`/workbook/${section.id}`}
            >
              <span>
                {section.title}
                <small>{section.summary}</small>
              </span>
              <ChevronRight size={18} />
            </Link>
          ))}
      </section>
    </>
  );
}

function SourceImage({ page, title }: { page: SourcePage; title: string }) {
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  return (
    <figure className="workbook-source">
      {failed ? (
        <div className="workbook-image-error">
          <h3>Страница {page.number} ещё не загружена</h3>
          <p>
            Для первого открытия нужен интернет. Сохраните тетрадь заранее для
            работы без сети.
          </p>
          <button
            className="button secondary"
            onClick={() => {
              setFailed(false);
              setRetry(retry + 1);
            }}
          >
            Попробовать ещё раз
          </button>
        </div>
      ) : (
        <a
          href={workbookImageUrl(page.image)}
          target="_blank"
          rel="noreferrer"
          aria-label={`Открыть крупно: ${title}, страница ${page.number}`}
        >
          <img
            key={retry}
            src={workbookImageUrl(page.image)}
            width={page.width}
            height={page.height}
            alt={`${title}. Исходные задания Workbook, страница ${page.number}. Текст доступен под изображением.`}
            onError={() => setFailed(true)}
          />
        </a>
      )}
      <figcaption>
        <span>Workbook · страница {page.number}</span>
        <a href={workbookImageUrl(page.image)} target="_blank" rel="noreferrer">
          Открыть крупно <ExternalLink size={14} />
        </a>
      </figcaption>
      <details className="workbook-transcript">
        <summary>Текст страницы для чтения</summary>
        <p className="small muted">
          Автоматическое распознавание: таблицы, фонетические символы и порядок
          строк могут содержать ошибки. Сверяйтесь с изображением.
        </p>
        <div lang="en">{page.transcript}</div>
      </details>
    </figure>
  );
}

function WorkbookReader({ section }: { section: WorkbookSection }) {
  const [params, setParams] = useSearchParams();
  const requestedPage = Number(params.get('page'));
  const number = section.pages.includes(requestedPage)
    ? requestedPage
    : section.pages[0];
  const page = workbookPage(number);
  const position = section.pages.indexOf(number);
  const [tab, setTab] = useState<'source' | 'answers' | 'keys'>('source');
  const nextSection =
    learningSections[
      learningSections.findIndex((item) => item.id === section.id) + 1
    ];
  function navigatePage(page: number) {
    setTab('source');
    setParams({ page: String(page) });
    window.scrollTo({ top: 0 });
  }
  return (
    <>
      <Link
        to={`/workbook${section.file ? `?file=${section.file}` : ''}`}
        className="text-button workbook-back"
      >
        <ArrowLeft size={17} />К рабочей тетради
      </Link>
      <PageHeading
        eyebrow={`${section.code} · Workbook`}
        title={section.title}
        description={section.summary}
      >
        <Pill>Стр. {number} / 98</Pill>
      </PageHeading>
      <div className="workbook-reader-toolbar">
        <div className="workbook-pagination">
          <button
            className="icon-button"
            disabled={position === 0}
            onClick={() => navigatePage(section.pages[position - 1])}
            aria-label="Предыдущая страница"
          >
            <ArrowLeft size={20} />
          </button>
          <label>
            Страница
            <select
              aria-label="Страница Workbook"
              value={number}
              onChange={(event) => navigatePage(Number(event.target.value))}
            >
              {section.pages.map((page) => (
                <option key={page} value={page}>
                  {page}
                </option>
              ))}
            </select>
          </label>
          <button
            className="icon-button"
            disabled={position === section.pages.length - 1}
            onClick={() => navigatePage(section.pages[position + 1])}
            aria-label="Следующая страница"
          >
            <ArrowRight size={20} />
          </button>
        </div>
        {section.keyPages.length > 0 && (
          <button
            className="button secondary"
            onClick={() => setTab(tab === 'keys' ? 'source' : 'keys')}
          >
            <BookOpen size={17} />
            {tab === 'keys' ? 'Вернуться к заданиям' : 'Посмотреть ключи'}
          </button>
        )}
      </div>
      {tab !== 'keys' && section.kind !== 'reference' && (
        <div
          className="workbook-mobile-tabs"
          role="group"
          aria-label="Режим рабочей тетради"
        >
          <button
            aria-pressed={tab === 'source'}
            className={tab === 'source' ? 'active' : ''}
            onClick={() => setTab('source')}
          >
            Задания
          </button>
          <button
            aria-pressed={tab === 'answers'}
            className={tab === 'answers' ? 'active' : ''}
            onClick={() => setTab('answers')}
          >
            Мои ответы
          </button>
        </div>
      )}
      {tab === 'keys' ? (
        <section className="workbook-keys">
          <h2>Ключи · {section.code}</h2>
          <p className="muted">
            На этих страницах есть ответы и к соседним темам. Найдите
            обозначение {section.code} и номер упражнения. Образец не заменяет
            проверку свободного письменного ответа.
          </p>
          {section.keyPages.map((number) => (
            <SourceImage
              key={number}
              page={workbookPage(number)}
              title={`Ключи к ${section.code}`}
            />
          ))}
          <button className="button primary" onClick={() => setTab('answers')}>
            Вернуться к моим ответам
            <ArrowRight size={18} />
          </button>
        </section>
      ) : (
        <div
          className={`workbook-reader-grid workbook-tab-${tab} ${section.kind === 'reference' ? 'workbook-reference-reader' : ''}`}
        >
          <div className="workbook-page-panel">
            <SourceImage
              key={number}
              page={page}
              title={`${section.code} · ${section.title}`}
            />
          </div>
          {section.kind !== 'reference' && (
            <section className="workbook-answer-panel">
              <div className="section-heading">
                <div>
                  <span className="eyebrow">Страница {number}</span>
                  <h2>Мои ответы</h2>
                </div>
                <span className="small muted">Сохраняются на устройстве</span>
              </div>
              <p className="small muted">
                Записывайте ответы с номерами пунктов. Условия и иллюстрации —
                на странице слева. Если распознавание объединило упражнения,
                запишите все ответы в соответствующий блок.
              </p>
              {page.tasks.map((task) => (
                <WorkbookTaskCard
                  key={task.id}
                  task={task}
                  page={number}
                  sectionId={section.id}
                  onShowKey={() => setTab('keys')}
                  hasKey={section.keyPages.length > 0}
                />
              ))}
              <div className="workbook-answer-note">
                «Проверено» означает вашу сверку с ключом. Эти отметки
                сохраняются в Workbook и резервной копии, но не изменяют процент
                автоматически проверенных ответов основного курса.
              </div>
            </section>
          )}
        </div>
      )}
      <div className="workbook-next">
        <Link className="button secondary" to="/workbook">
          Все разделы
        </Link>
        {position < section.pages.length - 1 ? (
          <button
            className="button primary"
            onClick={() => {
              navigatePage(section.pages[position + 1]);
              setTab('source');
            }}
          >
            Следующая страница
            <ArrowRight size={18} />
          </button>
        ) : (
          nextSection &&
          section.kind !== 'reference' && (
            <Link className="button primary" to={`/workbook/${nextSection.id}`}>
              Дальше · {nextSection.code}
              <ArrowRight size={18} />
            </Link>
          )
        )}
      </div>
    </>
  );
}

function WorkbookTaskCard({
  task,
  page,
  sectionId,
  onShowKey,
  hasKey,
}: {
  task: WorkbookTask;
  page: number;
  sectionId: string;
  onShowKey: () => void;
  hasKey: boolean;
}) {
  const initial = useLiveQuery(
    async () => (await db.workbookAnswers.get(task.id)) ?? null,
    [task.id],
  );
  if (initial === undefined)
    return <p className="muted">Восстанавливаем ответы…</p>;
  return (
    <WorkbookTaskForm
      key={task.id}
      task={task}
      page={page}
      sectionId={sectionId}
      onShowKey={onShowKey}
      hasKey={hasKey}
      initial={initial}
    />
  );
}

function WorkbookTaskForm({
  task,
  page,
  sectionId,
  initial,
  onShowKey,
  hasKey,
}: {
  task: WorkbookTask;
  page: number;
  sectionId: string;
  initial: WorkbookAnswer | null;
  onShowKey: () => void;
  hasKey: boolean;
}) {
  const [value, setValue] = useState(initial?.value ?? '');
  const [review, setReview] = useState<WorkbookAnswer['review']>(
    initial?.review ?? 'draft',
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const queue = useRef(Promise.resolve());
  const confirmed = useRef(initial?.updatedAt ?? 0);
  const revision = useRef(0);
  function persist(text: string, status: WorkbookAnswer['review']) {
    const currentRevision = ++revision.current;
    setSaving(true);
    setError('');
    const job = queue.current.then(async () => {
      const at = Math.max(Date.now(), confirmed.current + 1);
      await saveWorkbookAnswer(
        {
          id: task.id,
          taskId: task.id,
          sectionId,
          page,
          value: text,
          review: status,
          updatedAt: at,
        },
        confirmed.current,
      );
      confirmed.current = at;
    });
    queue.current = job.catch(() => {});
    void job
      .then(() => {
        if (revision.current === currentRevision) setSaving(false);
      })
      .catch((failure) => {
        if (revision.current === currentRevision) {
          setError(messageOf(failure));
          setSaving(false);
        }
      });
  }
  function mark(status: WorkbookAnswer['review']) {
    setReview(status);
    persist(value, status);
  }
  return (
    <article
      className={`card workbook-task ${review === 'done' ? 'workbook-task-done' : ''}`}
    >
      <div className="workbook-task-heading">
        <h3>{task.label}</h3>
        {review === 'done' ? (
          <Pill tone="green">
            <Check size={13} />
            Проверено вами
          </Pill>
        ) : review === 'repeat' ? (
          <Pill tone="peach">Повторить</Pill>
        ) : null}
      </div>
      <p className="workbook-instruction" lang="en">
        {task.instruction}
      </p>
      {task.audioRequired && (
        <p className="workbook-audio-note">
          <Headphones size={17} />В этом задании нужна оригинальная запись.
          Аудиофайлы Workbook не предоставлены; изображение сохраняет условие,
          но не заменяет аудирование.
        </p>
      )}
      <label className="input-label">
        Ответы по пунктам
        <textarea
          aria-label={`Ответы: ${task.label}, страница ${page}`}
          value={value}
          maxLength={20000}
          rows={5}
          spellCheck={false}
          autoCapitalize="sentences"
          placeholder={'2. …\n3. …\n4. …'}
          onChange={(event) => {
            const text = event.target.value;
            setValue(text);
            setReview('draft');
            persist(text, 'draft');
          }}
        />
      </label>
      <div className="workbook-save-status" role="status">
        {error ? (
          <span className="workbook-save-error">Не сохранено: {error}</span>
        ) : saving ? (
          'Сохраняем…'
        ) : value ? (
          'Ответ сохранён на устройстве'
        ) : (
          'Можно прерваться после сохранения ответа'
        )}
      </div>
      <div className="workbook-task-actions">
        {hasKey && (
          <button className="text-button" onClick={onShowKey}>
            <BookOpen size={16} />
            Свериться с ключом
          </button>
        )}
        <button
          className="button secondary"
          disabled={!value.trim() || saving || !!error}
          onClick={() => mark(review === 'done' ? 'draft' : 'done')}
        >
          <Check size={16} />
          {review === 'done' ? 'Снять отметку' : 'Проверено'}
        </button>
        <button
          className="icon-button"
          title="Вернуться к заданию позже"
          aria-label={`Повторить: ${task.label}`}
          disabled={!value.trim() || saving || !!error}
          onClick={() => mark(review === 'repeat' ? 'draft' : 'repeat')}
        >
          <RotateCcw size={17} />
        </button>
      </div>
      {error && (
        <button className="text-button" onClick={() => persist(value, review)}>
          Повторить сохранение
        </button>
      )}
    </article>
  );
}
