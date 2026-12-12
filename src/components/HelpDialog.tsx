import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
export function HelpDialog({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      className="help-modal"
      aria-labelledby="help-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) ref.current?.close();
      }}
    >
      <button
        className="icon-button modal-close"
        aria-label="Закрыть справку"
        onClick={() => ref.current?.close()}
      >
        <X size={21} />
      </button>
      <h2 id="help-title">Как устроены занятия</h2>
      <p>
        Начните с диагностики. Она предложит повторить основы или перейти к File
        1.
      </p>
      <p>
        В каждом уроке есть короткое объяснение и несколько упражнений. После
        нажатия «Проверить ответ» результат сохраняется на устройстве. После
        закрытия урок откроется на следующем задании.
      </p>
      <p>
        Добавляйте слова в словарь и возвращайтесь к карточкам, когда подойдёт
        время повторения.
      </p>
      <h3>Занятия без сети</h3>
      <p>
        Откройте раздел «Загрузки» и дождитесь готовности приложения. На iPhone
        установите его через Safari: Поделиться → На экран «Домой».
      </p>
      <p className="muted small">
        Материалы предварительные, ожидают языковой рецензии. Облачная
        синхронизация пока не подключена.
      </p>
      <button className="button primary" onClick={() => ref.current?.close()}>
        Закрыть справку
      </button>
    </dialog>
  );
}
