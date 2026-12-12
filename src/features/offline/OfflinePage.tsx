import { useEffect, useState } from 'react';
import {
  ArrowDownToLine,
  Check,
  HardDrive,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { cachedPackSize, downloadPack, packs, removePack } from './manager';
import { messageOf, notify } from '../../app/notifications';
import { ActionLink, PageHeading, Pill } from '../../components/ui';
export function OfflinePage() {
  const [sizes, setSizes] = useState<Record<string, number>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [storage, setStorage] = useState<{ usage?: number; quota?: number }>(
    {},
  );
  const [persistent, setPersistent] = useState(false);
  const [ready, setReady] = useState(!!navigator.serviceWorker?.controller);
  useEffect(() => {
    let mounted = true;
    Promise.all(
      packs.map(async (p) => [p.id, await cachedPackSize(p.id)] as const),
    )
      .then((entries) => {
        if (mounted) setSizes(Object.fromEntries(entries));
      })
      .catch(() =>
        notify('Cache Storage недоступен. Проверьте настройки браузера.'),
      );
    navigator.storage
      ?.estimate?.()
      .then((v) => {
        if (mounted) setStorage(v);
      })
      .catch(() => {});
    navigator.storage
      ?.persisted?.()
      .then((v) => {
        if (mounted) setPersistent(v);
      })
      .catch(() => {});
    const update = () => setReady(!!navigator.serviceWorker?.controller);
    navigator.serviceWorker?.addEventListener('controllerchange', update);
    return () => {
      mounted = false;
      navigator.serviceWorker?.removeEventListener('controllerchange', update);
    };
  }, []);
  async function manage(id: string, remove = false) {
    setBusy(id);
    try {
      if (remove) {
        await removePack(id);
        setSizes({ ...sizes, [id]: 0 });
      } else {
        const size = await downloadPack(id);
        setSizes({ ...sizes, [id]: size });
        notify('Пакет проверен и сохранён');
      }
      if (navigator.storage?.estimate)
        setStorage(await navigator.storage.estimate());
    } catch (error) {
      notify(messageOf(error));
    } finally {
      setBusy(null);
    }
  }
  return (
    <>
      <PageHeading
        eyebrow="Загрузки"
        title="Офлайн-материалы"
        description="Сохраните приложение и материалы перед поездкой."
      />
      <div className={`offline-status card ${ready ? 'ready' : ''}`}>
        <ShieldCheck size={30} />
        <div>
          <h3>
            {ready
              ? 'Приложение готово к работе без сети'
              : 'Приложение ещё не сохранено'}
          </h3>
          <p>
            {ready
              ? 'MVP-уроки и словарь входят в оболочку. Прогресс хранится отдельно в IndexedDB.'
              : 'Откройте production-сборку онлайн, дождитесь установки service worker и перезагрузите страницу.'}
          </p>
        </div>
        <Pill tone={ready ? 'green' : ''}>{ready ? 'Готово' : 'Ожидание'}</Pill>
      </div>
      <div className="download-list">
        <article className="card download-card">
          <div className="section-icon sage">
            <ArrowDownToLine size={25} />
          </div>
          <div className="download-info">
            <h3>Workbook · все 12 Files</h3>
            <p>
              98 страниц с иллюстрациями и ключами. Загрузка и состояние кеша —
              в разделе Workbook.
            </p>
            <small>
              Страницы сохраняются при просмотре; всю тетрадь можно скачать
              заранее.
            </small>
          </div>
          <ActionLink to="/workbook" secondary>
            Открыть
          </ActionLink>
        </article>
        {packs.map((p) => (
          <article className="card download-card" key={p.id}>
            <div className="section-icon sage">
              <ArrowDownToLine size={25} />
            </div>
            <div className="download-info">
              <h3>{p.title}</h3>
              <p>{p.detail}</p>
              <small>
                {sizes[p.id]
                  ? `Копия пакета в кеше · ${Math.ceil(sizes[p.id] / 1024)} КБ`
                  : 'JSON-пакет не скачан отдельно'}
              </small>
            </div>
            {sizes[p.id] ? (
              <>
                <Pill tone="green">
                  <Check size={14} />
                  Скачан
                </Pill>
                <button
                  className="icon-button"
                  disabled={!!busy}
                  aria-label={`Удалить копию пакета ${p.id}`}
                  onClick={() => void manage(p.id, true)}
                >
                  <Trash2 size={18} />
                </button>
              </>
            ) : (
              <button
                className="button secondary"
                disabled={!!busy}
                onClick={() => void manage(p.id)}
              >
                <ArrowDownToLine size={17} />
                {busy === p.id ? 'Загружаем…' : 'Скачать'}
              </button>
            )}
          </article>
        ))}
      </div>
      <div className="offline-details">
        <section className="card">
          <HardDrive size={25} />
          <h3>Хранилище устройства</h3>
          <p>
            {storage.usage !== undefined
              ? `Приложение использует примерно ${(storage.usage / 1024 / 1024).toFixed(1)} МБ.`
              : 'Браузер не сообщает объём хранилища.'}
          </p>
          <p className="small muted">
            iOS может очищать данные сайта. Скачанная копия JSON удаляется
            отдельно; встроенный MVP остаётся в кеше оболочки.
          </p>
          <button
            className="button secondary"
            disabled={persistent}
            onClick={() => {
              if (!navigator.storage?.persist) {
                notify('Браузер не поддерживает запрос постоянного хранилища');
                return;
              }
              void navigator.storage
                .persist()
                .then((result) => {
                  setPersistent(result);
                  notify(
                    result
                      ? 'Постоянное хранилище разрешено'
                      : 'Браузер не предоставил постоянное хранилище',
                  );
                })
                .catch((error) => notify(messageOf(error)));
            }}
          >
            {persistent
              ? 'Постоянное хранение разрешено'
              : 'Запросить постоянное хранение'}
          </button>
        </section>
        <section className="card">
          <ShieldCheck size={25} />
          <h3>Твой прогресс — с тобой</h3>
          <p>
            Экспортируй резервную копию перед очисткой браузера или переносом на
            другое устройство.
          </p>
          <ActionLink to="/profile" secondary>
            Резервная копия
          </ActionLink>
          <p className="small muted">
            Системное озвучивание не входит в пакет. Для него нужен
            установленный локальный английский голос. Telegram Mini App может
            требовать интернет для запуска.
          </p>
        </section>
      </div>
    </>
  );
}
