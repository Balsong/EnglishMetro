import { useLiveQuery } from 'dexie-react-hooks';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Clock3,
  Headphones,
  LockKeyhole,
  MessageCircle,
  PenLine,
  Type,
} from 'lucide-react';
import { coreLessons, course, fileTitles } from '../../app/content';
import { db } from '../../storage/db';
import { PageHeading, Pill, Minutes } from '../../components/ui';
const kindIcons = {
  vocabulary: BookOpen,
  grammar: Type,
  pronunciation: Headphones,
  comprehension: BookOpen,
  practice: MessageCircle,
  foundation: PenLine,
  assessment: Check,
};
export function CoursePage() {
  const progress = useLiveQuery(() => db.progress.toArray()) ?? [];
  return (
    <>
      <PageHeading
        eyebrow="Курс"
        title="Курс английского"
        description="File 1: вопросы, повседневные привычки и действия сейчас."
      >
        <Pill tone="green">A2 → B1</Pill>
      </PageHeading>
      <div className="notice">
        Предварительная версия: материалы Generated доступны для апробации.
        Независимая языковая рецензия ещё не выполнена.
      </div>
      <Link className="diagnostic-strip card" to="/lesson/diagnostic">
        <span className="section-icon sage">
          <Check size={23} />
        </span>
        <div>
          <h3>Входная диагностика</h3>
          <p>Входная диагностика подскажет, с чего начать.</p>
        </div>
        <ArrowRight size={22} />
      </Link>
      <div className="course-layout">
        <div>
          <section className="course-file">
            <div className="file-heading">
              <span className="file-number">01</span>
              <div>
                <div className="eyebrow">FILE 1</div>
                <h2>Everyday Communication</h2>
              </div>
              <Pill tone="green">
                {
                  coreLessons.filter((l) =>
                    progress.some((p) => p.lessonId === l.id && p.completed),
                  ).length
                }{' '}
                / 15
              </Pill>
            </div>
            {['1A', '1B', '1C'].map((unit, i) => (
              <div className="unit-group" key={unit}>
                <div className="unit-title">
                  <span>{unit}</span>
                  <div>
                    <h3>
                      {
                        [
                          'Знакомство и вопросы',
                          'Люди и привычки',
                          'Что происходит сейчас',
                        ][i]
                      }
                    </h3>
                    <p>
                      {
                        [
                          'Word order in questions',
                          'Present Simple',
                          'Present Continuous',
                        ][i]
                      }
                    </p>
                  </div>
                </div>
                <div className="lesson-list">
                  {coreLessons
                    .filter((l) => l.unit === unit)
                    .map((l) => {
                      const p = progress.find((p) => p.lessonId === l.id);
                      const Icon = kindIcons[l.kind];
                      return (
                        <Link
                          className="lesson-row card"
                          key={l.id}
                          to={`/lesson/${l.id}`}
                        >
                          <span
                            className={`lesson-kind ${p?.completed ? 'done' : ''}`}
                          >
                            {p?.completed ? (
                              <Check size={20} />
                            ) : (
                              <Icon size={20} />
                            )}
                          </span>
                          <div>
                            <h4>{l.title}</h4>
                            <p>{l.subtitle}</p>
                          </div>
                          <div className="lesson-meta">
                            <Minutes value={l.minutes} />
                            {p && !p.completed && (
                              <small>
                                Продолжить · {p.nextIndex}/{l.exercises.length}
                              </small>
                            )}
                          </div>
                          <ChevronRight size={18} />
                        </Link>
                      );
                    })}
                </div>
              </div>
            ))}
            <Link to="/lesson/hotel_reception" className="practical-card">
              <MessageCircle size={25} />
              <div>
                <div className="eyebrow">PRACTICAL ENGLISH</div>
                <h3>A room for tonight</h3>
                <p>Гостиница: от бронирования до просьбы о помощи</p>
              </div>
              <ArrowRight size={22} />
            </Link>
          </section>
          <section className="future-files">
            <h2>Дальше по маршруту</h2>
            <p>
              Методическая карта готова. Эти Files появятся после разработки и
              рецензии.
            </p>
            {fileTitles.slice(1).map((title, i) => (
              <div key={title} className="future-file">
                <span>{String(i + 2).padStart(2, '0')}</span>
                <strong>{title}</strong>
                <Pill>В планах</Pill>
                <LockKeyhole size={15} />
              </div>
            ))}
          </section>
        </div>
        <aside>
          <section className="card course-aside">
            <Pill tone="peach">FOUNDATION A1</Pill>
            <h3>Основы A1</h3>
            <p>
              Дополнительная программа для уверенного старта. Не часть учебника.
            </p>
            {course.lessons
              .filter((l) => l.kind === 'foundation')
              .map((l) => (
                <Link
                  className="foundation-link"
                  key={l.id}
                  to={`/lesson/${l.id}`}
                >
                  <span>
                    {l.title}
                    <small>{l.subtitle}</small>
                  </span>
                  <ChevronRight size={16} />
                </Link>
              ))}
          </section>
          <Link to="/grammar" className="card bank-link">
            <Type size={24} />
            <h3>Grammar Bank</h3>
            <p>Понятные правила, формулы и практика</p>
            <ArrowRight size={20} />
          </Link>
          <div className="course-note">
            <Clock3 size={20} />
            <p>
              Уроки по 3–10 минут.
              <br />
              Можно прерваться в любой момент.
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
