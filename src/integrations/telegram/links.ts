import { createMiniAppLink, parseTelegramPublicConfig } from './public-config';
export const telegramConfig = parseTelegramPublicConfig({
  VITE_TELEGRAM_BOT_USERNAME: import.meta.env.VITE_TELEGRAM_BOT_USERNAME,
  VITE_TELEGRAM_APP_SHORT_NAME: import.meta.env.VITE_TELEGRAM_APP_SHORT_NAME,
  VITE_TELEGRAM_CHANNEL_USERNAME: import.meta.env
    .VITE_TELEGRAM_CHANNEL_USERNAME,
  VITE_APP_URL: import.meta.env.VITE_APP_URL,
});
export const miniAppUrl = createMiniAppLink(telegramConfig);
export const telegramChannelUrl = telegramConfig.channelUsername
  ? `https://t.me/${telegramConfig.channelUsername}`
  : null;
