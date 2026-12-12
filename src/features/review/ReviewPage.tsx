import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, RotateCcw } from 'lucide-react';
import { db, rateWord } from '../../storage/db';
import { type Rating } from '../../algorithms/srs';
import {
  PageHeading,
  EmptyState,
  Pill,
  SpeakButton,
} from '../../components/ui';
import { messageOf, notify } from '../../app/notifications';
export function ReviewPage() {
  const [revealed, setRevealed] = useState(false);
  const [reviewed, setReviewed] = useState(0);
  const [busy, setBusy] = useState(false);
  const data = useLiveQuery(async () => {
    const cards = await db.cards
      .where('due')
      .belowOrEqual(Date.now())
      .sortBy('due');
    return { cards, words: await db.words.toArray() };
  });
  const card = data?.cards[0];
  const word = data?.words.find((w) => w.id === card?.id);
  async function rate(rating: Rating) {
    if (!card || busy) return;
    setBusy(true);
    try {
      await rateWord(card.id, rating);
      setRevealed(false);
      setReviewed(reviewed + 1);
    } catch (error) {
      notify(messageOf(error));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <PageHeading
        eyebrow="Карточки"
        title="Повторение слов"
        description="Сначала вспомни значение. Потом переверни карточку и оцени себя."
      />
      {!data ? (
        <p>Собираем карточки…</p>
      ) : !word || reviewed >= 20 ? (
        <div className="card">
          <EmptyState
            title={reviewed ? 'На сегодня достаточно' : 'Всё повторено'}
          >
            {reviewed
              ? `Вы повторили ${reviewed} карточек. Можно вернуться позже.`
              : 'Добавьте слова в персональный словарь. Новые карточки сразу появятся здесь.'}
          </EmptyState>
          <div className="center">
            <Link className="button primary" to="/vocabulary">
              В словарь
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="review-top">
            <Pill tone="green">
              <RotateCcw size={14} />
              {Math.min(data.cards.length, 20 - reviewed)} в этой сессии
            </Pill>
            <span>Повторено {reviewed} · лимит 20</span>
          </div>
          <section className="card flashcard" key={word.id}>
            <div className="word-card-top">
              <Pill>{word.category}</Pill>
              <SpeakButton text={word.word} />
            </div>
            <div className="flashcard-front">
              <h2>{word.word}</h2>
              <p>{word.ipa}</p>
              <p>{word.example}</p>
            </div>
            {revealed ? (
              <div className="flashcard-back">
                <h3>{word.translation}</h3>
                <p>{word.exampleRu}</p>
              </div>
            ) : (
              <button
                className="button primary"
                onClick={() => setRevealed(true)}
              >
                Показать значение
                <ArrowRight size={18} />
              </button>
            )}
          </section>
          {revealed && (
            <div className="rating-grid">
              {[
                ['again', 'Не помню', 'Через 10 мин'],
                ['hard', 'Сложно', 'Чуть раньше'],
                ['good', 'Помню', 'По расписанию'],
                ['easy', 'Легко', 'Позже'],
              ].map(([rating, label, detail]) => (
                <button
                  key={rating}
                  disabled={busy}
                  className={`rating ${rating}`}
                  onClick={() => void rate(rating as Rating)}
                >
                  {rating === 'good' ? (
                    <Check size={18} />
                  ) : (
                    <RotateCcw size={18} />
                  )}
                  <strong>{label}</strong>
                  <small>{detail}</small>
                </button>
              ))}
            </div>
          )}
        </>
      )}
      <p className="content-status">
        Алгоритм SM-2 с четырьмя оценками. Это расписание повторений, а не
        измерение уровня языка.
      </p>
    </>
  );
}
