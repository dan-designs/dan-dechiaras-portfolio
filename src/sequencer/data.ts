// What the Sequencer adds on top of the case studies: which track each
// project plays on, which years it lights, and the guide's lines. Titles,
// timeframes, metrics, and section bodies come from src/content/case-studies,
// so the two views never disagree. Every number keeps its qualifier (CLAUDE.md).
import { CASE_STUDIES } from '../content/case-studies';
import type { CaseStudy } from '../content/types';
import { EXPERIENCE, type ExperienceEntry } from '../content/resume';

export const FIRST_YEAR = 2010;
export const LAST_YEAR = 2026;
export const YEARS = Array.from({ length: LAST_YEAR - FIRST_YEAR + 1 }, (_, i) => FIRST_YEAR + i);

export type TrackId = 'legible' | 'infra' | 'trust' | 'ai';

/** Tracks: what the work was about */
export const TRACKS: { id: TrackId; name: string; short: string }[] = [
  { id: 'legible', name: 'Legible systems', short: 'Legible' },
  { id: 'infra', name: 'Infrastructure', short: 'Infra' },
  { id: 'trust', name: 'Trust', short: 'Trust' },
  { id: 'ai', name: 'AI · Agents', short: 'AI' },
];

interface Cue {
  /** Index into the case study's content sections */
  section: number;
  text: string;
}

interface SeqMeta {
  track: TrackId;
  /** First and last year the project lights on the grid */
  from: number;
  to: number;
  /** One line for the readout and channel strip */
  line: string;
  /** Headline metric, always with its qualifier in the label */
  metric: string;
  metricLabel: string;
  /** The guide's two cue notes on the case study page */
  cues: [Cue, Cue];
}

const META: Record<string, SeqMeta> = {
  'calibrated-trust': {
    track: 'trust', from: 2014, to: 2017,
    line: 'Interfaces that move an operator\u2019s trust in automated cyber-defense recommendations toward what the system deserves.',
    metric: '3', metricLabel: 'visualizations, presented at IEEE VizSec 2015',
    cues: [
      { section: 2, text: 'Three decisions carry the whole case: each display moves trust toward what the system actually deserves.' },
      { section: 4, text: 'The through-line: the same question comes back in his pricing work a decade later.' },
    ],
  },
  'reading-your-own-nervous-system': {
    track: 'legible', from: 2014, to: 2017,
    line: 'SRTS, an iPad biofeedback trainer for US Army, Navy and Air Force personnel.',
    metric: '11 yrs', metricLabel: 'still sold today, through the App Store',
    cues: [
      { section: 1, text: 'The constraint that defined the design: watching your own nervous system changes it.' },
      { section: 3, text: 'He set the expectation up front instead of hiding the problem: 1 to 3 weeks to a reliable baseline.' },
    ],
  },
  'global-scale-engine': {
    track: 'infra', from: 2023, to: 2025,
    line: 'The design system and front-end refactor he argued for before there was an AI case for either.',
    metric: '56%', metricLabel: 'handoff time cut, roughly',
    cues: [
      { section: 2, text: 'The decision: fix the foundation before anyone could point to an AI reason to.' },
      { section: 4, text: 'Handoff time fell by roughly 56%, and the machine-readable source of truth is what the agents build from later.' },
    ],
  },
  'integration-marketplace': {
    track: 'infra', from: 2023, to: 2024,
    line: 'Parks were leaving for competitors with more integrations, so he opened the platform up.',
    metric: '77%', metricLabel: 'churn reduced, 15+ integrations unlocked',
    cues: [
      { section: 1, text: '97% of parks that left named a specific missing integration as the main reason. That set the target.' },
      { section: 4, text: 'Churn reduced by 77%, with 15+ integrations unlocked.' },
    ],
  },
  'ai-revenue-management': {
    track: 'legible', from: 2024, to: 2026,
    line: 'Pricing campground owners could trust enough to switch on.',
    metric: '86%', metricLabel: 'upsell adoption, pre-launch',
    cues: [
      { section: 1, text: 'The opportunity: pricing tools were never built for campgrounds, so owners didn\u2019t trust them.' },
      { section: 4, text: 'Read the results with their qualifiers: 86% upsell adoption was measured pre-launch.' },
    ],
  },
  'expedition-guide-ai': {
    track: 'ai', from: 2025, to: 2026,
    line: 'Seven specialized Claude Code roles, connected through MCP to the team\u2019s tools.',
    metric: '5 of 8', metricLabel: 'product team members running it',
    cues: [
      { section: 2, text: 'Two tiers, because adoption is a design problem before it is a capability problem.' },
      { section: 4, text: 'Governance came before capability. It has been running in production for 12 months.' },
    ],
  },
  'design-system-audit': {
    track: 'infra', from: 2026, to: 2026,
    line: 'Three-year-old guidance, re-tested with a controlled 90-session benchmark.',
    metric: '54.3 \u2192 95.1%', metricLabel: 'first-pass adherence, controlled 90-session benchmark',
    cues: [
      { section: 2, text: 'This is the crux of the story: the number comes from a controlled benchmark, not a guess.' },
      { section: 3, text: 'This is what he changed because of it.' },
    ],
  },
  infolines: {
    track: 'ai', from: 2026, to: 2026,
    line: 'Blank Figma canvas to the App Store in four weeks, solo.',
    metric: '95%', metricLabel: 'first-pass logic accuracy',
    cues: [
      { section: 2, text: 'AI-assisted building treated as a systems discipline: 95% first-pass logic accuracy.' },
      { section: 3, text: 'Four weeks from a blank canvas to the App Store, with 100% Figma-to-deployed parity.' },
    ],
  },
  'ask-ai': {
    track: 'trust', from: 2026, to: 2026,
    line: 'One Claude agent, held to 91 eval cases, that cites every claim.',
    metric: '98.9%', metricLabel: 'eval pass rate, latest run of 91 cases',
    cues: [
      { section: 3, text: 'Grounded, or nothing: every claim cites a real section of this site.' },
      { section: 4, text: 'The tests are the training: 91 eval cases, 98.9% on the latest run.' },
    ],
  },
  'bulk-utility-metering': {
    track: 'legible', from: 2026, to: 2026,
    line: 'Wizards replaced with a pro workflow for hundreds of readings a day.',
    metric: '65%', metricLabel: 'time-on-task cut; data-entry errors cut 80%',
    cues: [
      { section: 1, text: 'Wizards were great for beginners. Pros entering hundreds of readings a day needed a sheet.' },
      { section: 6, text: 'Revived and shipped in 12 days, including QA, against a 12-month development estimate.' },
    ],
  },
};

export interface SeqProject extends SeqMeta {
  study: CaseStudy;
  slug: string;
  /** 1-based position in the pattern bank, the order the work built on itself */
  number: number;
  /** "SHIPPED · 2023–25" or "LIVING · SINCE 2025" */
  status: string;
  /** "2014 – 2017" or "Since 2026", for the readout */
  years: string;
}

const yearSpan = (from: number, to: number, living: boolean) =>
  living ? `Since ${from}` : from === to ? String(from) : `${from} \u2013 ${to}`;

export const PROJECTS: SeqProject[] = CASE_STUDIES.map((study, i) => {
  const meta = META[study.slug];
  if (!meta) throw new Error(`No Sequencer track for case study "${study.slug}" (src/sequencer/data.ts)`);
  const living = study.statusShort === 'Living';
  const span = living ? `SINCE ${meta.from}` : meta.from === meta.to ? study.timeframe.toUpperCase() : `${meta.from}\u2013${String(meta.to).slice(2)}`;
  return {
    ...meta,
    study,
    slug: study.slug,
    number: i + 1,
    status: `${study.statusShort.toUpperCase()} \u00b7 ${span}`,
    years: yearSpan(meta.from, meta.to, living),
  };
});

export const projectBySlug = (slug: string) => PROJECTS.find(p => p.slug === slug);

export interface SeqRole extends ExperienceEntry {
  id: string;
  /** Company, short enough for a clip; the full name is on the button, the readout and the list */
  name: string;
  projects: string[];
  /** Carries the AI marker because one of its projects does */
  ai: boolean;
  /** Years the role touches, for the playhead */
  from: number;
  to: number;
  /** Where the clip starts and how long it runs, as fractions of the whole grid */
  start: number;
  length: number;
  /** 0: the main line. 1: work that ran alongside it */
  lane: 0 | 1;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const GRID_MONTHS = YEARS.length * 12;
/** Months since the grid began, at mid-month, so a role that ends the month the next begins meets it exactly */
const monthAt = (text: string) => {
  const [month, year] = text.split(' ');
  return (Number(year) - FIRST_YEAR) * 12 + MONTHS.indexOf(month) + 0.5;
};
const SHORT_NAMES: Record<string, string> = {
  'Dan_Designs [Design Consultant]': 'Dan_Designs',
  'Perceptronics Solutions': 'Perceptronics',
  'Practimind Health': 'Practimind',
  'Sawhill & Artworks Gallery (JMU)': 'JMU galleries',
  'Teacup Tech Systems': 'Teacup',
};
/** Ran alongside a main-line role: the contract at Practimind, and Infolines */
const ALONGSIDE = ['Practimind Health', 'Infolines'];

/** Every role in resume.ts, placed on the grid by its real months */
export const ROLES: SeqRole[] = EXPERIENCE.map(job => {
  const [startText, endText] = job.period.split(' - ');
  const start = monthAt(startText);
  const end = endText === 'Present' ? GRID_MONTHS : monthAt(endText);
  const projects = job.projects ?? [];
  for (const slug of projects) if (!projectBySlug(slug)) throw new Error(`No case study "${slug}" for ${job.company} (src/content/resume.ts)`);
  return {
    ...job,
    id: `${job.company} ${job.period}`,
    name: SHORT_NAMES[job.company] ?? job.company,
    projects,
    ai: projects.some(slug => projectBySlug(slug)!.study.ai),
    from: FIRST_YEAR + Math.floor(start / 12),
    to: FIRST_YEAR + Math.floor((end - 0.01) / 12),
    start: start / GRID_MONTHS,
    length: (end - start) / GRID_MONTHS,
    lane: ALONGSIDE.includes(job.company) ? 1 : 0,
  };
});

export const padNumber = (n: number) => String(n).padStart(2, '0');

/**
 * Notes on one track, with overlapping projects given their own lane, so every
 * project is one button even when two share a year.
 */
export function trackLanes(track: TrackId) {
  const notes = PROJECTS.filter(p => p.track === track).sort((a, b) => a.from - b.from || a.number - b.number);
  const laneEnds: number[] = [];
  const placed = notes.map(project => {
    let lane = laneEnds.findIndex(end => end < project.from);
    if (lane === -1) { lane = laneEnds.length; laneEnds.push(project.to); }
    else laneEnds[lane] = project.to;
    return { project, lane };
  });
  return { notes: placed, lanes: Math.max(1, laneEnds.length) };
}

export interface Pattern {
  key: 'A' | 'B' | 'C';
  label: string;
  /** What the visitor might be hiring for, for the Ask AI hand-off */
  topic: string;
  steps: { slug: string; say: string }[];
}

/** The guide's patterns: each lights a path across the grid, one step at a time */
export const PATTERNS: Pattern[] = [
  {
    key: 'A', label: 'Hiring for design systems', topic: 'design systems',
    steps: [
      { slug: 'design-system-audit', say: 'Start with the audit. A controlled 90-session benchmark took first-pass adherence from 54.3% to 95.1%, before anything was rewritten.' },
      { slug: 'global-scale-engine', say: 'Then the foundation it audited. He argued for the design system and front-end refactor early; handoff time fell by roughly 56%.' },
      { slug: 'bulk-utility-metering', say: 'And what a system makes possible: a sheet-first workflow for pros. Time-on-task cut 65%, data-entry errors cut 80%.' },
    ],
  },
  {
    key: 'B', label: 'AI work that shipped', topic: 'AI work that shipped',
    steps: [
      { slug: 'expedition-guide-ai', say: 'Seven specialized Claude Code roles, wired through MCP into the tools the team already uses. 5 of 8 product team members run it.' },
      { slug: 'ai-revenue-management', say: 'AI pricing that campground owners trusted enough to switch on: 86% upsell adoption, pre-launch.' },
      { slug: 'infolines', say: 'Solo, blank Figma canvas to the App Store in four weeks, with 95% first-pass logic accuracy.' },
      { slug: 'ask-ai', say: 'The agent behind the box below: one Claude agent held to 91 eval cases, 98.9% on the latest run. Ask it anything.' },
    ],
  },
  {
    key: 'C', label: 'How trust is built', topic: 'how Dan designs for trust',
    steps: [
      { slug: 'calibrated-trust', say: 'Where the question started: moving an operator\u2019s trust in automated cyber defense toward what the system deserves.' },
      { slug: 'reading-your-own-nervous-system', say: 'A biofeedback trainer for service members, designed around the fact that watching your own nervous system changes it. Still sold today.' },
      { slug: 'ai-revenue-management', say: 'The same question a decade later: will an owner trust dynamic pricing enough to switch it on? 86% upsell adoption, pre-launch.' },
      { slug: 'ask-ai', say: 'And an assistant that earns trust the slow way: it cites every claim, and it is held to 91 eval cases.' },
    ],
  },
];

export type Lane = 'Context' | 'Build' | 'Decision' | 'Result';
export const LANES: Lane[] = ['Context', 'Build', 'Decision', 'Result'];

/** Which lane of the arrangement a case study section plays on, read from its title */
export function laneFor(title: string, index: number, total: number): Lane {
  const t = title.toLowerCase();
  if (/result|impact|outcome|retrospective|through-line|still|closing|what it does not|what the tokens|further reading/.test(t)) return 'Result';
  if (/decision|correcting|validation|governance|telling the truth|adoption|tiers|grounded|tests are/.test(t)) return 'Decision';
  if (/context|problem|origin|opportunity|constraint|found|five copies|answers back/.test(t)) return 'Context';
  if (index === 0) return 'Context';
  if (index === total - 1) return 'Result';
  return 'Build';
}

/** "3. Sizing it with a controlled benchmark" -> "Sizing it with a controlled benchmark" */
export const sectionName = (title: string) => title.replace(/^\d+\.\s*/, '');

/** A meter's fill, 0 to 1, from a metric value: the last percentage in it, or a full "signal present" level */
export function meterLevel(value: string): { level: number; percent: boolean } {
  const matches = [...value.matchAll(/(\d+(?:\.\d+)?)\s*%/g)];
  if (!matches.length) return { level: 1, percent: false };
  const n = Number(matches[matches.length - 1][1]);
  return { level: Math.max(0, Math.min(1, n / 100)), percent: true };
}
