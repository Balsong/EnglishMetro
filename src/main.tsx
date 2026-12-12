import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import { initializeTelegram } from './integrations/telegram/adapter';
import { lessonById } from './app/content';
import './styles.css';
try {
  const theme = localStorage.getItem('metro-theme');
  document.documentElement.dataset.theme = ['light', 'dark', 'system'].includes(
    theme ?? '',
  )
    ? theme!
    : 'system';
} catch {
  document.documentElement.dataset.theme = 'system';
}
async function start() {
  try {
    const lesson = await initializeTelegram();
    if (lesson && lessonById(lesson)) location.hash = `/lesson/${lesson}`;
    else if (!location.hash.startsWith('#/')) location.hash = '/';
  } catch {
    if (!location.hash.startsWith('#/')) location.hash = '/';
  }
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
void start();
