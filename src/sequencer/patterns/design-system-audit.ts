import type { Pattern } from './types';

/**
 * The Design System Audit as a pattern. DRAFT for Dan's review. Every beat is
 * mapped from the published case study (src/content/case-studies/design-system-audit.tsx);
 * `source` names the section.
 *
 * CLAUDE.md: this story rests on exactly three figures (first-pass adherence,
 * input token spend, color token adoption), so the inventory counts in the
 * published copy (copies, steps, matched tokens) stay out of the beats. No beat
 * restores a withdrawn claim: nothing compares the old guidance with having no
 * guidance, counts invented components, or says how long it went without an update.
 */

const S1 = '1. Five copies, thirteen steps';
const S2 = '2. What the audit found';
const S3 = '3. Sizing it with a controlled benchmark';
const S4 = '4. Correcting the guidance';
const S5 = '5. What the tokens made possible';

const pattern: Pattern = {
  slug: 'design-system-audit',
  bank: 'campspot',
  title: 'The Design System Audit',
  summary: 'A three-year-old design system had guidance nobody had re-tested. An audit, a controlled benchmark and corrected files turned a suspicion into a number, then moved it.',
  outcome: 'In a controlled 90-session benchmark, first-pass adherence went from 54.3% to 95.1%, and input token spend fell 59.6%.',
  trigs: [
    // ---------- Problem (steps 1 to 4) ----------
    {
      id: 'new-reader', step: 1, lane: 'design', source: S1,
      title: 'An unexpected reader',
      what: 'The system was built to scale across Campspot\u2019s product surfaces. What was not anticipated is what would eventually be reading it: AI tools.',
    },
    {
      id: 'manual-paths', step: 2, lane: 'engineering', source: S1,
      title: 'Copies kept by hand',
      what: 'The design system lived in several hand-maintained copies across Figma and code, and a token change took a mostly manual route to production.',
    },
    {
      id: 'drifted-guidance', step: 3, lane: 'engineering', source: S2,
      title: 'The guidance had drifted',
      what: 'The guidance file the Claude plugin fed into every session no longer matched the codebase, and nobody had re-tested it.',
    },
    {
      id: 'confident-reference', step: 3, lane: 'design', source: S2,
      title: 'Confident and out of date',
      what: 'Every time a designer or engineer asked for UI, Claude was handed an authoritative reference that no longer matched the system.',
    },
    {
      id: 'quiet-failure', step: 4, lane: 'design', source: S4,
      title: 'It fails quietly',
      what: 'An AI system fed drifted context looks like it is working the whole time.',
    },

    // ---------- Bet (steps 5 to 8) ----------
    {
      id: 'audit-first', step: 5, lane: 'product', source: S1,
      title: 'Audit before automating',
      what: 'An automated sync between Figma, GitHub and Claude was next. The audit went first.',
      why: 'It set a baseline to point at when someone asked whether the sync worked.',
    },
    {
      id: 'size-it', step: 6, lane: 'design', source: S3,
      title: 'Turn a suspicion into a number',
      what: 'A controlled benchmark would measure what the guidance does to real UI work.',
    },
    {
      id: 'one-variable', step: 7, lane: 'engineering', source: S3,
      title: 'Change one thing',
      what: 'Same prompts, same model, same tools. The only variable was the guidance: the MVP file against a corrected V2.',
    },

    // ---------- Build (steps 9 to 12) ----------
    {
      id: 'fresh-sessions', step: 9, lane: 'engineering', source: S3,
      title: 'Ninety fresh sessions',
      what: 'Ten real UI tasks, run across ninety fresh Claude Code sessions.',
    },
    {
      id: 'scored-by-script', step: 10, lane: 'engineering', source: S3,
      title: 'Scored by a script',
      what: 'A script checked every result against the published component selectors and the defined code tokens. Token counts came from reported usage, not estimates.',
    },
    {
      id: 'correct-the-files', step: 11, lane: 'design', source: S4,
      title: 'Correct the guidance',
      what: 'Token names were matched to code, and values to live Figma.',
    },
    {
      id: 'ship-the-files', step: 12, lane: 'engineering', source: S4,
      title: 'Shipped in the plugin',
      what: 'The corrected files are what the plugin now feeds every session.',
    },

    // ---------- Result (steps 13 to 16) ----------
    {
      id: 'adherence', step: 13, lane: 'design', source: S4,
      title: 'Right the first time',
      what: 'With the corrected guidance, far more of the output followed the design system on the first pass.',
      evidence: 'First-pass adherence 54.3% to 95.1%, controlled 90-session benchmark, MVP vs. V2 guidance.',
    },
    {
      id: 'token-spend', step: 13, lane: 'engineering', source: S4,
      title: 'For less input',
      what: 'The corrected guidance also cost less to read.',
      evidence: 'Input token spend down 59.6%, V2 vs. MVP, same benchmark.',
    },
    {
      id: 'token-adoption', step: 14, lane: 'design', source: S5,
      title: 'Tokens spread through the library',
      what: 'The component library kept moving onto color tokens.',
      evidence: 'Color token adoption 45.7% to 73.8%, component library, over seven months.',
    },
    {
      id: 're-test', step: 15, lane: 'product', source: S4,
      title: 'Context needs re-testing',
      what: 'The lesson reaches past this project: context that is not re-tested drifts.',
    },
    {
      id: 'one-source', step: 16, lane: 'engineering', source: S5,
      title: 'Next: one source of truth',
      what: 'Designed, not yet built: GitHub as the single source, Figma updated from it, and Claude\u2019s context generated from the repository, with a daily check that they agree.',
    },
    {
      id: 'case-to-build', step: 16, lane: 'product', source: S5,
      title: 'The case for building it',
      what: 'The audit is what makes that architecture arguable instead of a guess.',
    },
    // TODO(dan): step 8, Product. Who did you need to convince, if anyone, to spend time auditing before
    // automating? Not in the published copy.
    // TODO(dan): reconcile the dates. The card says "Since Mar 2026", section 1 says the copies existed "by
    // late 2026" and that adoption grew "over the following seven months". The beats give no dates.
  ],
};

export default pattern;
