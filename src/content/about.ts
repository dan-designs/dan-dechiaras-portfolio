// The About page's copy. Classic and the Lab both read it from here.
// Roles and dates are in resume.ts.
import type { Metric } from './metrics';

export const TIGHT_KNIT_URL = 'https://www.tightknit.io/';
export const DAN_KNOTS_URL = 'https://www.danknots.tech/';

export const STORY = [
  'I started by taking things apart.',
  'Before I had a design title I was SSHing into iPod Touches and iPhones, loading custom interfaces onto them. The manufacturer had decided what the screen could do. I disagreed. Changing it meant learning the system underneath, which is still how I work.',
  'I studied Industrial and Product Design, which teaches you that how a thing is made and how it works are the same problem. By 2010 I was building websites for money.',
  'Then three years at Perceptronics designing decision-support interfaces for the Air Force Research Laboratory, including a system built with Raytheon for calibrating how far an operator should trust an automated recommendation. When a system should assert. When it should show uncertainty. What it states versus what it suggests. In 2016 that was a research problem. It is now most of the industry.',
  'Everything since has been a version of that question.',
  'At Campspot, revenue management was the clearest case: operators were not going to hand pricing over to software they did not understand, so I built a system that shows its reasoning and leaves the final call with them. Upsell adoption reached 86% before launch.',
  'Lately it has meant AI infrastructure. I built Expedition Guide, a multi-agent pipeline of seven Claude Code roles connected through MCP to the tools the team already uses, and shipped it in two tiers so using it did not require being able to have built it. Then I benchmarked it across 90 controlled sessions, because everyone is shipping AI features and almost nobody is measuring whether their own tooling works.',
  'I DJ as Dan Knots, book talent at Pandora, and climb big walls. My cats are Mei and Puppet.',
  'Still taking things apart. The things are just bigger now.',
];

export const TEACHING_STATS: Metric[] = [
  { value: '12', label: 'Cohorts of three', status: 'measured' },
  { value: '36', label: 'Designers mentored in DAAS', status: 'measured' },
  { value: '12', label: 'Shipped projects', status: 'measured' },
  { value: '36 of 36', label: 'Landed a first job in the field', status: 'measured' },
];

export const TEACHING_STORY = [
  'I co-founded DAAS with Adriel, Armin, and Shelby: a structured cross-functional mentorship program for designers coming out of bootcamps. Twelve cohorts of three, thirty-six people, twelve shipped projects. Every participant landed their first job in the field.',
  'Accessibility is the thing I teach earliest. Not because compliance is interesting, but because a designer who carries it from the start never has to retrofit it, and the habit shows up as better judgment on small decisions long before it shows up as a passed audit. All thirty-six went through it.',
  'At Campspot I have made the same argument to sales, marketing, and the leadership team, in terms of long-term business exposure rather than standards. International expansion turned that from a quality position into a requirement. Starting the fight early is the reason it was already handled.',
  'I have mentored thirty to forty designers over the years and hired two juniors who outgrew the role they were hired into.',
];

export const AI_WORKFLOW = {
  intro: 'I run a multi-agent pipeline of seven specialized Claude Code roles: product, research, design, frontend, code review, QA, and technical writing. They connect through MCP to Figma, Jira, Confluence, and Dovetail, so they work against the tools the team already uses rather than a parallel set of my own.',
  /** In handoff order */
  agents: ['Product', 'Research', 'Design', 'Frontend', 'Code review', 'QA', 'Technical writing'],
  /** Tools the Expedition Guide agents reach through MCP */
  connections: ['Figma', 'GitHub', 'Jira', 'Confluence', 'Dovetail', 'Pendo', 'Miro', 'Slack', 'Google Workspace', 'HubSpot'],
  tiers: [
    { label: 'Tier 1', name: 'Full IDE version', detail: 'Full agent orchestration with direct repository access.' },
    { label: 'Tier 2', name: 'Lighter skills version', detail: 'Packaged as skills, with a far lower bar to entry.' },
  ],
  tiersNote: 'I ship it in two tiers, a full IDE version and a lighter skills version, so using it does not require being able to have built it. 5 of 8 people on the product team run it.',
  prototyping: 'I use AI to build live, functional prototypes, because testing on a Figma prototype limits what you can learn. Once users have validated one in Maze, I bring it back into Figma through MCP or a code-to-Figma plugin to refine components, finalize the design, and prep the handoff. Developers get code snippets and keep full ownership of the production environment.',
  stack: ['Claude', 'Claude Code', 'MCP', 'Figma', 'GitHub', 'VS Code', 'Storybook', 'Vercel', 'CodeRabbit', 'Jira', 'Confluence', 'Rovo', 'Dovetail', 'Maze', 'Gemini', 'Google AI Studio', 'ChatGPT', 'Grammarly'],
  closing: 'Guidance drifts from the codebase, and drifted guidance costs you. I benchmark mine rather than assuming it works.',
};

export const PROFICIENCIES: { title: string; items: string[] }[] = [
  {
    title: 'Design & Strategy',
    items: ['0-to-1 Product Design', 'Accessibility (WCAG 2.2 AA)', 'Design Systems (Tokens & Governance)', 'Dovetail', 'FigJam / Miro', 'Figma (Advanced / Systems)', 'Growth & Revenue Modeling', 'Maze', 'User Research & Testing', 'UserTesting.com', 'UX Architecture & Flows'],
  },
  {
    title: 'Engineering & Dev',
    items: ['CSS3 / Tailwind CSS / Sass', 'Git / Version Control', 'HTML5 / Semantic Markup', 'JavaScript / TypeScript', 'React (Component Level)', 'Storybook Integration', 'Vite / Build Tooling'],
  },
  {
    title: 'Product & Analytics',
    items: ['A/B Testing Platforms', 'Agile / Scrum Methodologies', 'Cross-functional Leadership', 'Google Analytics', 'Jira / Linear / Asana', 'Looker', 'Loom', 'Mixpanel / Amplitude', 'Pendo'],
  },
];

/** Campspot's size, so the titles have a sense of scale */
export const CAMPSPOT_SCALE = [
  'A 117-person company',
  'Two staff product designers covering 6+ product surfaces alongside roughly 60 engineers',
  '3,500+ operator customers',
  '~9,400 monthly users on the operator platform and internal tooling, plus a consumer marketplace and per-park booking surfaces serving hundreds of thousands of travelers monthly',
];

export const OUTSIDE: { intro: string; built: { text: string; link?: { label: string; href: string } }[]; rig: string[] } = {
  intro: "I perform as Dan Knots, a DJ and live act built on hardware synths and drum machines. I also co-founded Tight Knit, a Richmond electronic music collective. It's where I practice owning something end to end: the brand, the build, and the night itself.",
  built: [
    { text: 'A brand system across our event series' },
    { link: { label: 'tightknit.io', href: TIGHT_KNIT_URL }, text: ', designed and shipped with Claude Code' },
    { text: 'DMX stage lighting, run from a laptop' },
  ],
  rig: ['Syntakt', 'Digitakt II', 'MicroFreak', 'TB-03'],
};
