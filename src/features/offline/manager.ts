import { validateCourse } from '../../schemas/content';
export const PACK_CACHE = 'metro-packs-v1';
export const packs = [
  {
    id: 'file-01',
    title: 'File 1 · Everyday Communication',
    detail: '15 микроуроков + гостиница, словарь, грамматика',
  },
  {
    id: 'foundation',
    title: 'Foundation + диагностика',
    detail: '4 вводных урока и 10 вопросов диагностики',
  },
];
export const packUrl = (id: string) =>
  new URL(`${import.meta.env.BASE_URL}packs/${id}.json`, location.origin).href;
export async function downloadPack(id: string) {
  if (!packs.some((p) => p.id === id)) throw new Error('Неизвестный пакет');
  const freshUrl = new URL(packUrl(id));
  freshUrl.searchParams.set('download', String(Date.now()));
  const response = await fetch(freshUrl, { cache: 'no-store' });
  if (!response.ok) throw new Error('Не удалось скачать пакет');
  const data = await response.clone().json();
  validateCourse(data);
  const cache = await caches.open(PACK_CACHE);
  await cache.put(packUrl(id), response);
  return new Blob([JSON.stringify(data)]).size;
}
export async function cachedPackSize(id: string) {
  if (!('caches' in globalThis)) return 0;
  const cache = await caches.open(PACK_CACHE);
  const response = await cache.match(packUrl(id));
  return response ? (await response.blob()).size : 0;
}
export async function removePack(id: string) {
  return (await caches.open(PACK_CACHE)).delete(packUrl(id));
}
