export function notify(message: string) {
  window.dispatchEvent(new CustomEvent('metro:notice', { detail: message }));
}
export const messageOf = (error: unknown) =>
  error instanceof Error
    ? error.message
    : 'Не удалось выполнить действие. Попробуйте ещё раз.';
export async function safely(action: () => Promise<unknown>, success?: string) {
  try {
    await action();
    if (success) notify(success);
  } catch (error) {
    notify(messageOf(error));
  }
}
