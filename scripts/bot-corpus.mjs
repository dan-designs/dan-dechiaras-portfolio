/**
 * Compiles the "Ask about Dan" assistant's knowledge from the same pass that
 * prerenders the site, so editing a page updates the assistant on the next
 * deploy. Writes bot/generated/corpus.json (gitignored, never served).
 *
 * One chunk per section of each page's <main>, split at h1/h2:
 *   { id, route, title, section, text }
 * plus one chunk per "## " section of each file in bot/hand-authored/.
 */
import { readFileSync, readdirSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, basename } from 'node:path';
import { parse } from 'node-html-parser';

/** Pages the assistant learns from. Index pages repeat card copy; the easter egg stays a secret. */
// /connect is left out on purpose: contact goes through faq.md, which publishes the email only
const EXCLUDED_ROUTES = new Set(['/work', '/blog', '/connect', '/rabbit-hole', '/aidan', '/404']);

/** Interface text that says nothing about Dan */
const NOISE_LINES = new Set(['Back to Work', '← All posts', 'Back to Blog', 'View Work', 'View Project', 'Read Post']);

/** Sections that only repeat other pages (the home page's project cards) */
const EXCLUDED_SECTIONS = new Set(['/#Latest Projects']);

/** Sidebar blocks that read as their own section rather than the end of the last one */
const SPLIT_SUBHEADINGS = new Set(['Key Metrics']);

/** Sections shorter than this (tags, back links, bylines) fold into the section after them */
const MIN_SECTION_CHARS = 200;

/** Hand-authored files that steer the model but are not citable facts */
const PROMPT_ONLY_FILES = new Set(['boundaries.md']);

/** Sections that are mostly links (cards, sibling navigation) teach nothing new */
const MAX_LINK_SHARE = 0.6;

/** Rough size estimate (about 4 characters per token for English prose) */
export const estimateTokens = (text) => Math.ceil(text.length / 4);

const CONTAINERS = 'div,section,article,header,aside,ul,ol,table,thead,tbody,tr,figure,dl,main,nav,details';
const BLOCKS = 'p,li,td,th,h1,h2,h3,h4,h5,h6,figcaption,dd,dt,blockquote,pre,summary';

const slug = (text) =>
  text.toLowerCase().replace(/&amp;/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section';

const clean = (text) => text.replace(/ /g, ' ').replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n').trim();

/** Walks <main> in document order and returns [{ heading, lines, linkChars, chars }] */
function sectionsOf(main) {
  const sections = [{ heading: null, lines: [], linkChars: 0, chars: 0 }];
  const current = () => sections[sections.length - 1];

  const visit = (node) => {
    if (node.nodeType === 3) {
      const text = clean(node.text);
      if (text) { current().lines.push(text); current().chars += text.length; }
      return;
    }
    if (node.nodeType !== 1) return;
    const tag = node.tagName.toLowerCase();
    if (tag === 'h1' || tag === 'h2' || (/^h[3-6]$/.test(tag) && SPLIT_SUBHEADINGS.has(clean(node.structuredText)))) {
      sections.push({ heading: clean(node.structuredText), lines: [], linkChars: 0, chars: 0 });
      return;
    }
    const isLeaf = node.matches?.(BLOCKS) || !node.querySelector(`${CONTAINERS},${BLOCKS}`);
    if (isLeaf) {
      let text = clean(node.structuredText);
      if (!text || NOISE_LINES.has(text)) return;
      if (/^h[3-6]$/.test(tag)) text = `### ${text}`;
      else if (tag === 'li') text = `- ${text}`;
      const linkChars = node.querySelectorAll('a').reduce((n, a) => n + clean(a.structuredText).length, 0)
        + (tag === 'a' ? text.length : 0);
      current().lines.push(text);
      current().chars += text.length;
      current().linkChars += linkChars;
      return;
    }
    node.childNodes.forEach(visit);
  };

  main.childNodes.forEach(visit);
  return sections;
}

function pageChunks(route, html) {
  const root = parse(html);
  const main = root.querySelector('main');
  if (!main) return [];
  main.querySelectorAll('script,style,svg,button,video,form,nav,[aria-hidden="true"]').forEach((n) => n.remove());
  // Keep adjacent inline elements ("Campspot" + "Mar 2026") from running together
  main.querySelectorAll('span,time,a').forEach((n) => n.insertAdjacentHTML('afterend', ' '));
  const title = clean(root.querySelector('title')?.text || route).replace(/ \| Dan Dechiara(?:, .*)?$/, '');
  const used = new Set();
  const sections = sectionsOf(main).filter(({ heading, chars, linkChars }) =>
    chars > 0 && linkChars / chars <= MAX_LINK_SHARE && !EXCLUDED_SECTIONS.has(`${route}#${heading}`));
  // Fold short sections forward: a case study's tags and title join its first real section
  const merged = [];
  let carry = [];
  sections.forEach((s, i) => {
    const lines = [...carry, ...(carry.length && s.heading ? [s.heading] : []), ...s.lines];
    if (lines.join('\n').length < MIN_SECTION_CHARS && i < sections.length - 1) {
      carry = [...carry, ...(s.heading ? [s.heading] : []), ...s.lines];
      return;
    }
    merged.push({ heading: s.heading, lines, carried: carry.length > 0 });
    carry = [];
  });
  return merged.flatMap(({ heading, lines, carried }) => {
    const text = lines.join('\n');
    if (!text) return [];
    const section = heading || title;
    let id = `${route === '/' ? '/home' : route}#${heading ? slug(heading) : 'intro'}`;
    while (used.has(id)) id += '-2';
    used.add(id);
    return [{ id, route, title, section, text: heading && !carried ? `${heading}\n${text}` : text }];
  });
}

/** Splits a hand-authored markdown file at "## " headings; drops TODO(Dan) lines and HTML comments */
function handAuthoredChunks(file, markdown) {
  const name = basename(file, '.md');
  const body = markdown.replace(/<!--[\s\S]*?-->/g, '');
  const title = (body.match(/^# (.+)$/m)?.[1] || name).trim();
  const todos = (body.match(/TODO\(Dan\)/g) || []).length;
  const parts = body.split(/^## /m);
  const chunks = parts.flatMap((part, i) => {
    const [first, ...rest] = part.split('\n');
    const section = i === 0 ? title : first.trim();
    const lines = (i === 0 ? part.replace(/^# .+$/m, '') : rest.join('\n'))
      .split('\n').filter((line) => !line.includes('TODO(Dan)'));
    const text = clean(lines.join('\n'));
    if (!text) return [];
    return [{ id: `dan/${name}#${i === 0 ? 'intro' : slug(section)}`, route: null, title, section, text: i === 0 ? text : `${section}\n${text}` }];
  });
  return { chunks, todos };
}

/**
 * @param pages [{ route, html }] from the prerender pass
 * @param repoRoot absolute path of the repository
 * @param generated { name: markdown } built from site data at prerender time, chunked like hand-authored files
 */
export async function writeBotCorpus(pages, repoRoot, generated = {}) {
  const chunks = pages.filter(({ route }) => !EXCLUDED_ROUTES.has(route)).flatMap(({ route, html }) => pageChunks(route, html));

  const dir = join(repoRoot, 'bot', 'hand-authored');
  let todos = 0;
  const promptOnly = {};
  if (existsSync(dir)) {
    for (const file of readdirSync(dir).filter((f) => f.endsWith('.md')).sort()) {
      const markdown = readFileSync(join(dir, file), 'utf8');
      if (PROMPT_ONLY_FILES.has(file)) { promptOnly[basename(file, '.md')] = clean(markdown.replace(/<!--[\s\S]*?-->/g, '')); continue; }
      const result = handAuthoredChunks(file, markdown);
      chunks.push(...result.chunks);
      todos += result.todos;
    }
  }

  for (const [name, markdown] of Object.entries(generated)) chunks.push(...handAuthoredChunks(`${name}.md`, markdown).chunks);

  const tokens = chunks.reduce((n, c) => n + estimateTokens(c.text), 0);
  const out = join(repoRoot, 'bot', 'generated');
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, 'corpus.json'), JSON.stringify({ estimatedTokens: tokens, chunks, promptOnly }, null, 2));

  // Everything the /api/chat function needs, in one file it reads at runtime,
  // so the function imports nothing from the repo but this JSON.
  const { QUESTIONS } = await import(join(repoRoot, 'bot', 'questions.ts'));
  const { ASSISTANT_CONFIG } = await import(join(repoRoot, 'bot', 'config.ts'));
  const prompt = readFileSync(join(repoRoot, 'bot', 'system-prompt.md'), 'utf8').replace(/<!--[\s\S]*?-->/g, '').trim();
  // Added to the prompt only for requests from Aidan's page
  const { DISPLAY_NAME } = await import(join(repoRoot, 'src', 'aidan', 'name.ts'));
  const aidanPrompt = readFileSync(join(repoRoot, 'bot', 'aidan-prompt.md'), 'utf8').replace(/<!--[\s\S]*?-->/g, '').trim().replaceAll('{{NAME}}', DISPLAY_NAME);
  const systemPrompt = [prompt, ...Object.values(promptOnly)].join('\n\n');
  const catalog = QUESTIONS.map(({ id, label, audience, contextRoutes }) => ({ id, label, audience, contextRoutes }));
  writeFileSync(join(out, 'assistant.json'), JSON.stringify({ config: ASSISTANT_CONFIG, systemPrompt, aidanPrompt, catalog, chunks }));
  const pagesUsed = new Set(chunks.filter((c) => c.route).map((c) => c.route)).size;
  console.log(`wrote bot/generated/corpus.json (${chunks.length} chunks from ${pagesUsed} pages + hand-authored, ~${tokens} tokens, ${todos} TODO(Dan) lines left out)`);
  return { chunks, tokens, todos };
}
