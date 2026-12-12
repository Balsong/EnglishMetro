import { workbook, workbookImageUrl } from './catalog';

export const WORKBOOK_CACHE = 'metro-workbook-v1';
export async function workbookCachedPages() {
  if (!('caches' in globalThis)) return 0;
  const cache = await caches.open(WORKBOOK_CACHE);
  const cached = await Promise.all(
    workbook.pages.map((page) => cache.match(workbookImageUrl(page.image))),
  );
  return cached.filter(Boolean).length;
}
export async function downloadWorkbook(
  onProgress: (done: number, total: number) => void,
  signal: AbortSignal,
) {
  if (!('caches' in globalThis))
    throw new Error(
      'Браузер не предоставляет Cache Storage. Откройте приложение по HTTPS.',
    );
  const cache = await caches.open(WORKBOOK_CACHE);
  onProgress(0, workbook.pages.length);
  for (const [index, page] of workbook.pages.entries()) {
    signal.throwIfAborted();
    const url = workbookImageUrl(page.image);
    if (!(await cache.match(url))) {
      const response = await fetch(url, { signal });
      if (
        !response.ok ||
        !response.headers.get('content-type')?.includes('image/')
      )
        throw new Error(
          `Не удалось скачать страницу ${page.number}. Уже сохранённые страницы остались на устройстве.`,
        );
      await cache.put(url, response);
    }
    onProgress(index + 1, workbook.pages.length);
  }
}
