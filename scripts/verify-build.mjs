import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve, relative } from 'node:path';
const root = resolve(process.argv[2] || 'dist');
const base = process.env.VITE_BASE_PATH || '/';
assert.match(
  base,
  /^\/(?:[A-Za-z0-9_.-]+\/)*$/,
  'Base must begin and end in /',
);
const origin = 'https://pages.example';
const index = readFileSync(join(root, 'index.html'), 'utf8');
const manifest = JSON.parse(
  readFileSync(join(root, 'manifest.webmanifest'), 'utf8'),
);
assert.equal(
  manifest.start_url,
  base,
  'Manifest start_url uses a different base',
);
assert.equal(manifest.scope, base, 'Manifest scope uses a different base');
assert.ok(existsSync(join(root, 'sw.js')), 'Service worker was not generated');
const refs = [...index.matchAll(/(?:src|href)="([^"]+)"/g)].map(
  (match) => match[1],
);
for (const ref of [...refs, ...manifest.icons.map((icon) => icon.src)]) {
  const url = new URL(ref, `${origin}${base}`);
  if (url.origin !== origin) continue;
  assert.ok(url.pathname.startsWith(base), `Asset escaped Pages base: ${ref}`);
  assert.ok(
    existsSync(join(root, decodeURIComponent(url.pathname.slice(base.length)))),
    `Missing asset: ${ref}`,
  );
}
const sw = readFileSync(join(root, 'sw.js'), 'utf8');
assert.ok(
  sw.includes('fonts/golos-text-variable.ttf'),
  'Local font is missing from offline precache',
);
assert.ok(
  index.includes(`${base}assets/`),
  'Vite asset URLs do not include the deployment base',
);
const workbook = JSON.parse(
  readFileSync('content/workbook/catalog.json', 'utf8'),
);
assert.equal(workbook.pages.length, 98, 'Workbook is incomplete');
for (const page of workbook.pages)
  assert.ok(
    existsSync(join(root, page.image)),
    `Missing workbook image: ${page.number}`,
  );
assert.ok(
  !sw.includes('workbook/pages/page-'),
  'Workbook images must be downloaded separately from the app shell',
);
let count = 0;
function inspect(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    const name = relative(root, path);
    count++;
    assert.ok(!entry.isSymbolicLink(), `Symlink in public artifact: ${name}`);
    assert.ok(
      !/(^|\/)\.(?:env|git)(?:\.|\/|$)|(^|\/)(?:private|Students_Book\.pdf)(?:\/|$)|\.pdf$/i.test(
        name,
      ),
      `Private material in public artifact: ${name}`,
    );
    if (entry.isDirectory()) inspect(path);
    else if (/\.(?:html|js|json|css|webmanifest|txt)$/.test(name))
      assert.ok(
        !/\b\d{6,12}:[A-Za-z0-9_-]{30,}\b|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/.test(
          readFileSync(path, 'utf8'),
        ),
        `Possible secret in public artifact: ${name}`,
      );
  }
}
inspect(root);
console.log(
  `Production artifact verified: ${count} entries, base ${base}, valid manifest and offline font, no private materials.`,
);
