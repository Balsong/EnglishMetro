import { defineConfig, loadEnv } from 'vite';
import { parseTelegramPublicConfig } from './src/integrations/telegram/public-config.ts';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  parseTelegramPublicConfig(env);
  const base = process.env.VITE_BASE_PATH || env.VITE_BASE_PATH || '/';
  return {
    base,
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                name: 'react-vendor',
                test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/,
              },
              {
                name: 'storage',
                test: /node_modules[\\/](dexie|dexie-react-hooks)[\\/]/,
              },
              { name: 'validation', test: /node_modules[\\/]zod[\\/]/ },
            ],
          },
        },
      },
    },
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'prompt',
        includeAssets: ['icons/*.png', 'icons/*.svg'],
        manifest: {
          name: 'English Metro',
          short_name: 'Metro',
          description: 'Английский в твоём ритме',
          lang: 'ru',
          theme_color: '#274bc8',
          background_color: '#f4f6f9',
          display: 'standalone',
          start_url: base,
          scope: base,
          icons: [
            {
              src: 'icons/icon-192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: 'icons/icon-512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: 'icons/maskable-512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          globPatterns: [
            '**/*.{js,css,html,svg,png,json,webmanifest,ttf,woff2,txt}',
          ],
          navigateFallback: 'index.html',
          cleanupOutdatedCaches: true,
          globIgnores: ['packs/**', 'workbook/**'],
          runtimeCaching: [
            {
              urlPattern: /\/workbook\/pages\/page-\d{3}\.webp$/,
              handler: 'CacheFirst',
              options: {
                cacheName: 'metro-workbook-v1',
                cacheableResponse: { statuses: [200] },
              },
            },
            {
              urlPattern: /\/packs\/.*\.json$/,
              handler: 'CacheFirst',
              options: {
                cacheName: 'metro-packs-v1',
                cacheableResponse: { statuses: [200] },
              },
            },
          ],
        },
      }),
    ],
  };
});
