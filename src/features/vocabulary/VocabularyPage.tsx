import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { BookOpen, Check, Plus, Search, Star, X } from 'lucide-react';
import { course } from '../../app/content';
import { addWord, db } from '../../storage/db';
import { notify, safely } from '../../app/notifications';
import {
  ActionLink,
  EmptyState,
  PageHeading,
  Pill,
  SpeakButton,
} from '../../components/ui';
export function VocabularyPage() {
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState('all');
  const [category, setCategory] = useState('Все темы');
  const [showForm, setShowForm] = useState(false);
  const personal = useLiveQuery(() => db.words.toArray()) ?? [];
  const all = [
    ...course.words,
    ...personal.filter((w) => !course.words.some((x) => x.id === w.id)),
  ];
  const words = all.filter(
    (w) =>
      (tab === 'all' ||
        personal.some(
          (p) => p.id === w.id && (tab !== 'favorites' || p.favorite),
        )) &&
      (category === 'Все темы' || w.category === category) &&
      `${w.word} ${w.translation}`.toLowerCase().includes(query.toLowerCase()),
  );
  async function addCustom(form: FormData) {
    const word = String(form.get('word') ?? '').trim();
    const translation = String(form.get('translation') ?? '').trim();
    const example = String(form.get('example') ?? '').trim();
    const exampleRu = String(form.get('exampleRu') ?? '').trim();
    if (!word || !translation || !example || !exampleRu) return;
    await addWord({
      id: `custom_${crypto.randomUUID()}`,
      word,
      translation,
      example,
      exampleRu,
      ipa: '',
      meaning: translation,
      part: 'personal entry',
      category: 'Мои слова',
      level: 'A2',
      related: [],
    });
    setShowForm(false);
    notify('Ваше слово добавлено в повторение');
  }
  return (
    <>
      <PageHeading
        eyebrow="Лексика"
        title="Словарь"
        description="Слова и выражения File 1. Добавьте нужные в персональный словарь."
      >
        <button
          className="button primary"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? <X size={18} /> : <Plus size={18} />}Добавить слово
        </button>
      </PageHeading>
      <div className="dictionary-summary card">
        <div className="section-icon sage">
          <BookOpen size={24} />
        </div>
        <div>
          <h3>{personal.length} слов в твоей коллекции</h3>
          <p>Добавь слова из банка, чтобы начать интервальное повторение.</p>
        </div>
        <ActionLink to="/review" secondary>
          Повторить
        </ActionLink>
      </div>
      {showForm && (
        <form
          className="card custom-word-form"
          onSubmit={(ev) => {
            ev.preventDefault();
            void safely(() => addCustom(new FormData(ev.currentTarget)));
          }}
        >
          <h3>Слово или устойчивое выражение</h3>
          <label>
            По-английски
            <input name="word" required maxLength={100} />
          </label>
          <label>
            Перевод
            <input name="translation" required maxLength={200} />
          </label>
          <label>
            Пример на английском
            <input name="example" required maxLength={300} />
          </label>
          <label>
            Перевод примера
            <input name="exampleRu" required maxLength={300} />
          </label>
          <button className="button primary">Сохранить</button>
        </form>
      )}
      <div className="filter-bar">
        <div className="search-box">
          <Search size={19} />
          <input
            aria-label="Поиск слов"
            placeholder="Найти слово или перевод…"
            value={query}
            onChange={(ev) => setQuery(ev.target.value)}
          />
        </div>
        <select
          aria-label="Тема словаря"
          value={category}
          onChange={(ev) => setCategory(ev.target.value)}
        >
          {['Все темы', ...new Set(all.map((w) => w.category))].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>
      <div className="tabs" role="group" aria-label="Коллекция">
        {[
          ['all', 'Банк слов'],
          ['personal', 'Мои слова'],
          ['favorites', 'Избранное'],
        ].map(([value, label]) => (
          <button
            key={value}
            aria-pressed={tab === value}
            className={tab === value ? 'active' : ''}
            onClick={() => setTab(value)}
          >
            {label}
            {value === 'personal' && <span>{personal.length}</span>}
          </button>
        ))}
      </div>
      <div className="word-grid">
        {words.map((w) => {
          const saved = personal.find((p) => p.id === w.id);
          return (
            <article className="card word-card" key={w.id}>
              <div className="word-card-top">
                <Pill>{w.category}</Pill>
                <div className="word-actions">
                  <SpeakButton text={w.word} />
                  {saved && (
                    <button
                      className={`icon-button ${saved.favorite ? 'is-favorite' : ''}`}
                      aria-label={
                        saved.favorite
                          ? `Убрать ${w.word} из избранного`
                          : `В избранное: ${w.word}`
                      }
                      aria-pressed={saved.favorite}
                      onClick={() =>
                        void safely(() =>
                          db.words.update(w.id, { favorite: !saved.favorite }),
                        )
                      }
                    >
                      <Star
                        size={18}
                        fill={saved.favorite ? 'currentColor' : 'none'}
                      />
                    </button>
                  )}
                </div>
              </div>
              <h3 lang="en">{w.word}</h3>
              <div className="word-ipa">
                {w.ipa || 'Личная карточка'} · {w.part}
              </div>
              <p className="word-translation">{w.translation}</p>
              <p className="word-meaning" lang="en">
                {w.meaning}
              </p>
              <div className="word-example">
                <p lang="en">{w.example}</p>
                <small>{w.exampleRu}</small>
              </div>
              {w.related.length > 0 && (
                <p className="related-words">
                  Рядом по смыслу: {w.related.join(' · ')}
                </p>
              )}
              <button
                disabled={!!saved}
                className={`word-save ${saved ? 'saved' : ''}`}
                onClick={() =>
                  void safely(() => addWord(w), 'Слово добавлено в повторение')
                }
              >
                {saved ? <Check size={16} /> : <Plus size={16} />}{' '}
                {saved ? 'В моём словаре' : 'Добавить в мой словарь'}
              </button>
            </article>
          );
        })}
      </div>
      {!words.length && (
        <EmptyState title="Слова не найдены">
          Измените поиск или добавьте первое слово в свою коллекцию.
        </EmptyState>
      )}
      <p className="content-status">
        36 оригинальных карточек · британская IPA · Generated, требуется
        независимая рецензия
      </p>
    </>
  );
}
