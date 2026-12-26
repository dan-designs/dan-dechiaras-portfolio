// Machine-readable site guides for AI agents, generated at build time from the
// same data the site renders, so they never drift from the pages:
//   /llms.txt               https://llmstxt.org
//   /.well-known/ard.json   https://agenticresourcediscovery.org/spec/
// Descriptions are site copy (meta descriptions, the homepage hero, case study
// summaries, post frontmatter), plus AGENT_DETAIL, the one agent-facing description.

import { CASE_STUDIES } from './content/case-studies';
import { BLOG_POSTS } from './content/blog';
import { JOB_TITLE } from './content/home';
import { EXPERIENCE } from './content/resume';
import { blogPostPath, caseStudyPath } from './router';
import { getPageMeta, SITE_URL } from './seo';

const absolute = (path: string) => `${SITE_URL}${path}`;
const link = (title: string, path: string, notes: string) => `- [${title}](${absolute(path)}): ${notes}`;

/** For the ARD description: what is still running and maintained, not delivered once */
const LIVE_SYSTEMS = 'Several of these systems are live and continuously maintained rather than one-off deliveries: Expedition Guide AI, the Campspot design system, and AI-Driven Revenue Management, with V4 in development.';

/** Shipped hardware and software work, with its date and status read from the case study */
const SRTS = CASE_STUDIES.find(c => c.slug === 'reading-your-own-nervous-system');
const SRTS_SUMMARY = SRTS
  ? `Shipped work includes ${SRTS.title} (${SRTS.timeframe}, ${SRTS.status.toLowerCase()}): the Stress Resilience Training System, an iPad biofeedback trainer with an ear sensor, built for the US Army, Navy, and Air Force.`
  : '';

/** The homepage hero's positioning line */
const HERO_LINE = 'I make complicated systems legible enough to act on.';

/** Who Dan is, in the hero's and the structured data's terms: name, title, employer, focus */
const SUMMARY = `Dan Dechiara is a ${JOB_TITLE} at Campspot, focused on B2B SaaS, design systems, and agentic AI infrastructure. 13+ years across B2B SaaS platforms, consumer marketplaces, and defense research.`;

/** What he has built, for agents: follows SUMMARY in llms.txt and the ARD description */
const AGENT_DETAIL = 'He designs and ships agentic AI infrastructure: a multi-agent Claude Code pipeline connected through MCP to Figma, Jira, Confluence, and Dovetail, used by 5 of 8 product team members and running for 12 months, plus the controlled 90-session benchmark that took design system adherence from 54.3% to 95.1% and cut input token spend 59.6%. Design systems architecture and governance, 0-to-1 product design, dynamic pricing, decision support for the Air Force Research Laboratory, and WCAG 2.1 AA accessibility. Writes production React and TypeScript.';

export function renderLlmsTxt(): string {
  const page = (path: string) => getPageMeta(path).description;
  return [
    '# Dan Dechiara',
    '',
    `> ${SUMMARY}`,
    '',
    `${HERO_LINE} This site is Dan Dechiara's portfolio: case studies, writing, and contact details.`,
    '',
    AGENT_DETAIL,
    '',
    '## Pages',
    '',
    link('Home', '/', page('/')),
    link('About', '/about', page('/about')),
    link('Work', '/work', page('/work')),
    link('Blog', '/blog', page('/blog')),
    link('Connect', '/connect', page('/connect')),
    link('Resume', '/resume', page('/resume')),
    '',
    '## Case studies',
    '',
    ...CASE_STUDIES.flatMap(c => [link(c.title, caseStudyPath(c.slug), `${c.summary} (${c.timeframe} · ${c.status})`), `  - ${c.problem}`, ...(c.llmsDetail ?? []).map(d => `  - ${d}`)]),
    '',
    '## Roles',
    '',
    ...EXPERIENCE.map(job => `- ${job.role}, ${job.company} (${job.period})${job.summary ? `: ${job.summary}` : ''}`),
    '',
    '## Blog posts',
    '',
    ...BLOG_POSTS.map(p => link(p.title, blogPostPath(p.slug), `${p.description} (${p.date})`)),
    '',
  ].join('\n');
}

/**
 * For the Ask AI agent only: every case study's timeframe and status in one place,
 * built from the same fields as the labels on the site so it cannot drift.
 */
export function renderWorkStatus(): string {
  const line = (c: (typeof CASE_STUDIES)[number]) => `- ${c.title}: ${c.timeframe}. ${c.status}.`;
  const living = CASE_STUDIES.filter(c => c.statusShort === 'Living');
  const shipped = CASE_STUDIES.filter(c => c.statusShort === 'Shipped');
  return [
    '# Status of Dan\'s work',
    '',
    'Each case study on the site carries a timeframe and a status. Living means the system is still running and Dan still owns and maintains it. Shipped means it was delivered and the project is complete; a shipped product can still be in use.',
    '',
    '## Live and maintained systems',
    '',
    ...living.map(line),
    '',
    '## Shipped and complete',
    '',
    ...shipped.map(line),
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
        description: `${SUMMARY} ${AGENT_DETAIL} ${LIVE_SYSTEMS} ${SRTS_SUMMARY}`,
        representativeQueries: [
          'Staff product designer who writes production code',
          'Designers building multi-agent AI workflows',
          'Design system architecture and governance at scale',
          'Product designer with MCP and Claude Code experience',
          'Designer who benchmarks AI tooling',
          'Designing for trust in automated systems',
          'Who is Dan Dechiara?',
          'Designer who maintains systems after launch',
        ],
        tags: ['portfolio', 'product design', 'design systems', 'agentic AI', 'case studies'],
      },
    ],
  };
  return `${JSON.stringify(manifest, null, 2)}\n`;
}
