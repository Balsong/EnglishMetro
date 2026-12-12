import { useState } from 'react';
import { Search } from 'lucide-react';
import { course } from '../../app/content';
import { ActionLink, PageHeading, Pill } from '../../components/ui';
export function GrammarPage() {
  const [query, setQuery] = useState('');
  return (
    <>
      <PageHeading
        eyebrow="Справочник"
        title="Грамматика"
        description="Правила File 1: объяснения, примеры и связанные упражнения."
      />
      <div className="search-box grammar-search">
        <Search size={20} />
        <input
          aria-label="Поиск грамматики"
          placeholder="Например, Present Simple…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <div className="grammar-list">
        {course.grammar
          .filter((t) =>
            `${t.title} ${t.summary}`
              .toLowerCase()
              .includes(query.toLowerCase()),
          )
          .map((t) => (
            <article className="card grammar-topic" key={t.id}>
              <Pill tone="green">FILE 1</Pill>
              <h2>{t.title}</h2>
              <p>{t.summary}</p>
              <p className="english-rule" lang="en">
                {t.rule}
              </p>
              <div className="formula">{t.formula}</div>
              <div className="grammar-examples">
                <p>
                  <b>+</b>
                  {t.positive}
                </p>
                <p>
                  <b>−</b>
                  {t.negative}
                </p>
                <p>
                  <b>?</b>
                  {t.question}
                </p>
              </div>
              <div className="grammar-note">
                <strong>Частая ошибка</strong>
                <p>{t.mistake}</p>
              </div>
              <div className="grammar-note">
                <strong>Сравним</strong>
                <p>{t.comparison}</p>
              </div>
              <ActionLink to={`/lesson/${t.lessonId}`}>
                Проверить себя
              </ActionLink>
            </article>
          ))}
      </div>
      <p className="content-status">
        Оригинальные объяснения · Generated · остальные темы появятся вместе с
        Files 2–12
      </p>
    </>
  );
}
