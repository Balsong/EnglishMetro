import { afterEach, expect, it, vi } from 'vitest';
const sdk = vi.hoisted(() => ({
  ready: vi.fn(),
  expand: vi.fn(),
  onEvent: vi.fn(),
  themeParams: { bg_color: '#122334', button_color: '#456789' },
  colorScheme: 'dark',
  contentSafeAreaInset: { top: 10, bottom: 15, left: 0, right: 0 },
  isVersionAtLeast: () => true,
  initDataUnsafe: { start_param: 'lesson_1a_grammar' },
  BackButton: {
    show: vi.fn(),
    hide: vi.fn(),
    onClick: vi.fn(),
    offClick: vi.fn(),
  },
  HapticFeedback: { notificationOccurred: vi.fn() },
}));
vi.mock('@twa-dev/sdk', () => ({ default: sdk }));
afterEach(() => vi.unstubAllGlobals());
it('integrates theme, safe area, ready, back button and haptic without trusted auth', async () => {
  const setProperty = vi.fn();
  const dataset: Record<string, string> = {};
  vi.stubGlobal('location', {
    hash: '#tgWebAppData=untrusted&tgWebAppPlatform=ios&tgWebAppStartParam=lesson_1a_grammar',
  });
  vi.stubGlobal('document', {
    documentElement: { style: { setProperty }, dataset },
  });
  const { initializeTelegram, setTelegramBack, haptic } =
    await import('../src/integrations/telegram/adapter');
  expect(await initializeTelegram()).toBe('1a_grammar');
  expect(sdk.ready).toHaveBeenCalled();
  expect(sdk.expand).toHaveBeenCalled();
  expect(dataset.telegram).toBe('dark');
  expect(setProperty).toHaveBeenCalledWith('--tg-safe-bottom', '15px');
  const callback = vi.fn();
  const cleanup = setTelegramBack(true, callback);
  expect(sdk.BackButton.show).toHaveBeenCalled();
  expect(sdk.BackButton.onClick).toHaveBeenCalledWith(callback);
  cleanup();
  expect(sdk.BackButton.offClick).toHaveBeenCalledWith(callback);
  haptic(false);
  expect(sdk.HapticFeedback.notificationOccurred).toHaveBeenCalledWith('error');
});

it('builds optional public Mini App links and keeps secrets out of public configuration', async () => {
  const { parseTelegramPublicConfig, createMiniAppLink } =
    await import('../src/integrations/telegram/public-config');
  expect(createMiniAppLink(parseTelegramPublicConfig({}))).toBeNull();
  const config = parseTelegramPublicConfig({
    VITE_TELEGRAM_BOT_USERNAME: '@english_metro_bot',
    VITE_APP_URL: 'https://example.com/metro/',
  });
  expect(createMiniAppLink(config, '1a_grammar')).toBe(
    'https://t.me/english_metro_bot?startapp=lesson_1a_grammar',
  );
  expect(
    createMiniAppLink({ ...config, appShortName: 'learn' }, '1a_grammar'),
  ).toBe('https://t.me/english_metro_bot/learn?startapp=lesson_1a_grammar');
  expect(() =>
    parseTelegramPublicConfig({ VITE_BOT_TOKEN: 'sensitive-value' }),
  ).toThrow('Server secrets');
  expect(() =>
    parseTelegramPublicConfig({ VITE_APP_URL: 'http://example.com' }),
  ).toThrow();
  expect(() =>
    parseTelegramPublicConfig({ VITE_TELEGRAM_BOT_USERNAME: 'bad/name' }),
  ).toThrow();
  expect(() => createMiniAppLink(config, '../../admin')).toThrow(
    'Invalid lesson ID',
  );
});
