/**
 * The curated question catalog for "Ask about Dan".
 *
 * Visitors pick from these first; free text is secondary. The API answers a
 * question by id, and follow-up suggestions come from this list whenever one
 * fits. Labels follow the site's copy rules: no em dashes, "Dechiara" with a
 * lowercase "c".
 */

export type Audience = 'overview' | 'recruiter' | 'hiring-manager' | 'builder' | 'project';

export interface CatalogQuestion {
  /** Stable: used in deep links (/ask?q=<id>), analytics, and evals */
  id: string;
  label: string;
  audience: Audience;
  topic: string;
  /** Case study routes where this question is offered in context */
  contextRoutes?: string[];
  /** Lower shows first within its group */
  priority: number;
  /** Hand-authored files the best answer depends on that still have TODO(Dan) gaps */
  needsContent?: string[];
  /** Drafted from the case study by Claude; Dan reviews the wording before launch */
  review?: boolean;
}

export const AUDIENCE_LABELS: Record<Exclude<Audience, 'overview' | 'project'>, string> = {
  recruiter: "I'm a recruiter",
  'hiring-manager': "I'm a hiring manager or design leader",
  builder: "I'm a designer or engineer",
};

const project = (slug: string, priority: number, id: string, label: string, topic: string): CatalogQuestion => ({
  id: `${slug}--${id}`,
  label,
  audience: 'project',
  topic,
  contextRoutes: [`/work/${slug}`],
  priority,
  review: true,
});

export const QUESTIONS: CatalogQuestion[] = [
  // Quick overview: always visible
  { id: 'thirty-second-version', label: 'Give me the 30-second version of Dan.', audience: 'overview', topic: 'summary', priority: 1 },
  { id: 'role-looking-for', label: 'What kind of role is Dan looking for?', audience: 'overview', topic: 'goals', priority: 2, needsContent: ['what-dan-is-looking-for'] },
  { id: 'strongest-case-study', label: "What's his strongest case study, and why?", audience: 'overview', topic: 'work', priority: 3 },
  { id: 'how-this-was-built', label: 'How was this assistant built?', audience: 'overview', topic: 'meta', priority: 4 },

  // For recruiters
  { id: 'ai-product-experience', label: "What's his experience with AI products?", audience: 'recruiter', topic: 'ai', priority: 1 },
  { id: 'industries', label: 'What industries and product types has he worked in?', audience: 'recruiter', topic: 'experience', priority: 2 },
  { id: 'seniority', label: 'How senior is he, and what has he led?', audience: 'recruiter', topic: 'experience', priority: 3 },
  { id: 'get-in-touch', label: 'How do I get in touch?', audience: 'recruiter', topic: 'contact', priority: 4 },

  // For hiring managers and design leaders
  { id: 'works-with-engineering', label: 'How does Dan work with engineering?', audience: 'hiring-manager', topic: 'collaboration', priority: 1, needsContent: ['working-style'] },
  { id: 'measures-impact', label: 'How does he measure design impact?', audience: 'hiring-manager', topic: 'impact', priority: 2, needsContent: ['working-style'] },
  { id: 'design-systems', label: 'How does he approach design systems?', audience: 'hiring-manager', topic: 'design-systems', priority: 3 },
  { id: 'trust-in-automation', label: 'How does he design for trust in AI and automation?', audience: 'hiring-manager', topic: 'trust', priority: 4 },

  // For designers and engineers
  { id: 'design-to-code', label: "What's his design-to-code workflow?", audience: 'builder', topic: 'workflow', priority: 1 },
  { id: 'tools', label: 'What tools does he build with?', audience: 'builder', topic: 'tools', priority: 2 },

  // In context on each case study (drafted from the page; Dan reviews)
  project('ask-ai', 1, 'specialists', "How does it know which page I'm on?", 'process'),
  project('ask-ai', 2, 'why-one-agent', 'Why one agent instead of several?', 'decision'),
  project('ask-ai', 3, 'tested', 'How was it tested?', 'outcome'),

  project('infolines', 1, 'the-experiment', 'What was Dan testing by building Infolines on his own?', 'problem'),
  project('infolines', 2, 'workflow', 'How did the Figma to AI Studio to Gemini workflow work?', 'process'),
  project('infolines', 3, 'blockers', 'What slowed the launch, and how did he respond?', 'retrospective'),

  project('global-scale-engine', 1, 'problem', 'What problem did The Global Scale Engine solve?', 'problem'),
  project('global-scale-engine', 2, 'role', "What was Dan's role on it?", 'role'),
  project('global-scale-engine', 3, 'outcome', 'What changed after it shipped?', 'outcome'),

  project('expedition-guide-ai', 1, 'agents', 'What do the seven agents in Expedition Guide do?', 'process'),
  project('expedition-guide-ai', 2, 'two-tiers', 'Why did he ship it in two tiers?', 'decision'),
  project('expedition-guide-ai', 3, 'twelve-days', 'How did it help build bulk utility metering in 12 days?', 'outcome'),

  project('design-system-audit', 1, 'findings', 'What did the design system audit find?', 'problem'),
  project('design-system-audit', 2, 'benchmark', 'How did Dan set up the 90-session benchmark?', 'process'),
  project('design-system-audit', 3, 'results', 'What did correcting the guidance change?', 'outcome'),

  project('ai-revenue-management', 1, 'trust', 'How did Dan design pricing that operators would trust?', 'trust'),
  project('ai-revenue-management', 2, 'outcome', 'What was the result before launch?', 'outcome'),
  project('ai-revenue-management', 3, 'retrospective', 'What would he do differently?', 'retrospective'),

  project('integration-marketplace', 1, 'problem', 'What problem did the Integration Marketplace solve?', 'problem'),
  project('integration-marketplace', 2, 'outcome', 'What were the results?', 'outcome'),
  project('integration-marketplace', 3, 'retrospective', 'What would he do differently?', 'retrospective'),

  project('bulk-utility-metering', 1, 'problem', 'Why were park managers keeping a spreadsheet open?', 'problem'),
  project('bulk-utility-metering', 2, 'twelve-days', 'How was it finally built in 12 days?', 'outcome'),
  project('bulk-utility-metering', 3, 'results', 'What did the new workflow improve?', 'outcome'),

  project('calibrated-trust', 1, 'goal', 'What was the trust calibration program trying to do?', 'problem'),
  project('calibrated-trust', 2, 'decisions', 'Which design decisions mattered most?', 'decision'),
  project('calibrated-trust', 3, 'through-line', 'How does this work connect to what he does now?', 'retrospective'),

  project('reading-your-own-nervous-system', 1, 'problem', 'What made SRTS hard to design?', 'problem'),
  project('reading-your-own-nervous-system', 2, 'sensor', 'How did the ear sensor shape the interface?', 'decision'),
  project('reading-your-own-nervous-system', 3, 'outcome', 'Is SRTS still in use?', 'outcome'),
];

export const questionById = (id: string) => QUESTIONS.find((q) => q.id === id);

/** Overview questions, then contextual ones for the page the visitor is on */
export const questionsFor = (audience: Audience, route?: string) =>
  QUESTIONS.filter((q) => q.audience === audience && (!route || !q.contextRoutes || q.contextRoutes.includes(route)))
    .sort((a, b) => a.priority - b.priority);
