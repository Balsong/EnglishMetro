import { z } from 'zod';
const optionalName = (pattern: RegExp) =>
  z
    .string()
    .trim()
    .transform((value) => value.replace(/^@/, ''))
    .refine((value) => !value || pattern.test(value), 'Invalid Telegram name');
const publicSchema = z
  .object({
    botUsername: optionalName(/^[A-Za-z0-9_]{5,32}$/),
    appShortName: optionalName(/^[A-Za-z0-9_]{3,30}$/),
    channelUsername: optionalName(/^[A-Za-z0-9_]{5,32}$/),
    appUrl: z
      .string()
      .trim()
      .refine((value) => {
        if (!value) return true;
        try {
          return new URL(value).protocol === 'https:';
        } catch {
          return false;
        }
      }, 'App URL must use HTTPS'),
  })
  .refine(
    (value) => !value.appShortName || !!value.botUsername,
    'Set bot username before app short name',
  );
export function parseTelegramPublicConfig(
  env: Record<string, string | undefined>,
) {
  const forbidden = Object.keys(env).filter(
    (key) => /^VITE_.*(?:BOT_TOKEN|SECRET|SERVICE_ROLE)/i.test(key) && env[key],
  );
  if (forbidden.length)
    throw new Error(
      `Server secrets must not use a VITE_ prefix: ${forbidden.join(', ')}`,
    );
  return publicSchema.parse({
    botUsername: env.VITE_TELEGRAM_BOT_USERNAME ?? '',
    appShortName: env.VITE_TELEGRAM_APP_SHORT_NAME ?? '',
    channelUsername: env.VITE_TELEGRAM_CHANNEL_USERNAME ?? '',
    appUrl: env.VITE_APP_URL ?? '',
  });
}
export function createMiniAppLink(
  config: ReturnType<typeof parseTelegramPublicConfig>,
  lessonId?: string,
) {
  if (!config.botUsername) return null;
  if (lessonId && !/^[a-z0-9_]{1,60}$/.test(lessonId))
    throw new Error('Invalid lesson ID');
  const path = config.appShortName
    ? `${config.botUsername}/${config.appShortName}`
    : config.botUsername;
  return `https://t.me/${path}${lessonId ? `?startapp=lesson_${lessonId}` : '?startapp'}`;
}
