// Writes a static HTML file for every route after `vite build`, so crawlers,
// link previews, and direct loads get real content instead of an empty shell.
//
// Runs as part of `npm run build`:
//   1. vite build                       -> dist/ (client bundle + index.html template)
//   2. vite build --ssr ...             -> dist/server/entry-server.js
//   3. node scripts/prerender.mjs       -> dist/<route>.html, dist/404.html,
//                                          bot/generated/corpus.json (the assistant's knowledge)
//
// Output uses Vercel's cleanUrls convention: /about is served from about.html,
// /work/infolines from work/infolines.html.

import { readFileSync, readdirSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { writeBotCorpus } from './bot-corpus.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const serverDir = join(dist, 'server');

const template = readFileSync(join(dist, 'index.html'), 'utf-8');
const ROOT_DIV = '<div id="root"></div>';
if (!template.includes(ROOT_DIV)) throw new Error('dist/index.html has no empty #root to fill');

const { render, PRERENDER_ROUTES, UNLISTED_ROUTES, getPageMeta, renderHeadTags, SITE_URL, renderLlmsTxt, renderArdManifest, renderWorkStatus, placesFor, DEFAULT_VARIANT } = await import(pathToFileURL(join(serverDir, 'entry-server.js')).href);

// index.html carries a default <title> and description for the dev server; each page gets its own here
const TITLE_RE = /\s*<title>[\s\S]*?<\/title>/;
const DESCRIPTION_RE = /\s*<meta name="description"[^>]*>/;
if (!TITLE_RE.test(template) || !DESCRIPTION_RE.test(template)) throw new Error('dist/index.html is missing its default <title> or description');
const headTemplate = template.replace(TITLE_RE, '').replace(DESCRIPTION_RE, '');

const fileFor = (route) => (route === '/' ? 'index.html' : `${route.slice(1)}.html`);

const pages = [
  ...[...PRERENDER_ROUTES, ...UNLISTED_ROUTES].map((route) => ({ route, file: fileFor(route) })),
  // Any path no route matches renders the not-found page; Vercel serves this with a 404 status
  { route: '/404', file: '404.html' },
];

// Each page is prerendered in Classic, the canonical version. The Lab renders in
// the browser from the same routes. For a visitor who chose the Lab, this script
// starts fetching the default variant while the <head> is still being parsed;
// Classic visitors never download any of it.
const assets = readdirSync(join(dist, 'assets'));
const findAsset = (re) => {
  const file = assets.find((name) => re.test(name));
  if (!file) throw new Error(`dist/assets has no file matching ${re}`);
  return `/assets/${file}`;
};
const LAB_JS = findAsset(new RegExp(`^${DEFAULT_VARIANT.chunk}-.*\\.js$`));
const LAB_CSS = findAsset(new RegExp(`^${DEFAULT_VARIANT.chunk}-.*\\.css$`));
const LAB_HEAD_SCRIPT = `<script>(function(d){if(d.documentElement.dataset.mode!=='lab')return;[['modulepreload',${JSON.stringify(LAB_JS)}],['preload',${JSON.stringify(LAB_CSS)}]].forEach(function(p){var l=d.createElement('link');l.rel=p[0];if(p[0]==='preload')l.as='style';l.href=p[1];d.head.appendChild(l)})})(document)</script>`;

// Switching modes lands on the matching place (src/places.ts), so both modes
// must have every place on the route's map, and nothing off the map
const placesIn = (html) => [...html.matchAll(/data-place="([^"]+)"/g)].map((m) => m[1]);
function checkPlaces(route, mode, html) {
  const found = placesIn(html);
  const expected = placesFor(route);
  const missing = expected.filter((key) => !found.includes(key));
  const extra = found.filter((key) => !expected.includes(key));
  const twice = found.filter((key, i) => found.indexOf(key) !== i);
  if (missing.length || extra.length || twice.length) {
    throw new Error(`Places on ${route} (${mode}) don't match src/places.ts. Missing: ${missing.join(', ') || 'none'}. Not on the map: ${extra.join(', ') || 'none'}. Repeated: ${twice.join(', ') || 'none'}.`);
  }
}

const rendered = [];
for (const { route, file } of pages) {
  const classic = render(route);
  checkPlaces(route, 'classic', classic);
  checkPlaces(route, 'lab', render(route, 'lab'));
  const html = headTemplate
    .replace(/\n\s*<\/head>/, `\n${renderHeadTags(getPageMeta(route))}\n    ${LAB_HEAD_SCRIPT}\n  </head>`)
    .replace(ROOT_DIV, () => `<div id="root">${classic}</div>`);
  const out = join(dist, file);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html);
  rendered.push({ route, html });
  console.log(`prerendered ${route.padEnd(36)} -> dist/${file}`);
}

const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...PRERENDER_ROUTES.map((route) => {
    const { publishedTime } = getPageMeta(route);
    return `  <url><loc>${SITE_URL}${route}</loc>${publishedTime ? `<lastmod>${publishedTime}</lastmod>` : ''}</url>`;
  }),
  '</urlset>',
  '',
].join('\n');
writeFileSync(join(dist, 'sitemap.xml'), sitemap);

// Same pass, same HTML: the assistant learns exactly what visitors read
await writeBotCorpus(rendered, root, { 'work-status': renderWorkStatus() });
console.log(`wrote dist/sitemap.xml (${PRERENDER_ROUTES.length} URLs)`);

// Agent-facing guides (src/agentic.ts): real files, so nothing can answer these URLs with HTML
writeFileSync(join(dist, 'llms.txt'), renderLlmsTxt());
mkdirSync(join(dist, '.well-known'), { recursive: true });
const ard = renderArdManifest();
JSON.parse(ard); // fail the build rather than ship invalid JSON
writeFileSync(join(dist, '.well-known', 'ard.json'), ard);
console.log('wrote dist/llms.txt and dist/.well-known/ard.json');

rmSync(serverDir, { recursive: true, force: true });
