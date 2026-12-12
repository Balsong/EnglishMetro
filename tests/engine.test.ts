import { describe, expect, it } from 'vitest';
import { checkAnswer, normalizeAnswer } from '../src/features/exercises/check';
import { course } from '../src/app/content';
import { validateCourse } from '../src/schemas/content';
import { newCard, schedule } from '../src/algorithms/srs';
import {
  isTelegramLaunch,
  parseStartParameter,
  telegramLessonLink,
} from '../src/integrations/telegram/adapter';
import { summarize } from '../src/app/stats';
describe('answer checking', () => {
  it('ignores case, punctuation, curly apostrophes and allowed contractions', () => {
    expect(normalizeAnswer('  SHE DOESN’T work, on Mondays! ')).toBe(
      'she does not work on mondays',
    );
  });
  it('does not remove grammatical distinctions', () => {
    expect(normalizeAnswer('He works')).not.toBe(normalizeAnswer('He work'));
    expect(normalizeAnswer('a phone')).not.toBe(normalizeAnswer('phone'));
  });
  it('accepts equivalent negative forms', () => {
    const e = course.lessons.find((l) => l.id === '1c_practice')!.exercises[1];
    expect(checkAnswer(e, "they aren't working now!")).toBe(true);
    expect(checkAnswer(e, 'They not working now')).toBe(false);
  });
  it('checks multi-select as sets with exact cardinality', () => {
    const e = course.lessons.find((l) => l.id === '1b_vocabulary')!
      .exercises[2];
    expect(checkAnswer(e, ['quiet', 'helpful'])).toBe(true);
    expect(checkAnswer(e, ['helpful'])).toBe(false);
    expect(checkAnswer(e, ['quiet', 'helpful', 'tall'])).toBe(false);
  });
  it('requires all matching pairs', () => {
    const e = course.lessons[0].exercises[1];
    expect(checkAnswer(e, [...e.answer].reverse())).toBe(true);
    expect(checkAnswer(e, ['get up=ехать на работу'])).toBe(false);
  });
  it('checks ordering with complete tokens', () => {
    const e = course.lessons.find((l) => l.id === '1a_grammar')!.exercises[1];
    expect(checkAnswer(e, ['What', 'languages', 'do', 'you', 'speak'])).toBe(
      true,
    );
    expect(checkAnswer(e, ['What', 'languages', 'you', 'do', 'speak'])).toBe(
      false,
    );
  });
  it('does not pretend to grade open writing or speaking', () => {
    for (const e of course.lessons
      .flatMap((l) => l.exercises)
      .filter((e) => e.rubric))
      expect(checkAnswer(e, 'Any personal response')).toBeNull();
  });
  it('accepts every declared reference answer', () => {
    for (const e of course.lessons.flatMap((l) => l.exercises)) {
      const answer = ['multi-select', 'matching'].includes(e.type)
        ? e.answer
        : e.answer[0];
      expect(checkAnswer(e, answer), e.id).toBe(e.rubric ? null : true);
    }
  });
});
describe('content validation', () => {
  it('validates the complete original MVP', () => {
    expect(validateCourse(course).lessons).toHaveLength(21);
    expect(
      course.lessons.filter((l) => l.file === 1 && l.unit !== 'Hotel'),
    ).toHaveLength(15);
  });
  it('rejects duplicate IDs', () => {
    expect(() =>
      validateCourse({ ...course, words: [...course.words, course.words[0]] }),
    ).toThrow('Duplicate ID');
  });
  it('rejects wrong lesson references', () => {
    const bad = structuredClone(course);
    bad.lessons[0].exercises[0].lessonId = 'wrong';
    expect(() => validateCourse(bad)).toThrow('Invalid lesson reference');
  });
  it('rejects empty exercises and missing explanations', () => {
    const bad = structuredClone(course);
    bad.lessons[0].exercises[0].explanation = '';
    expect(() => validateCourse(bad)).toThrow();
  });
  it('rejects choice answers that cannot be selected', () => {
    const bad = structuredClone(course);
    bad.lessons[0].exercises[0].answer = ['invisible'];
    expect(() => validateCourse(bad)).toThrow();
  });
  it('rejects unsupported claims of reviewed content in generated MVP', () => {
    expect(course.lessons.every((l) => l.status === 'Generated')).toBe(true);
  });
});
describe('SM-2 schedule', () => {
  const now = 100000000;
  it('starts new cards due immediately', () =>
    expect(newCard('word', now).due).toBe(now));
  it('schedules again in ten minutes and increments lapses', () => {
    const c = schedule(newCard('w', now), 'again', now);
    expect(c.due - now).toBe(600000);
    expect(c.lapses).toBe(1);
    expect(c.repetitions).toBe(0);
  });
  it('expands successful intervals from one to six days', () => {
    const first = schedule(newCard('w', now), 'good', now);
    const second = schedule(first, 'good', first.due);
    expect(first.interval).toBe(1);
    expect(second.interval).toBe(6);
    expect(second.history).toHaveLength(2);
  });
  it('keeps easy longer than hard and bounds difficulty/ease', () => {
    const c = newCard('w', now);
    expect(schedule(c, 'easy', now).due).toBeGreaterThan(
      schedule(c, 'hard', now).due,
    );
    let repeated = c;
    for (let i = 0; i < 100; i++) repeated = schedule(repeated, 'again', now);
    expect(repeated.ease).toBeGreaterThanOrEqual(1.3);
    expect(repeated.difficulty).toBeLessThanOrEqual(10);
  });
  it('caps the maximum interval', () => {
    let c = newCard('w', now);
    for (let i = 0; i < 30; i++) c = schedule(c, 'easy', now);
    expect(c.interval).toBe(365);
    expect(c.stability).toBe(365);
  });
});
describe('Telegram adapter', () => {
  it('parses documented startapp lesson IDs', () => {
    expect(parseStartParameter('lesson_1a_grammar')).toBe('1a_grammar');
    expect(telegramLessonLink('metro_test_bot', '1a_grammar')).toBe(
      'https://t.me/metro_test_bot?startapp=lesson_1a_grammar',
    );
  });
  it('rejects URLs and arbitrary routes as start parameters', () => {
    for (const input of [
      'https://evil.test',
      'lesson_../../profile',
      'lesson_<script>',
      undefined,
    ])
      expect(parseStartParameter(input)).toBeNull();
  });
  it('distinguishes launch data from browser hash routes', () => {
    expect(isTelegramLaunch('#/lesson/1a_grammar')).toBe(false);
    expect(isTelegramLaunch('#tgWebAppData=x&tgWebAppPlatform=ios')).toBe(true);
  });
});
describe('statistics', () => {
  it('reports no invented accuracy before practice', () =>
    expect(summarize([]).accuracy).toBeNull());
  it('excludes self-evaluated work from accuracy', () => {
    const base = {
      id: 'a',
      lessonId: 'x',
      exerciseId: 'y',
      answer: 'z',
      at: Date.now(),
      seconds: 10,
      skills: [],
    };
    expect(
      summarize([
        { ...base, correct: true },
        { ...base, id: 'b', correct: null },
      ]).accuracy,
    ).toBe(100);
  });
});

describe('local recommendations', () => {
  it('recommends Foundation after a low diagnostic result', async () => {
    const { recommendLesson } =
      await import('../src/algorithms/recommendation');
    const progress = {
      lessonId: 'diagnostic',
      nextIndex: 10,
      results: Array(10).fill(false),
      completed: true,
      updatedAt: 1,
    };
    expect(recommendLesson(course.lessons, [progress]).kind).toBe('foundation');
  });
  it('resumes an unfinished micro lesson before suggesting a new one', async () => {
    const { recommendLesson } =
      await import('../src/algorithms/recommendation');
    const progress = {
      lessonId: '1b_grammar',
      nextIndex: 1,
      results: [true],
      completed: false,
      updatedAt: 1,
    };
    expect(recommendLesson(course.lessons, [progress]).id).toBe('1b_grammar');
  });
});
