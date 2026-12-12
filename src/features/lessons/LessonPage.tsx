import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleCheck,
  Flag,
  TrainFront,
  X,
} from 'lucide-react';
import { coreLessons, course, lessonById } from '../../app/content';
import { useActiveTimer } from '../../hooks/useActiveTimer';
import type { Exercise, Lesson } from '../../schemas/content';
import { db, saveAnswer, type Progress } from '../../storage/db';
import { checkAnswer } from '../exercises/check';
import { ExerciseView } from '../exercises/ExerciseView';
import { haptic } from '../../integrations/telegram/adapter';
import { notify, messageOf } from '../../app/notifications';
import { ActionLink, EmptyState, Pill } from '../../components/ui';
function quickLesson(minutes: number): Lesson {
  const available = coreLessons
    .filter((l) => l.kind === 'grammar' || l.kind === 'vocabulary')
    .flatMap((l) => l.exercises);
  let seconds = 0;
  const exercises = available.filter((e) => {
    if (seconds + e.seconds > minutes * 60) return false;
    seconds += e.seconds;
    return true;
  });
  return {
    ...coreLessons[0],
    id: `quick_${minutes}`,
    unit: 'Quick',
    title: `${minutes} ${minutes === 3 ? 'минуты' : 'минут'} для себя`,
    subtitle: 'Быстрая практика',
    kind: 'practice',
    minutes,
    theory:
      'Короткая подборка: лексика и грамматика File 1. Время ориентировочное — отвечайте в своём темпе. Результат сохранится после каждого ответа.',
    exercises,
  };
}
export function LessonPage({
  quick = false,
  errors = false,
}: {
  quick?: boolean;
  errors?: boolean;
}) {
  return errors ? <ErrorReviewPage /> : <RegularLessonPage quick={quick} />;
}
function ErrorReviewPage() {
  const [exercises, setExercises] = useState<Exercise[] | null>(null);
  useEffect(() => {
    let mounted = true;
    db.mistakes
      .toArray()
      .then((mistakes) => {
        if (mounted)
          setExercises(
            course.lessons
              .flatMap((l) => l.exercises)
              .filter((e) => mistakes.some((m) => m.id === e.id)),
          );
      })
      .catch((error) => {
        notify(messageOf(error));
        if (mounted) setExercises([]);
      });
    return () => {
      mounted = false;
    };
  }, []);
  if (exercises === null) return <p>Загружаем очередь…</p>;
  if (!exercises.length)
    return (
      <EmptyState title="Пока нет ошибок на повторение">
        <Link to="/course">Открыть курс</Link>
      </EmptyState>
    );
  const lesson: Lesson = {
    ...coreLessons[0],
    id: `errors_${exercises.map((e) => e.id).join('-')}`,
    unit: 'Review',
    title: 'Работа над ошибками',
    subtitle: 'Повторение сложных заданий',
    theory:
      'Решите задания ещё раз. Правильный ответ удалит задание из очереди ошибок.',
    exercises,
  };
  return <SavedLesson key={lesson.id} lesson={lesson} />;
}
function RegularLessonPage({ quick }: { quick: boolean }) {
  const { id = '' } = useParams();
  const [params] = useSearchParams();
  const minutes = Number(params.get('minutes') ?? 5);
  const lesson = quick
    ? quickLesson([3, 5, 10, 15].includes(minutes) ? minutes : 5)
    : lessonById(id);
  if (!lesson)
    return (
      <EmptyState title="Урок не найден">
        <Link to="/course">Открыть курс</Link>
      </EmptyState>
    );
  return <SavedLesson key={lesson.id} lesson={lesson} />;
}
function SavedLesson({ lesson }: { lesson: Lesson }) {
  const progress = useLiveQuery(
    async () => (await db.progress.get(lesson.id)) ?? null,
    [lesson.id],
  );
  if (progress === undefined) return <p>Восстанавливаем прогресс…</p>;
  return <LessonRunner key={lesson.id} lesson={lesson} initial={progress} />;
}
function LessonRunner({
  lesson,
  initial,
}: {
  lesson: Lesson;
  initial: Progress | null;
}) {
  const [index, setIndex] = useState(initial?.nextIndex ?? 0);
  const [results, setResults] = useState<(boolean | null)[]>(
    initial?.results ?? [],
  );
  const [finished, setFinished] = useState(initial?.completed ?? false);
  const [feedback, setFeedback] = useState<{
    correct: boolean | null;
    value: string;
  } | null>(null);
  const [saving, setSaving] = useState(false);
  const timer = useActiveTimer();
  const [showTheory, setShowTheory] = useState(true);
  const exercise = lesson.exercises[index];
  const graded = results.filter((v) => v !== null);
  const accuracy = graded.length
    ? Math.round((100 * graded.filter(Boolean).length) / graded.length)
    : null;
  const isDiagnostic = lesson.id === 'diagnostic';
  const path =
    lesson.kind === 'foundation'
      ? course.lessons.filter((l) => l.kind === 'foundation')
      : coreLessons;
  const position = path.findIndex((l) => l.id === lesson.id);
  const nextLesson = position >= 0 ? path[position + 1] : undefined;
  async function submit(value: string | string[]) {
    if (saving || feedback || !exercise) return;
    setSaving(true);
    const correct = checkAnswer(exercise, value);
    try {
      await saveAnswer(
        {
          lessonId: lesson.id,
          exerciseId: exercise.id,
          correct,
          answer: Array.isArray(value) ? value.join(' | ') : value,
          seconds: timer.seconds(),
          skills: exercise.skills,
        },
        index,
        lesson.exercises.length,
      );
      timer.pause();
      setResults([...results, correct]);
      setFeedback({
        correct,
        value: Array.isArray(value) ? value.join(' ') : value,
      });
      if (correct !== null) haptic(correct);
    } catch (error) {
      notify(messageOf(error));
    } finally {
      setSaving(false);
    }
  }
  async function restart() {
    try {
      await db.progress.delete(lesson.id);
      setIndex(0);
      setResults([]);
      setFeedback(null);
      setFinished(false);
      timer.reset();
    } catch (error) {
      notify(messageOf(error));
    }
  }
  if (finished || !exercise)
    return (
      <div className="lesson-complete card">
        <div className="complete-icon">
          <Flag size={36} />
        </div>
        <Pill tone="green">Результат</Pill>
        <h1>
          {isDiagnostic ? 'Ваша отправная точка найдена' : 'Урок завершён'}
        </h1>
        <p>{lesson.title}</p>
        <div className="result-score">
          {accuracy === null ? '✓' : `${accuracy}%`}
        </div>
        <p>
          {graded.filter(Boolean).length} из {graded.length} проверяемых ответов
          · {results.filter((v) => v === null).length} на самопроверку
        </p>
        {isDiagnostic ? (
          <div className="result-recommendation">
            <h3>
              {(accuracy ?? 0) >= 70
                ? 'Можно начать с File 1'
                : 'Начните с Foundation A1'}
            </h3>
            <p>
              {(accuracy ?? 0) >= 70
                ? 'Базовые конструкции знакомы. Закрепим их в коротких уроках.'
                : 'Повторим базовые конструкции без спешки. Можно вернуться к диагностике в любой момент.'}{' '}
              Это ориентир, а не сертификат CEFR. Listening и Speaking не
              оценены.
            </p>
            <ActionLink
              to={
                (accuracy ?? 0) >= 70
                  ? '/lesson/1a_vocabulary'
                  : '/lesson/foundation_basics'
              }
            >
              Перейти к обучению
            </ActionLink>
          </div>
        ) : (
          <>
            <p>
              {(accuracy ?? 0) < 80 && graded.length
                ? 'Перед следующим уроком полезно повторить ошибки.'
                : 'Вы можете продолжить или вернуться к этому уроку позже.'}
            </p>
            {nextLesson && (
              <ActionLink to={`/lesson/${nextLesson.id}`}>
                Следующая остановка
              </ActionLink>
            )}
            <ActionLink to="/course" secondary>
              К карте курса
            </ActionLink>
          </>
        )}
        <button className="text-button" onClick={() => void restart()}>
          Пройти ещё раз
        </button>
      </div>
    );
  return (
    <div className="lesson-shell">
      <div className="lesson-toolbar">
        <Link to="/course" className="icon-button" aria-label="Выйти из урока">
          <ArrowLeft size={22} />
        </Link>
        <div>
          <span className="eyebrow">
            {lesson.unit} · {lesson.subtitle}
          </span>
          <strong>{lesson.title}</strong>
        </div>
        <span className="lesson-counter">
          {index + 1} / {lesson.exercises.length}
        </span>
      </div>
      <div className="progress-track">
        <div style={{ width: `${(100 * index) / lesson.exercises.length}%` }} />
      </div>
      <div className="lesson-content">
        <div className="lesson-context">
          <Pill tone="green">
            <TrainFront size={13} /> Без микрофона
          </Pill>
          <span>
            <CircleCheck size={14} />{' '}
            {saving ? 'Сохраняем…' : 'Ответы сохраняются на устройстве'}
          </span>
        </div>
        {!isDiagnostic && (
          <details
            className="theory card"
            open={showTheory}
            onToggle={(ev) => setShowTheory(ev.currentTarget.open)}
          >
            <summary>Коротко о главном</summary>
            <p>{lesson.theory}</p>
          </details>
        )}
        {isDiagnostic && (
          <p className="muted">
            Диагностика без подсказок. Можно остановиться и вернуться позже.
          </p>
        )}
        <div className="card exercise-card">
          <ExerciseView
            key={exercise.id}
            exercise={exercise}
            exam={isDiagnostic}
            disabled={saving || !!feedback}
            onSubmit={submit}
          />
          {feedback && (
            <div
              className={`feedback ${feedback.correct === false ? 'incorrect' : 'correct'}`}
              role="status"
            >
              <div className="feedback-title">
                {feedback.correct === false ? (
                  <X size={21} />
                ) : (
                  <Check size={21} />
                )}
                <strong>
                  {feedback.correct === null
                    ? 'Сравните с образцом'
                    : feedback.correct
                      ? 'Верно'
                      : 'Пока неверно'}
                </strong>
              </div>
              <p>{exercise.explanation}</p>
              {feedback.correct !== true && (
                <p className="model-answer">
                  <strong>
                    {feedback.correct === null ? 'Пример' : 'Правильный ответ'}:
                  </strong>{' '}
                  {exercise.answer.join(' · ')}
                </p>
              )}
              <button
                className="button primary"
                onClick={() => {
                  setFeedback(null);
                  setIndex(index + 1);
                  timer.reset();
                  if (index + 1 >= lesson.exercises.length) setFinished(true);
                }}
              >
                {index + 1 >= lesson.exercises.length
                  ? 'Посмотреть результат'
                  : 'Дальше'}
                <ArrowRight size={18} />
              </button>
            </div>
          )}
        </div>
        <p className="content-status">
          Оригинальный материал · {lesson.status} · предварительная версия,
          ожидает независимой языковой рецензии
        </p>
      </div>
    </div>
  );
}
