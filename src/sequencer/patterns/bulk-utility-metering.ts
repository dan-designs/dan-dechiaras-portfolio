import type { Pattern } from './types';

/**
 * Bulk Utility Metering as a pattern. DRAFT for Dan's review. Every beat is
 * mapped from the published case study (src/content/case-studies/bulk-utility-metering.tsx);
 * `source` names the section. Metrics use the locked wording from CLAUDE.md.
 *
 * Left out on purpose until Dan confirms it: the increase in NPS, which has no
 * number and is not among the locked metrics.
 */

const S1 = '1. The Strategic Context';
const S2 = '2. Identifying the Opportunity';
const S3 = '3. Solution & Execution';
const S4 = '4. Validation & Iteration';
const S5 = '5. Business Impact & Results';
const S6 = '6. Retrospective & Leadership Growth';
const S7 = '7. Closing the Loop: Built in 12 Days';

const pattern: Pattern = {
  slug: 'bulk-utility-metering',
  bank: 'campspot',
  title: 'Bulk Utility Metering & Pro Workflows',
  summary: 'A sheet-first workflow for the people who enter hundreds of utility readings a day: designed over years, then built and shipped in 12 days once the system underneath was ready.',
  outcome: 'Time-on-task cut 65% and data-entry errors cut 80%.',
  trigs: [
    // ---------- Problem (steps 1 to 4) ----------
    {
      id: 'wizards', step: 1, lane: 'design', source: S2,
      title: 'Great for beginners',
      what: 'The early interface was built on wizards. They suited beginners, and forced pros down a linear path, one reading at a time.',
    },
    {
      id: 'excel-on-the-side', step: 2, lane: 'product', source: S2,
      title: 'Excel on the side',
      what: 'Shadowing park managers showed them keeping spreadsheets next to the product, because entering readings directly was too slow.',
    },
    {
      id: 'missing-tables', step: 3, lane: 'engineering', source: S1,
      title: 'Tables that did not exist',
      what: 'The data tables the feature depended on had not been built, which put development at an estimated 12 months.',
    },
    {
      id: 'waiting-its-turn', step: 4, lane: 'product', source: S1,
      title: 'Waiting its turn',
      what: 'First scoped in December 2022, the work paused more than once. Each pause was a priority decision: other work carried more business impact at the time.',
    },

    // ---------- Bet (steps 5 to 8) ----------
    {
      id: 'sheet-first', step: 5, lane: 'design', source: S2,
      title: 'Sheet first',
      what: 'The pitch: move from hand-holding to professional efficiency, with an interface that works like a sheet.',
    },
    {
      id: 'familiar-grid', step: 6, lane: 'design', source: S3,
      title: 'Bring the spreadsheet inside',
      what: 'The hypothesis: a familiar, spreadsheet-like interface in the app would cut time-on-task by over half and end the work done in Excel on the side.',
    },
    {
      id: 'brought-to-leadership', step: 7, lane: 'product', source: S1,
      title: 'Brought straight to leadership',
      what: 'The opportunity went directly to the COO and Head of Product, with Dan owning the scope, the risk and the call.',
    },
    {
      id: 'the-opening', step: 8, lane: 'engineering', source: S7,
      title: 'The refactor opened a door',
      what: 'When the front-end refactor reached the utility metering pages, the feature could be built alongside the migration.',
    },
    {
      id: 'take-the-opening', step: 8, lane: 'product', source: S7,
      title: 'Take the opening',
      what: 'That was the moment to build what had been designed years earlier.',
      lock: { by: 'engineering', note: 'The timing came from the refactor reaching these pages.' },
    },

    // ---------- Build (steps 9 to 12) ----------
    {
      id: 'dense-grid', step: 9, lane: 'design', source: S3,
      title: 'A grid built for speed',
      what: 'A custom, high-density grid with keyboard shortcuts, bulk pasting and real-time validation.',
    },
    {
      id: 'keyboard-first', step: 9, lane: 'engineering', source: S1,
      title: 'Keyboard-first patterns',
      what: 'Front-end engineers and design worked together on high-performance, keyboard-first patterns.',
    },
    {
      id: 'speed-trials', step: 10, lane: 'design', source: S4,
      title: 'Speed trials',
      what: 'The old wizard ran against the new sheet, measured on speed and on error rates.',
    },
    {
      id: 'safety-back', step: 11, lane: 'design', source: S4,
      title: 'Safety without the wizard',
      what: 'Pros loved the speed and missed the safety, so bulk error highlighting shows exactly which row has a problem without stopping the flow.',
    },
    {
      id: 'recovered-research', step: 12, lane: 'engineering', source: S7,
      title: 'Years of research, recovered',
      what: 'Expedition Guide, the multi-agent pipeline, pulled earlier research from Dovetail and usage signals from Pendo into one source of truth.',
    },
    {
      id: 'revalidated', step: 12, lane: 'design', source: S7,
      title: 'Checked again, and improved',
      what: 'Running validation again surfaced refinements that made the original design stronger.',
    },

    // ---------- Result (steps 13 to 16) ----------
    {
      id: 'less-time-fewer-errors', step: 13, lane: 'product', source: S5,
      title: 'Less time, fewer errors',
      what: 'Monthly utility billing got faster and more accurate.',
      evidence: 'Time-on-task cut 65%; data-entry errors cut 80%.',
    },
    {
      id: 'twelve-days', step: 14, lane: 'engineering', source: S7,
      title: 'Built in 12 days',
      what: 'Revived in 3 days, improved in 2 and implemented in 5 days of development time, then tested and released to customers.',
      evidence: '12 days in total including QA, against a 12-month development estimate.',
    },
    {
      id: 'hint-mode', step: 15, lane: 'design', source: S6,
      title: 'A hint mode for everyone else',
      what: 'Keyboard-first was a steep climb for less technical users, so a Hint Mode toggle was added.',
    },
    {
      id: 'zero-entry', step: 16, lane: 'product', source: S6,
      title: 'Next: zero entry',
      what: 'The next step is to fill the sheet automatically from metering hardware, moving from efficient entry to no entry at all.',
    },
    {
      id: 'hardware-ready', step: 16, lane: 'engineering', source: S3,
      title: 'Ready for the hardware',
      what: 'The architecture leaves room for connected meters to fill in the sheet.',
    },
    // TODO(dan): confirm the build length. Section 1 says "a two-week sprint", section 7 says 12 days
    // including QA. The beats use 12 days.
  ],
};

export default pattern;
