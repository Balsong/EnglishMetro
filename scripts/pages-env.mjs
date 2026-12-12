import { appendFileSync } from 'node:fs';
const repository = process.env.GITHUB_REPOSITORY;
if (!repository || !/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repository))
  throw new Error('GITHUB_REPOSITORY must be owner/repository');
const [owner, name] = repository.split('/');
const base =
  process.env.PAGES_BASE_PATH ||
  (name.toLowerCase() === `${owner.toLowerCase()}.github.io`
    ? '/'
    : `/${name}/`);
if (!/^\/(?:[A-Za-z0-9_.-]+\/)*$/.test(base) || base.split('/').includes('..'))
  throw new Error(
    'PAGES_BASE_PATH must be an absolute directory path ending in /',
  );
const appUrl =
  process.env.VITE_APP_URL || `https://${owner.toLowerCase()}.github.io${base}`;
if (new URL(appUrl).protocol !== 'https:' || /[\r\n]/.test(appUrl))
  throw new Error('VITE_APP_URL must be an HTTPS URL');
if (!process.env.GITHUB_ENV) throw new Error('GITHUB_ENV is not set');
appendFileSync(
  process.env.GITHUB_ENV,
  `VITE_BASE_PATH=${base}\nVITE_APP_URL=${appUrl}\n`,
);
console.log(`Pages base: ${base}`);
console.log(`Public application URL: ${appUrl}`);
