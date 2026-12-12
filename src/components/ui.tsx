import { ArrowRight, Clock3, Volume2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';
import { speak } from '../features/exercises/speech';
import { notify } from '../app/notifications';
export function PageHeading({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {children}
    </div>
  );
}
export function ActionLink({
  to,
  children,
  secondary = false,
}: {
  to: string;
  children: ReactNode;
  secondary?: boolean;
}) {
  return (
    <Link className={`button ${secondary ? 'secondary' : 'primary'}`} to={to}>
      {children}
      <ArrowRight size={18} />
    </Link>
  );
}
export function Pill({
  children,
  tone = '',
}: {
  children: ReactNode;
  tone?: string;
}) {
  return <span className={`pill ${tone}`}>{children}</span>;
}
export function EmptyState({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="empty-state">
      <h3>{title}</h3>
      <p>{children}</p>
    </div>
  );
}
export function Minutes({ value }: { value: number }) {
  return (
    <span className="minutes">
      <Clock3 size={14} />
      {value} мин
    </span>
  );
}
export function SpeakButton({ text }: { text: string }) {
  return (
    <button
      className="icon-button"
      aria-label={`Озвучить: ${text}`}
      onClick={() => {
        if (!speak(text))
          notify('Локальный английский голос недоступен на устройстве.');
      }}
    >
      <Volume2 size={19} />
    </button>
  );
}
