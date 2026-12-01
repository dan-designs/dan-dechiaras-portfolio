// Machine-readable site guides for AI agents, generated at build time from the
// same data the site renders, so they never drift from the pages:
//   /llms.txt               https://llmstxt.org
//   /.well-known/ard.json   https://agenticresourcediscovery.org/spec/
// All descriptions are existing site copy (meta descriptions, the homepage hero,
// case study summaries, post frontmatter); nothing here is written separately.

import { CASE_STUDIES } from './content/case-studies';
import { BLOG_POSTS } from './content/blog';
import { blogPostPath, caseStudyPath } from './router';
import { getPageMeta, SITE_URL } from './seo';

const absolute = (path: string) => `${SITE_URL}${path}`;
const link = (title: string, path: string, notes: string) => `- [${title}](${absolute(path)}): ${notes}`;

/** The homepage hero's positioning line */
const HERO_LINE = 'I make complicated systems legible enough to act on.';

export function renderLlmsTxt(): string {
  const page = (path: string) => getPageMeta(path).description;
  return [
    '# Dan Dechiara',
    '',
    `> ${page('/')}`,
    '',
    `${HERO_LINE} This site is Dan Dechiara's portfolio: case studies, writing, and contact details.`,
    '',
    '## Pages',
    '',
    link('Home', '/', page('/')),
    link('About', '/about', page('/about')),
    link('Work', '/work', page('/work')),
    link('Blog', '/blog', page('/blog')),
    link('Connect', '/connect', page('/connect')),
    '',
    '## Case studies',
    '',
    ...CASE_STUDIES.flatMap(c => [
      link(c.title, caseStudyPath(c.slug), c.problem),
      // A program's phases live on its page as anchored sections
      ...(c.phases ?? []).map(phase => link(`${c.title}: ${phase.title}`, `${caseStudyPath(c.slug)}#${phase.slug}`, phase.connector)),
    ]),
    '',
    '## Blog posts',
    '',
    ...BLOG_POSTS.map(p => link(p.title, blogPostPath(p.slug), `${p.description} (${p.date})`)),
    '',
  ].join('\n');
}

/**
 * ARD manifest. The site has no APIs, MCP servers, or agents, so its one entry
 * is the llms.txt guide: the resource an agent should read to understand the site.
 * text/plain matches how llms.txt is served; text/markdown is reserved by ARD for agent skills.
 */
export function renderArdManifest(): string {
  const manifest = {
    entries: [
      {
        identifier: 'urn:air:dandesigns.io:site:llms-txt',
        displayName: 'Dan Dechiara portfolio guide (llms.txt)',
        type: 'text/plain',
        url: absolute('/llms.txt'),
        description: getPageMeta('/').description,
        representativeQueries: [
          'Who is Dan Dechiara?',
          'What case studies has Dan Dechiara published?',
          'How can I contact Dan Dechiara?',
        ],
        tags: ['portfolio', 'product design', 'case studies'],
      },
    ],
  };
  return `${JSON.stringify(manifest, null, 2)}\n`;
}
