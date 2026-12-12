import {
  Component,
  useEffect,
  useRef,
  useState,
  lazy,
  Suspense,
  type ErrorInfo,
  type ReactNode,
} from 'react';
import {
  HashRouter,
  Link,
  NavLink,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import {
  ArrowDownToLine,
  BookOpen,
  CircleHelp,
  House,
  Map,
  Menu,
  UserRound,
  Wifi,
  WifiOff,
  X,
  Zap,
} from 'lucide-react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { HelpDialog } from '../components/HelpDialog';
import { HomePage } from '../features/lessons/HomePage';
import { CoursePage } from '../features/lessons/CoursePage';
import { LessonPage } from '../features/lessons/LessonPage';
import { VocabularyPage } from '../features/vocabulary/VocabularyPage';
import { PracticePage } from '../features/assessment/PracticePage';
import { ProfilePage } from '../features/statistics/ProfilePage';
import { ReviewPage } from '../features/review/ReviewPage';
import { GrammarPage } from '../features/grammar/GrammarPage';
import { OfflinePage } from '../features/offline/OfflinePage';
import { notify } from './notifications';
import { setTelegramBack } from '../integrations/telegram/adapter';
const WorkbookPage = lazy(() =>
  import('../features/workbook/WorkbookPage').then((module) => ({
    default: module.WorkbookPage,
  })),
);
const navigation = [
  { to: '/', label: 'Главная', icon: House },
  { to: '/course', label: 'Курс', icon: Map },
  { to: '/vocabulary', label: 'Словарь', icon: BookOpen },
  { to: '/practice', label: 'Практика', icon: Zap },
  { to: '/profile', label: 'Профиль', icon: UserRound },
];
function AppShell() {
  const [online, setOnline] = useState(navigator.onLine);
  const [toast, setToast] = useState('');
  const [help, setHelp] = useState(false);
  const helpTrigger = useRef<HTMLButtonElement>(null);
  const [menu, setMenu] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisterError: () =>
      notify(
        'Не удалось подготовить PWA. Проверьте соединение и перезагрузите страницу.',
      ),
  });
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);
  useEffect(() => {
    const show = (event: Event) =>
      setToast((event as CustomEvent<string>).detail);
    window.addEventListener('metro:notice', show);
    return () => window.removeEventListener('metro:notice', show);
  }, []);
  useEffect(() => {
    if (!toast) return;
    const timeout = setTimeout(() => setToast(''), 6000);
    return () => clearTimeout(timeout);
  }, [toast]);
  useEffect(() => {
    window.scrollTo(0, 0);
    return setTelegramBack(location.pathname !== '/', () => navigate('/'));
  }, [location.pathname, navigate]);
  const lessonPage =
    location.pathname.startsWith('/lesson/') ||
    location.pathname === '/quick' ||
    location.pathname === '/errors';
  return (
    <div className="app-shell">
      <a
        className="skip-link"
        href="#main"
        onClick={(event) => {
          event.preventDefault();
          const main = document.getElementById('main');
          main?.focus();
          main?.scrollIntoView();
        }}
      >
        К содержимому
      </a>
      {menu && (
        <button
          className="menu-backdrop"
          aria-label="Закрыть меню"
          onClick={() => setMenu(false)}
        />
      )}
      <aside
        className={`sidebar ${menu ? 'mobile-open' : ''}`}
        onClick={(event) => {
          if ((event.target as Element).closest('a')) setMenu(false);
        }}
      >
        {menu && (
          <button
            className="icon-button menu-close"
            aria-label="Закрыть боковое меню"
            onClick={() => setMenu(false)}
          >
            <X size={20} />
          </button>
        )}
        <Link to="/" className="brand" aria-label="English Metro — главная">
          <span className="brand-mark" aria-hidden="true">
            m
          </span>
          <span className="brand-name">
            english
            <br />
            metro
          </span>
        </Link>
        <nav
          id="sidebar-navigation"
          className="main-nav"
          aria-label="Основная навигация"
        >
          {navigation.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'}>
              <Icon size={20} />
              <span>{label}</span>
              <span className="nav-active-dot" />
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <Link to="/workbook" className="sidebar-utility">
            <BookOpen size={18} />
            Workbook · 12 Files
          </Link>
          <Link to="/offline" className="sidebar-utility">
            <ArrowDownToLine size={18} />
            Офлайн-материалы
          </Link>
          <button
            ref={helpTrigger}
            className="sidebar-utility"
            onClick={() => setHelp(true)}
          >
            <CircleHelp size={18} />
            Как это работает
          </button>
          <div className="sidebar-version">
            English Metro <span>0.2</span>
          </div>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-button mobile-menu"
              aria-label={menu ? 'Закрыть меню' : 'Открыть меню'}
              aria-expanded={menu}
              aria-controls="sidebar-navigation"
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X size={21} /> : <Menu size={21} />}
            </button>
            <span className="breadcrumb">
              English Metro<span>/</span>
              <strong>
                {lessonPage
                  ? 'Урок'
                  : (navigation.find((n) => n.to === location.pathname)
                      ?.label ??
                    (location.pathname === '/review'
                      ? 'Повторение'
                      : location.pathname.startsWith('/workbook')
                        ? 'Workbook'
                        : location.pathname === '/grammar'
                          ? 'Грамматика'
                          : 'Офлайн'))}
              </strong>
            </span>
          </div>
          <div className="topbar-right">
            <span className={`connection ${online ? '' : 'is-offline'}`}>
              {online ? <Wifi size={14} /> : <WifiOff size={14} />}
              <span>{online ? 'В сети' : 'Без сети'}</span>
              <i />
            </span>
            <Link
              to="/profile"
              className="avatar small-avatar"
              aria-label="Мой профиль"
            >
              <UserRound size={18} />
            </Link>
          </div>
        </header>
        <main
          id="main"
          tabIndex={-1}
          className={`main-content ${lessonPage ? 'lesson-main' : ''}`}
        >
          <Suspense fallback={<p role="status">Загружаем раздел…</p>}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/course" element={<CoursePage />} />
              <Route path="/lesson/:id" element={<LessonPage />} />
              <Route path="/quick" element={<LessonPage quick />} />
              <Route path="/errors" element={<LessonPage errors />} />
              <Route path="/vocabulary" element={<VocabularyPage />} />
              <Route path="/practice" element={<PracticePage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/review" element={<ReviewPage />} />
              <Route path="/grammar" element={<GrammarPage />} />
              <Route path="/offline" element={<OfflinePage />} />
              <Route path="/workbook" element={<WorkbookPage />} />
              <Route path="/workbook/:sectionId" element={<WorkbookPage />} />
              <Route
                path="*"
                element={
                  <div className="empty-state">
                    <h1>Такой остановки пока нет</h1>
                    <Link to="/">Вернуться на главную</Link>
                  </div>
                }
              />
            </Routes>
          </Suspense>
        </main>
      </div>
      <nav className="bottom-nav" aria-label="Мобильная навигация">
        {navigation.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end={to === '/'}>
            <Icon size={21} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      {toast && (
        <div className="toast" role="status">
          {toast}
          <button
            className="icon-button"
            aria-label="Закрыть уведомление"
            onClick={() => setToast('')}
          >
            <X size={16} />
          </button>
        </div>
      )}
      {needRefresh && (
        <div className="update-banner" role="status">
          <strong>Есть обновление English Metro</strong>
          <p>Ответы уже сохранены. Обновить приложение?</p>
          <button
            className="button primary"
            onClick={() => void updateServiceWorker(true)}
          >
            Обновить
          </button>
          <button className="text-button" onClick={() => setNeedRefresh(false)}>
            Позже
          </button>
        </div>
      )}
      {help && (
        <HelpDialog
          onClose={() => {
            setHelp(false);
            helpTrigger.current?.focus();
          }}
        />
      )}
    </div>
  );
}
class ErrorBoundary extends Component<
  { children: ReactNode },
  { error: boolean }
> {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application error', error.message, info.componentStack);
  }
  render() {
    if (this.state.error)
      return (
        <div className="fatal-error">
          <h1>Не удалось открыть приложение</h1>
          <p>
            Проверьте, разрешено ли браузеру локальное хранение данных, и
            перезагрузите страницу. Данные не удалялись.
          </p>
          <button
            className="button primary"
            onClick={() => window.location.reload()}
          >
            Попробовать ещё раз
          </button>
        </div>
      );
    return this.props.children;
  }
}
export function App() {
  return (
    <ErrorBoundary>
      <HashRouter>
        <AppShell />
      </HashRouter>
    </ErrorBoundary>
  );
}
