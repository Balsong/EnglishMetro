import {
  BookOpen,
  Headphones,
  MessageCircle,
  RotateCcw,
  Target,
  TrainFront,
  Type,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeading, Pill } from '../../components/ui';
const modes = [
  {
    title: 'Workbook',
    text: 'Все 36 тем, Practical English и повторения. Исходные задания, ваши ответы и ключи для самопроверки.',
    icon: BookOpen,
    to: '/workbook',
    tone: 'sage',
    badge: '12 Files',
  },
  {
    title: 'Metro Mode',
    text: 'Без микрофона и лишнего ввода. Уроки, которые удобно проходить в дороге.',
    icon: TrainFront,
    to: '/lesson/1a_vocabulary',
    tone: 'sage',
    badge: 'В дороге',
  },
  {
    title: 'Review Mode',
    text: 'Персональные карточки возвращаются по расписанию повторений.',
    icon: RotateCcw,
    to: '/review',
    tone: 'beige',
    badge: 'Вспомнить',
  },
  {
    title: 'Focus Mode',
    text: 'Вернитесь к правилу и закрепите его в коротком тесте.',
    icon: Type,
    to: '/grammar',
    tone: 'sage',
    badge: 'Разобраться',
  },
  {
    title: 'Listening Mode',
    text: 'Короткие оригинальные записи системным голосом. Есть текстовый режим.',
    icon: Headphones,
    to: '/lesson/1a_comprehension',
    tone: 'peach',
    badge: 'В наушниках',
  },
  {
    title: 'Speaking & Writing',
    text: 'Опишите сцену по понятным критериям. Ответ проверяете самостоятельно.',
    icon: MessageCircle,
    to: '/lesson/1c_practice',
    tone: 'beige',
    badge: 'В своём темпе',
  },
  {
    title: 'Ошибки на повторение',
    text: 'Решите ещё раз задания, в которых были ошибки.',
    icon: Target,
    to: '/errors',
    tone: 'peach',
    badge: 'Закрепить',
  },
  {
    title: 'Входная диагностика',
    text: '10 вопросов без подсказок. Ориентир для выбора старта, не экзамен CEFR.',
    icon: BookOpen,
    to: '/lesson/diagnostic',
    tone: 'sage',
    badge: 'Проверить основу',
  },
];
export function PracticePage() {
  return (
    <>
      <PageHeading
        eyebrow="Занятия"
        title="Практика"
        description="Выберите навык или вернитесь к заданиям, в которых были ошибки."
      />
      <div className="practice-grid">
        {modes.map(({ title, text, icon: Icon, to, tone, badge }) => (
          <Link className="card practice-mode" key={title} to={to}>
            <div className={`section-icon ${tone}`}>
              <Icon size={26} />
            </div>
            <Pill>{badge}</Pill>
            <h2>{title}</h2>
            <p>{text}</p>
            <span className="text-button">Начать →</span>
          </Link>
        ))}
      </div>
    </>
  );
}
