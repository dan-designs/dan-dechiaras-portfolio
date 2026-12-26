import type { Pattern } from './types';

/**
 * Expedition Guide AI as a pattern. DRAFT for Dan's review. Every beat is
 * mapped from the published case study (src/content/case-studies/expedition-guide-ai.tsx);
 * `source` names the section. Metrics use the locked wording from CLAUDE.md.
 *
 * Left out on purpose until Dan confirms it: "61% of the support team", which
 * is not among the locked metrics.
 */

const S1 = '1. The problem with pointing AI at a codebase';
const S2 = '2. Building a product team out of agents';
const S3 = '3. Two tiers, because adoption is a design problem';
const S4 = '4. Adoption was not automatic';
const S5 = '5. Governance before capability';
const S6 = '6. What it does not solve';

const pattern: Pattern = {
  slug: 'expedition-guide-ai',
  bank: 'campspot',
  title: 'Expedition Guide AI',
  summary: 'A multi-agent pipeline of seven specialized Claude Code roles, connected through MCP to the tools the team already works in, and built in two tiers so more than engineers can use it.',
  outcome: '5 of 8 product team members use it, and it has been running in production for 12 months.',
  trigs: [
    // ---------- Problem (steps 1 to 4) ----------
    {
      id: 'plausible-and-wrong', step: 1, lane: 'design', source: S1,
      title: 'Plausible and wrong',
      what: 'Ask a model for UI without a system behind it and the result looks like yours from a distance: hard-coded colors, patterns that almost match.',
      why: 'The output is confident, which is what makes it expensive.',
    },
    {
      id: 'tool-must-know', step: 2, lane: 'engineering', source: S1,
      title: 'The tool has to know',
      what: 'A design system is only useful to an AI tool if the tool knows the system exists.',
    },
    {
      id: 'restart-cost', step: 3, lane: 'product', source: S2,
      title: 'The cost of every restart',
      what: 'Picking a paused feature back up meant recovering the research, redoing the design, running validation again, then writing the epics and tickets.',
    },

    // ---------- Bet (steps 5 to 8) ----------
    {
      id: 'context-not-prompts', step: 5, lane: 'design', source: S1,
      title: 'Context, not a better prompt',
      what: 'The bet: structured, maintained context, and roles that know what they are responsible for.',
    },
    {
      id: 'seven-roles', step: 6, lane: 'product', source: S2,
      title: 'A product team of seven',
      what: 'Seven specialized roles: product management, UX research, design, frontend, code review, QA and technical writing.',
    },
    {
      id: 'definition-of-done', step: 6, lane: 'engineering', source: S2,
      title: 'Each with its own guardrails',
      what: 'Every role is a Claude Code sub-agent with its own context, its own guardrails and its own definition of done.',
    },
    {
      id: 'governance-first', step: 7, lane: 'product', source: S5,
      title: 'Governance before capability',
      what: 'The Head of Security, the C-suite and leadership sign off before any prompt touches proprietary data, and before AI-generated code reaches production.',
    },
    {
      id: 'template-first', step: 8, lane: 'engineering', source: S5,
      title: 'Template first',
      what: 'Any coworker can configure and start their own instance.',
      why: 'The pattern spreads without one person becoming a bottleneck or a single point of failure.',
      lock: { by: 'product', note: 'Everything runs under explicit approval, so the setup had to be repeatable.' },
    },

    // ---------- Build (steps 9 to 12) ----------
    {
      id: 'mcp', step: 9, lane: 'engineering', source: S2,
      title: 'Connected where the work lives',
      what: 'Through MCP the agents read from Figma, Jira, Confluence, Dovetail, Miro and Pendo.',
      why: 'They read the work itself rather than a description of it, which is what separates this from a prompt library.',
    },
    {
      id: 'plain-markdown', step: 10, lane: 'design', source: S2,
      title: 'Kept on-system by plain markdown',
      what: 'A CLAUDE.md and a DESIGN.md tell every agent which components, tokens and patterns exist.',
    },
    {
      id: 'inherited-decisions', step: 10, lane: 'engineering', source: S2,
      title: 'Decisions carry forward',
      what: 'Work passes from product to research to design to frontend, and each step inherits every decision made before it.',
      lock: { by: 'design', note: 'The design system, written down for a model, sets what the agents may use.' },
    },
    {
      id: 'two-tiers', step: 11, lane: 'product', source: S3,
      title: 'Two tiers',
      what: 'The full pipeline runs in an IDE. The same context and guardrails were then translated into a set of skills with a far lower bar to entry.',
      why: 'A tool only usable by the people who could have built it is a personal workflow, not infrastructure.',
      tradeoff: 'The IDE version stays the more capable one, with full agent orchestration and direct repository access.',
    },
    {
      id: 'their-own-voice', step: 12, lane: 'design', source: S4,
      title: 'An agent in their own voice',
      what: 'One product manager did not want an agent writing in a voice that was not theirs, so their PM agent was trained on their own writing conventions. They have used it since.',
    },

    // ---------- Result (steps 13 to 16) ----------
    {
      id: 'in-production', step: 13, lane: 'product', source: S3,
      title: 'Still running, a year in',
      what: 'Most of the product team uses it.',
      evidence: '5 of 8 product team members use it; running in production for 12 months.',
    },
    {
      id: 'metering-proof', step: 14, lane: 'engineering', source: S2,
      title: 'The proof: 12 days',
      what: 'Bulk utility metering ran through all seven agents, with people reviewing before any code was written and stepping in by hand wherever that was faster.',
      evidence: 'Revived, built and shipped in 12 days including QA, against a development estimate of 12 months.',
    },
    {
      id: 'canvas-first', step: 14, lane: 'design', source: S2,
      title: 'Refined on the canvas',
      what: 'The design agent built standalone prototypes for testing, then worked directly in Figma, where the design was refined before code.',
    },
    {
      id: 'release-triage', step: 15, lane: 'engineering', source: S4,
      title: 'Every release is a triage window',
      what: 'Model releases change how connections and sign-ins behave, so each affected path is rebuilt before it shows up as a broken handoff.',
    },
    {
      id: 'context-goes-stale', step: 16, lane: 'design', source: S6,
      title: 'What it does not solve',
      what: 'A pipeline is only as good as the context it carries, and context goes stale silently. That finding became The Design System Audit.',
    },
    // TODO(dan): step 4. What made you start building this when you did? The published copy opens on the
    // problem, not the moment.
  ],
};

export default pattern;
