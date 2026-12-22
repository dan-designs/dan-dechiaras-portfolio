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

const { render, PRERENDER_ROUTES, UNLISTED_ROUTES, getPageMeta, renderHeadTags, SITE_URL, renderLlmsTxt, renderArdManifest, renderWorkStatus } = await import(pathToFileURL(join(serverDir, 'entry-server.js')).href);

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

// Each page carries both views. The page view fills #root, so crawlers and
// visitors without JavaScript get it. The instrument view waits in a <template>
// (inert: not rendered, not read by assistive tech, not indexed); when the
// visitor chose it, the inline script right after swaps it into #root before
// first paint, and src/main.tsx hydrates it.
const SWAP_SCRIPT = `<script>(function(d){var t=d.getElementById('seq-view'),r=d.getElementById('root');if(t&&d.documentElement.dataset.view==='sequencer'){r.replaceChildren(t.content.cloneNode(true));r.dataset.view='sequencer';d.documentElement.seqReady&&d.documentElement.seqReady()}})(document)</script>`;

// The Sequencer's stylesheet ships in its own chunk. For a visitor who chose it,
// this script adds the link (and preloads its two display fonts) as the <head>
// is parsed. #root stays hidden until both the stylesheet and the swapped-in
// markup are ready (seqReady counts down from two), so the first frame is
// styled. Page view visitors never download any of it.
const assets = readdirSync(join(dist, 'assets'));
const findAsset = (re) => {
  const file = assets.find((name) => re.test(name));
  if (!file) throw new Error(`dist/assets has no file matching ${re}`);
  return `/assets/${file}`;
};
const SEQ_CSS = findAsset(/^SequencerApp-.*\.css$/);
const SEQ_FONTS = [findAsset(/^martian-mono-latin-wght-normal-.*\.woff2$/), findAsset(/^barlow-condensed-latin-700-normal-.*\.woff2$/)];
const SEQ_HEAD_SCRIPT = `<script>(function(d){var e=d.documentElement;if(e.dataset.view!=='sequencer')return;var n=2;e.seqReady=function(){if(!--n)e.classList.remove('seq-pending')};${JSON.stringify(SEQ_FONTS)}.forEach(function(h){var f=d.createElement('link');f.rel='preload';f.as='font';f.type='font/woff2';f.crossOrigin='';f.href=h;d.head.appendChild(f)});var l=d.createElement('link');l.rel='stylesheet';l.href=${JSON.stringify(SEQ_CSS)};l.onload=l.onerror=e.seqReady;d.head.appendChild(l)})(document)</script>`;

const rendered = [];
for (const { route, file } of pages) {
  const html = headTemplate
    .replace(/\n\s*<\/head>/, `\n${renderHeadTags(getPageMeta(route))}\n    ${SEQ_HEAD_SCRIPT}\n  </head>`)
    .replace(ROOT_DIV, `<div id="root">${render(route)}</div>\n    <template id="seq-view">${render(route, 'sequencer')}</template>\n    ${SWAP_SCRIPT}`);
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
