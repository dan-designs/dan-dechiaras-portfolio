// Writes a static HTML file for every route after `vite build`, so crawlers,
// link previews, and direct loads get real content instead of an empty shell.
//
// Runs as part of `npm run build`:
//   1. vite build                       -> dist/ (client bundle + index.html template)
//   2. vite build --ssr ...             -> dist/server/entry-server.js
//   3. node scripts/prerender.mjs       -> dist/<route>.html, dist/404.html
//
// Output uses Vercel's cleanUrls convention: /about is served from about.html,
// /work/infolines from work/infolines.html.

import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const serverDir = join(dist, 'server');

const template = readFileSync(join(dist, 'index.html'), 'utf-8');
const ROOT_DIV = '<div id="root"></div>';
if (!template.includes(ROOT_DIV)) throw new Error('dist/index.html has no empty #root to fill');

const { render, PRERENDER_ROUTES } = await import(pathToFileURL(join(serverDir, 'entry-server.js')).href);

const fileFor = (route) => (route === '/' ? 'index.html' : `${route.slice(1)}.html`);

const pages = [
  ...PRERENDER_ROUTES.map((route) => ({ route, file: fileFor(route) })),
  // Any path no route matches renders the not-found page; Vercel serves this with a 404 status
  { route: '/404', file: '404.html' },
];

for (const { route, file } of pages) {
  const html = template.replace(ROOT_DIV, `<div id="root">${render(route)}</div>`);
  const out = join(dist, file);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html);
  console.log(`prerendered ${route.padEnd(36)} -> dist/${file}`);
}

rmSync(serverDir, { recursive: true, force: true });
