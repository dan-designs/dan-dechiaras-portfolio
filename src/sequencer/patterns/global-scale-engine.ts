import type { Pattern } from './types';

/**
 * The Global Scale Engine as a pattern. DRAFT for Dan's review. Every beat is
 * mapped from the published case study (src/content/case-studies/global-scale-engine.tsx);
 * `source` names the section. Metrics use the locked wording from CLAUDE.md.
 *
 * Left out on purpose until Dan confirms them, because they are not among the
 * locked metrics: "50% projected increase in Engineering efficiency", "100%
 * compliance with WCAG 2.1 AA and GDPR", and "~9,400 monthly users".
 */

const S1 = '01. The Strategic Context';
const S2 = '2. Identifying the Opportunity';
const S3 = '3. The Solution & Execution';
const S4 = '4. Validation & Iteration';
const S5 = '5. Business Impact & Results';
const S6 = '6. Retrospective & Leadership Growth';

const pattern: Pattern = {
  slug: 'global-scale-engine',
  bank: 'campspot',
  title: 'The Global Scale Engine',
  summary: 'The design system and front-end refactor argued for before there was an AI case for either: one token-based foundation for new markets, accessibility and faster delivery.',
  outcome: 'Design-to-development handoff time cut by roughly 56%, and a machine-readable source of truth ready when agent workflows became viable.',
  trigs: [
    // ---------- Problem (steps 1 to 4) ----------
    {
      id: 'blocked-markets', step: 1, lane: 'product', source: S2,
      title: 'New markets, blocked',
      what: 'The existing infrastructure stood in the way of migrating users into Campspot after a UK acquisition, and of bidding on major government contracts.',
    },
    {
      id: 'fragmented-ui', step: 2, lane: 'design', source: S2,
      title: 'No unified system',
      what: 'The company had grown fast on a fragmented interface, and the experience differed from region to region.',
    },
    {
      id: 'non-responsive', step: 2, lane: 'engineering', source: S2,
      title: 'A codebase that did not respond',
      what: 'A non-responsive codebase with no shared design system behind it was slowing down feature delivery.',
    },
    {
      id: 'compliance-gaps', step: 3, lane: 'design', source: S2,
      title: 'Gaps in compliance',
      what: 'Gaps against WCAG 2.1 AA and GDPR created legal liability and blocked business goals.',
    },
    {
      id: 'plane-in-the-air', step: 4, lane: 'product', source: S1,
      title: 'Changing the engine in the air',
      what: 'The modernization had to run alongside delivery of 0-to-1 and growth features, across a platform with 3,500+ operator customers.',
    },

    // ---------- Bet (steps 5 to 8) ----------
    {
      id: 'not-a-reskin', step: 5, lane: 'product', source: S2,
      title: 'Not a reskin',
      what: 'Pitched to leadership as a Global Scale Engine: a foundation that lowers business risk and raises velocity across Design, Engineering and QA.',
      why: 'Anchoring an under-the-hood initiative to growth and risk, rather than to aesthetics, is what made the case.',
    },
    {
      id: 'tokens-first', step: 6, lane: 'design', source: S3,
      title: 'Tokens first',
      what: 'The bet: a token-based design system would standardize the experience and shorten the path to market for new features.',
    },
    {
      id: 'refactored-front-end', step: 6, lane: 'engineering', source: S3,
      title: 'A front end to match',
      what: 'The same bet needed a refactored front end, with components living in Storybook, to unblock internationalization and public sector goals.',
    },
    {
      id: 'four-phases', step: 7, lane: 'product', source: S3,
      title: 'Four phases, no downtime',
      what: 'Brand refresh, design system, front-end refactor, final cut-over: four distinct phases.',
      why: 'Splitting the work kept the business running throughout.',
    },
    // TODO(dan): step 8, Engineering. Why tokens and Storybook over the alternatives, and who made that call
    // with the two architects? The published copy names the tools, not the reasoning.

    // ---------- Build (steps 9 to 12) ----------
    {
      id: 'from-the-ground-up', step: 9, lane: 'design', source: S3,
      title: 'A system from the ground up',
      what: 'A comprehensive design system, with every component built to WCAG 2.1 AA and fully responsive.',
      lock: { by: 'product', note: 'Public sector contracts made accessibility and responsiveness requirements, not extras.' },
    },
    {
      id: 'storybook-audits', step: 10, lane: 'engineering', source: S4,
      title: 'Tested in Storybook',
      what: 'Components were tested in real time and audited for accessibility in Storybook, against the EN 301 549 standard.',
    },
    {
      id: 'onboarding', step: 11, lane: 'design', source: S4,
      title: 'Onboarding for tokens',
      what: 'Early internal testing showed that tokens asked for a real mental shift, so contract developers got a dedicated onboarding process.',
    },
    {
      id: 'parallel-run', step: 12, lane: 'engineering', source: S4,
      title: 'A parallel run, not a big bang',
      what: 'The launch plan moved to a parallel run, so the new architecture could be tested in isolated environments before the scheduled cut-over.',
    },
    {
      id: 'protect-continuity', step: 12, lane: 'product', source: S3,
      title: 'Continuity comes first',
      what: 'The phases ended in a final cut-over, structured to keep the business running without downtime.',
    },

    // ---------- Result (steps 13 to 16) ----------
    // TODO(dan): reconcile the timeline before a date shows here. The card says "Aug 2023 – Jan 2025"; the
    // context section runs the front-end refactor from Jan 2025 to a Sep 2026 cut-over. The beats avoid both.
    {
      id: 'handoff', step: 13, lane: 'design', source: S5,
      title: 'Faster handoff',
      what: 'Design-to-development handoff got shorter.',
      evidence: 'Handoff time cut by roughly 56%.',
    },
    {
      id: 'system-first', step: 14, lane: 'product', source: S5,
      title: 'System-first by habit',
      what: 'The whole R&D organization now works from a system-first habit instead of reacting to fires.',
    },
    {
      id: 'documentation-cost', step: 15, lane: 'engineering', source: S6,
      title: 'What it cost',
      what: 'Working with a high ratio of contract developers took more documentation than expected, which slightly delayed the first phase.',
    },
    {
      id: 'unforecast-payoff', step: 16, lane: 'design', source: S6,
      title: 'The payoff nobody forecast',
      what: 'When agent workflows became viable, the design system was already the machine-readable source of truth they build from.',
    },
    {
      id: 'agents-build', step: 16, lane: 'engineering', source: S6,
      title: 'Ready for agents',
      what: 'Agents could build from the system straight away, where teams without one spent that year producing it.',
      lock: { by: 'design', note: 'What agents could build depended on the design system already being there.' },
    },
  ],
};

export default pattern;
