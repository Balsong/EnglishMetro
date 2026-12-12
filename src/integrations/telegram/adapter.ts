import type WebApp from '@twa-dev/sdk';
type TelegramApp = typeof WebApp;
let app: TelegramApp | undefined;
export function parseStartParameter(value: string | undefined) {
  if (!value || !/^lesson_[a-z0-9_]{1,60}$/.test(value)) return null;
  return value.slice(7);
}
export function isTelegramLaunch(hash: string) {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  return params.has('tgWebAppData') && params.has('tgWebAppPlatform');
}
export async function initializeTelegram() {
  if (!isTelegramLaunch(location.hash)) return null;
  const sdk = (await import('@twa-dev/sdk')).default;
  app = sdk;
  sdk.ready();
  sdk.expand();
  const updateTheme = () => {
    const p = sdk.themeParams;
    if (p.bg_color)
      document.documentElement.style.setProperty('--tg-bg', p.bg_color);
    if (p.button_color)
      document.documentElement.style.setProperty('--tg-accent', p.button_color);
    document.documentElement.dataset.telegram = sdk.colorScheme;
    const safe = sdk.contentSafeAreaInset;
    if (safe)
      for (const side of ['top', 'bottom', 'left', 'right'] as const)
        document.documentElement.style.setProperty(
          `--tg-safe-${side}`,
          `${safe[side]}px`,
        );
  };
  updateTheme();
  sdk.onEvent('themeChanged', updateTheme);
  if (sdk.isVersionAtLeast('8.0'))
    sdk.onEvent('contentSafeAreaChanged', updateTheme);
  const params = new URLSearchParams(location.hash.slice(1));
  return parseStartParameter(
    params.get('tgWebAppStartParam') ?? sdk.initDataUnsafe.start_param,
  );
}
export function setTelegramBack(visible: boolean, callback: () => void) {
  if (!app) return () => {};
  if (visible) app.BackButton.show();
  else app.BackButton.hide();
  app.BackButton.onClick(callback);
  return () => app?.BackButton.offClick(callback);
}
export function haptic(success: boolean) {
  if (app?.isVersionAtLeast('6.1'))
    app.HapticFeedback.notificationOccurred(success ? 'success' : 'error');
}
export function telegramLessonLink(bot: string, lesson: string) {
  if (!/^[a-zA-Z0-9_]{5,32}$/.test(bot) || !/^[a-z0-9_]{1,60}$/.test(lesson))
    throw new Error('Invalid Telegram link');
  return `https://t.me/${bot}?startapp=lesson_${lesson}`;
}
