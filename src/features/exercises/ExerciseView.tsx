import { useState } from 'react';
import { Check, Lightbulb, RotateCcw, Volume2 } from 'lucide-react';
import type { Exercise } from '../../schemas/content';
import { speak } from './speech';
import { course } from '../../app/content';
import { addWord } from '../../storage/db';
import { notify, safely } from '../../app/notifications';
interface Props {
  exercise: Exercise;
  disabled: boolean;
  exam: boolean;
  onSubmit: (value: string | string[]) => Promise<void>;
}
export function ExerciseView({ exercise: e, disabled, exam, onSubmit }: Props) {
  const [text, setText] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [tokens, setTokens] = useState<number[]>([]);
  const [pairs, setPairs] = useState<Record<string, string>>({});
  const [hint, setHint] = useState(false);
  const [transcript, setTranscript] = useState(false);
  const [rate, setRate] = useState(0.85);
  const choice = [
    'choice',
    'true-false',
    'reading',
    'listening',
    'dialogue',
  ].includes(e.type);
  const open = e.type === 'speaking' || e.type === 'writing';
  let value: string | string[] = text;
  if (choice) value = selected[0] ?? '';
  if (e.type === 'multi-select') value = selected;
  if (e.type === 'order') value = tokens.map((i) => e.options![i]).join(' ');
  if (e.type === 'matching')
    value = Object.entries(pairs)
      .filter(([, v]) => v)
      .map(([k, v]) => `${k}=${v}`);
  const valid =
    e.type === 'matching'
      ? Object.values(pairs).filter(Boolean).length === e.answer.length
      : Array.isArray(value)
        ? value.length > 0
        : value.trim().length > 0;
  const toggle = (option: string) =>
    setSelected((current) =>
      e.type === 'multi-select'
        ? current.includes(option)
          ? current.filter((v) => v !== option)
          : [...current, option]
        : [option],
    );
  return (
    <form
      className="exercise"
      onSubmit={(event) => {
        event.preventDefault();
        if (!disabled && valid) void onSubmit(value);
      }}
    >
      <div className="eyebrow">
        {open
          ? 'Самостоятельная практика'
          : e.type === 'order'
            ? 'Соберите предложение'
            : e.type === 'matching'
              ? 'Найдите пары'
              : 'Ваша очередь'}
      </div>
      <h2>{e.prompt}</h2>
      {e.passage && (
        <div className="passage">
          {e.passage.split(/(\s+)/).map((token, i) => {
            const word = course.words.find(
              (w) =>
                w.word.toLowerCase() ===
                token.replace(/[^a-z]/gi, '').toLowerCase(),
            );
            return word ? (
              <button
                type="button"
                className="inline-word"
                key={i}
                title={`Сохранить «${word.word}»`}
                onClick={() =>
                  void safely(() => addWord(word), `«${word.word}» в словаре`)
                }
              >
                {token}
              </button>
            ) : (
              token
            );
          })}
        </div>
      )}
      {(e.audioText || e.audio) && (
        <div className="audio-panel">
          <button
            type="button"
            className="button secondary"
            onClick={() => {
              if (e.audio) {
                const audio = new Audio(
                  `${import.meta.env.BASE_URL}${e.audio}`,
                );
                audio.playbackRate = rate;
                void audio
                  .play()
                  .catch(() => notify('Аудио недоступно. Откройте текст.'));
              } else if (!speak(e.audioText!, rate)) {
                notify('Озвучивание недоступно. Используйте текст.');
                setTranscript(true);
              }
            }}
          >
            <Volume2 size={20} />
            Прослушать
          </button>
          <label className="speed">
            Скорость
            <select
              aria-label="Скорость аудио"
              value={rate}
              onChange={(ev) => setRate(Number(ev.target.value))}
            >
              <option value={0.65}>0.65×</option>
              <option value={0.85}>0.85×</option>
              <option value={1}>1×</option>
            </select>
          </label>
          <button
            className="text-button"
            type="button"
            onClick={() => setTranscript(!transcript)}
          >
            {transcript ? 'Скрыть текст' : 'Показать текст'}
          </button>
          {transcript && <p className="transcript">{e.audioText}</p>}
          <small>
            Системный голос. Офлайн-доступность зависит от устройства. С текстом
            это практика чтения.
          </small>
        </div>
      )}
      {(choice || e.type === 'multi-select') && (
        <div className="answer-options">
          {e.options?.map((option, i) => (
            <button
              type="button"
              key={option}
              disabled={disabled}
              className={`answer-option ${selected.includes(option) ? 'selected' : ''}`}
              aria-pressed={selected.includes(option)}
              onClick={() => toggle(option)}
            >
              <span className="option-letter">
                {String.fromCharCode(65 + i)}
              </span>
              <span>{option}</span>
              {selected.includes(option) && <Check size={19} />}
            </button>
          ))}
        </div>
      )}
      {e.type === 'order' && (
        <>
          <div className="sentence-area" aria-label="Ваше предложение">
            {tokens.length ? (
              tokens.map((index, i) => (
                <button
                  key={i}
                  type="button"
                  disabled={disabled}
                  className="word-token"
                  onClick={() => setTokens(tokens.filter((_, n) => n !== i))}
                >
                  {e.options![index]}
                </button>
              ))
            ) : (
              <span>Нажимайте на слова в нужном порядке</span>
            )}
          </div>
          <div className="token-options">
            {e.options?.map((token, i) => (
              <button
                className="word-token"
                key={i}
                type="button"
                disabled={disabled || tokens.includes(i)}
                onClick={() => setTokens([...tokens, i])}
              >
                {token}
              </button>
            ))}
            <button
              type="button"
              className="icon-button"
              aria-label="Сбросить предложение"
              disabled={disabled}
              onClick={() => setTokens([])}
            >
              <RotateCcw size={18} />
            </button>
          </div>
        </>
      )}
      {e.type === 'matching' && (
        <div className="matching-list">
          {e.answer
            .map((pair) => pair.split('=')[0])
            .map((left) => (
              <label key={left}>
                <span>{left}</span>
                <select
                  aria-label={`Перевод: ${left}`}
                  value={pairs[left] ?? ''}
                  disabled={disabled}
                  onChange={(ev) =>
                    setPairs({ ...pairs, [left]: ev.target.value })
                  }
                >
                  <option value="">Выберите перевод</option>
                  {e.options?.slice(e.answer.length).map((right) => (
                    <option key={right}>{right}</option>
                  ))}
                </select>
              </label>
            ))}
        </div>
      )}
      {!choice && !['multi-select', 'order', 'matching'].includes(e.type) && (
        <label className="input-label">
          {open ? 'Ваш ответ или заметки для самопроверки' : 'Ваш ответ'}
          <textarea
            autoComplete="off"
            autoCapitalize="sentences"
            spellCheck={false}
            aria-label="Ваш ответ"
            maxLength={5000}
            rows={open ? 5 : 2}
            value={text}
            disabled={disabled}
            onChange={(ev) => setText(ev.target.value)}
            placeholder={
              open ? 'Напишите здесь…' : 'Введите ответ на английском…'
            }
          />
        </label>
      )}
      {open && (
        <div className="rubric">
          <strong>Критерии самопроверки</strong>
          {e.rubric?.map((item) => (
            <p key={item}>✓ {item}</p>
          ))}
          <small>
            Открытый ответ сохраняется для самостоятельной проверки. Балл
            точности за него не начисляется.
          </small>
        </div>
      )}
      {!exam && !disabled && (
        <button
          className="text-button hint-button"
          type="button"
          onClick={() => setHint(!hint)}
        >
          <Lightbulb size={17} />
          {hint ? 'Скрыть подсказку' : 'Нужна подсказка?'}
        </button>
      )}
      {hint && !disabled && <p className="hint">{e.hint}</p>}
      {!disabled && (
        <button
          className="button primary check-button"
          disabled={!valid}
          type="submit"
        >
          {open ? 'Сохранить и свериться' : 'Проверить ответ'}
          <Check size={19} />
        </button>
      )}
    </form>
  );
}
