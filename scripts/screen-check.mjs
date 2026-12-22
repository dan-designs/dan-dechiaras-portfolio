// Reads the built site the way a crawler or an AI screener does: the HTML with
// its tags stripped. Fails on the things that make that text look careless.
//
//   npm run build && npm run screen-check
//
// Writes reports/screen-check.md, which includes the home page's extracted text.

import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NodeType, parse } from 'node-html-parser';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
if (!existsSync(join(dist, 'index.html'))) {
  console.error('No build to check. Run `npm run build` first.');
  process.exit(1);
}

const TITLE = 'Staff Product Designer';
// Any of these in an identity position is a second title. The lookbehind lets the real one through
const OTHER_TITLES = /(?<!Staff )\bProduct Designer\b|\bDesign Engineer\b|\bProduct Builder\b|\bFounding (?:Product )?Designer\b|\b(?:founding and )?staff-level product designer\b|\bUX\/UI Designer\b/gi;
const GENERIC_LINK = /^(read more|click here|learn more|view project|view more|read post|see more|more|here)$/i;
const DESCRIPTION_MAX = 155;

const SKIP = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE']);
const BLOCK = new Set('ADDRESS ARTICLE ASIDE BLOCKQUOTE BR BUTTON DD DIV DL DT FIGCAPTION FIGURE FOOTER FORM H1 H2 H3 H4 H5 H6 HEADER HR LI MAIN NAV OL P PRE SECTION TABLE TBODY TD TH THEAD TR UL'.split(' '));

const clean = (text) => text.replace(/\s+/g, ' ').trim();

/** Every piece of text in reading order, with whether a block boundary comes before it */
function pieces(node) {
  const out = [];
  let block = false;
  const visit = (n) => {
    if (n.nodeType === NodeType.TEXT_NODE) {
      if (n.text) { out.push({ text: n.text, block }); block = false; }
      return;
    }
    if (n.nodeType !== NodeType.ELEMENT_NODE || SKIP.has(n.tagName)) return;
    if (n.tagName === 'IMG') {
      const alt = n.getAttribute('alt');
      if (alt) { out.push({ text: ` ${alt} `, block: true }); block = true; }
      return;
    }
    const isBlock = BLOCK.has(n.tagName);
    if (isBlock) block = true;
    n.childNodes.forEach(visit);
    if (isBlock) block = true;
  };
  visit(node);
  return out;
}

const readable = (node) => pieces(node).map((p) => (p.block ? '\n' : '') + p.text).join('')
  .split('\n').map(clean).filter(Boolean).join('\n');

/** Words that touch where one element ends and the next begins */
function joins(node) {
  const found = { failed: [], blockOnly: 0 };
  const list = pieces(node);
  for (let i = 1; i < list.length; i++) {
    const before = list[i - 1].text.match(/[\p{L}\p{N}]+$/u)?.[0];
    const after = list[i].text.match(/^[\p{L}\p{N}]+/u)?.[0];
    if (!before || !after) continue;
    const repeated = before.toLowerCase() === after.toLowerCase();
    const camel = /[\p{Ll}\p{N}]$/u.test(before) && /^\p{Lu}/u.test(after);
    if (repeated || (camel && !list[i].block)) found.failed.push(before + after);
    else if (list[i].block) found.blockOnly++;
  }
  return found;
}

function accessibleName(link) {
  return clean(link.getAttribute('aria-label') || pieces(link).map((p) => p.text).join(' '));
}

function structuredData(doc) {
  return doc.querySelectorAll('script[type="application/ld+json"]').flatMap((s) => {
    try {
      const data = JSON.parse(s.text);
      return Array.isArray(data) ? data : data['@graph'] ?? [data];
    } catch { return [{ invalid: true }]; }
  });
}

function check(file) {
  // Comments are dropped by the parser, so React's text markers don't count as separators
  const doc = parse(readFileSync(file, 'utf-8'));
  const body = doc.querySelector('body');
  const fails = [];
  const notes = [];
  const fail = (rule, detail) => fails.push({ rule, detail });
  const meta = (key) => doc.querySelector(`meta[name="${key}"], meta[property="${key}"]`)?.getAttribute('content');

  const ld = structuredData(doc);
  const logo = doc.querySelector('header a[href="/"]');
  const identity = {
    'page title': doc.querySelector('title')?.text,
    description: meta('description'),
    'og:title': meta('og:title'),
    'og:description': meta('og:description'),
    'twitter:title': meta('twitter:title'),
    'twitter:description': meta('twitter:description'),
    'logo text': logo && readable(logo),
    'logo name': logo?.getAttribute('aria-label'),
    ...(file === join(dist, 'index.html') && { hero: readable(doc.querySelector('main section')) }),
  };
  for (const [where, text] of Object.entries(identity)) {
    const other = [...new Set((text ?? '').match(OTHER_TITLES) ?? [])];
    if (other.length) fail('Second job title', `${where}: ${other.join(', ')}`);
  }
  for (const item of ld) {
    if (item.invalid) fail('Structured data', 'invalid JSON');
    if (item['@type'] === 'Person' && item.jobTitle && item.jobTitle !== TITLE) fail('Second job title', `JSON-LD: ${item.jobTitle}`);
  }

  const joined = joins(body);
  for (const word of new Set(joined.failed)) fail('Run-together words', word);

  for (const link of body.querySelectorAll('a')) {
    const name = accessibleName(link);
    if (!name) fail('Link text', `no name: ${link.getAttribute('href')}`);
    else if (GENERIC_LINK.test(name)) fail('Link text', `"${name}" to ${link.getAttribute('href')}`);
  }

  const text = readable(body);
  for (const line of text.split('\n').filter((l) => l.includes('\u2014'))) fail('Em dash', line.slice(0, 120));

  const description = meta('description');
  if (!description) fail('Missing', 'meta description');
  else if (description.length > DESCRIPTION_MAX) notes.push(`description is ${description.length} characters (aim for ${DESCRIPTION_MAX})`);
  if (!doc.querySelector('h1')) fail('Missing', 'h1');
  if (!ld.length) fail('Missing', 'JSON-LD');

  const levels = body.querySelectorAll('h1, h2, h3, h4, h5, h6').map((h) => ({ level: Number(h.tagName[1]), text: clean(h.text) }));
  if (levels.filter((h) => h.level === 1).length > 1) notes.push('more than one h1');
  levels.forEach((h, i) => { if (i && h.level > levels[i - 1].level + 1) notes.push(`heading jumps h${levels[i - 1].level} to h${h.level}: "${h.text.slice(0, 50)}"`); });
  for (const img of body.querySelectorAll('img')) if (img.getAttribute('alt') === undefined) notes.push(`image without alt: ${img.getAttribute('src')}`);

  return { page: relative(dist, file), fails, notes, text, description, blockOnly: joined.blockOnly };
}

const files = readdirSync(dist, { recursive: true }).filter((f) => f.endsWith('.html')).sort().map((f) => join(dist, f));
const results = files.map(check);

const seen = new Map();
for (const r of results) {
  if (!r.description) continue;
  if (seen.has(r.description)) r.notes.push(`same description as ${seen.get(r.description)}`);
  else seen.set(r.description, r.page);
}

const total = results.reduce((n, r) => n + r.fails.length, 0);
const byRule = {};
for (const r of results) for (const f of r.fails) (byRule[f.rule] ??= { count: 0, pages: new Set() }, byRule[f.rule].count++, byRule[f.rule].pages.add(r.page));
const home = results.find((r) => r.page === 'index.html');

const report = [
  '# Screen check',
  '',
  `${total === 0 ? 'Pass' : 'Fail'}: ${total} problem${total === 1 ? '' : 's'} on ${results.filter((r) => r.fails.length).length} of ${results.length} pages.`,
  '',
  ...(total ? ['| Problem | Count | Pages |', '|---|---|---|', ...Object.entries(byRule).map(([rule, r]) => `| ${rule} | ${r.count} | ${r.pages.size} |`), ''] : []),
  '## By page',
  '',
  ...results.flatMap((r) => [
    `### ${r.page}`,
    '',
    ...(r.fails.length ? r.fails.map((f) => `- **${f.rule}:** ${f.detail}`) : ['- No problems']),
    ...r.notes.map((n) => `- Note: ${n}`),
    '',
  ]),
  '## What a screener reads on the home page',
  '',
  'Each block-level element starts a new line. A tool that strips tags without adding spaces would also join these lines together.',
  '',
  '```text',
  home.text,
  '```',
  '',
].join('\n');
mkdirSync(join(root, 'reports'), { recursive: true });
writeFileSync(join(root, 'reports', 'screen-check.md'), report);

for (const [rule, r] of Object.entries(byRule)) console.log(`${String(r.count).padStart(4)}  ${rule} (${r.pages.size} pages)`);
console.log(`${total === 0 ? 'Passed' : 'Failed'}: ${total} problems on ${results.length} pages. See reports/screen-check.md`);
process.exit(total ? 1 : 0);
