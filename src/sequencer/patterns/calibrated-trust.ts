import type { Pattern } from './types';

/**
 * Calibrated Trust as a pattern. DRAFT for Dan's review. Every beat is mapped
 * from the published case study (src/content/case-studies/calibrated-trust.tsx);
 * `source` names the section. The case study publishes no performance metric,
 * so neither does this.
 */

const S1 = '1. The problem';
const S2 = '2. What I did';
const S3 = '3. Three decisions';
const S4 = '4. The brand';
const S5 = '5. The through-line';

const pattern: Pattern = {
  slug: 'calibrated-trust',
  bank: 'perceptronics',
  title: 'Calibrated Trust',
  summary: 'Three visualizations for the Air Force Research Laboratory that move an operator\u2019s trust in automated cyber defense in whichever direction it is off.',
  outcome: 'The interface for all three visualizations, presented at IEEE VizSec 2015.',
  trigs: [
    // ---------- Problem (steps 1 to 4) ----------
    {
      id: 'imperfect-advice', step: 1, lane: 'engineering', source: S1,
      title: 'Imperfect advice',
      what: 'An automated cyber-defense system projects a threat and recommends a response. Both are imperfect.',
    },
    {
      id: 'two-ways-wrong', step: 2, lane: 'product', source: S1,
      title: 'Seconds, and two ways to be wrong',
      what: 'The operator can trust a bad recommendation or ignore a good one, with seconds to decide.',
    },
    {
      id: 'legible-to-whom', step: 3, lane: 'design', source: S2,
      title: 'Legible to whom?',
      what: 'The researchers\u2019 instincts about what would be legible were calibrated to people who had spent years with the underlying model.',
    },

    // ---------- Bet (steps 5 to 8) ----------
    {
      id: 'both-directions', step: 5, lane: 'product', source: S1,
      title: 'Move trust both ways',
      what: 'The goal was not to make the system look confident. It was to push the over-truster down and pull the under-truster up.',
    },
    {
      id: 'measure-trust', step: 5, lane: 'engineering', source: S1,
      title: 'Measure trust as it happens',
      what: 'The research goal: measure the operator\u2019s trust in real time, then move it.',
    },
    {
      id: 'keep-the-uncertainty', step: 6, lane: 'design', source: S2,
      title: 'Simplify, but keep the uncertainty',
      what: 'The work was translation: find what an operator can read under time pressure, and simplify toward that.',
      why: 'The system existed to communicate uncertainty, so that was the one thing that could not be simplified away.',
    },
    // TODO(dan): step 7 or 8, Engineering. What did the simulation or the data feed allow the displays to
    // show, and what did it rule out? The published copy doesn't say.

    // ---------- Build (steps 9 to 12) ----------
    {
      id: 'three-displays', step: 9, lane: 'design', source: S2,
      title: 'Three displays',
      what: 'The interface for all three visualizations: the DICON, Vulnerability Rings, and Flexible 3D Network Displays.',
    },
    {
      id: 'both-views', step: 10, lane: 'design', source: S3,
      title: 'Both views, not one',
      what: 'Like 3D modeling software: a 3D view for the overview, and four viewports for detail, nuance and tracking.',
      why: 'Neither alone did the job.',
    },
    {
      id: 'glance-frequency', step: 11, lane: 'design', source: S3,
      title: 'Sized by how often they look',
      what: 'Tested with real operators, then resized around what they said they looked at most often.',
      why: 'That was not the same as what the model considered most significant.',
    },
    {
      id: 'configurable-floor', step: 12, lane: 'design', source: S3,
      title: 'Configurable, with a floor',
      what: 'Operators could tune the display to their own workflow, with controls closer to filters on a list than a settings panel.',
      tradeoff: 'Certain elements stayed mandatory and could not be turned off.',
      lock: { by: 'product', note: 'The goal was calibrated trust, so nobody could hide what might tell them not to trust the machine.' },
    },
    {
      id: 'protect-the-operator', step: 12, lane: 'product', source: S3,
      title: 'Never hide the warning',
      what: 'Personalization improves efficiency. It should not let an operator quietly remove the thing that protects them.',
    },

    // ---------- Result (steps 13 to 16) ----------
    {
      id: 'vizsec', step: 13, lane: 'design', source: S2,
      title: 'Presented at IEEE VizSec',
      what: 'The work was presented at a research symposium on visualization for cyber security.',
      evidence: 'IEEE Symposium on Visualization for Cyber Security, 2015.',
    },
    {
      id: 'identity', step: 14, lane: 'design', source: S4,
      title: 'An identity that still stands',
      what: 'Alongside the research, the Perceptronics identity and website were modernized end to end. The products shipped since have been built on it.',
    },
    {
      id: 'same-question', step: 16, lane: 'product', source: S5,
      title: 'The same question, ever since',
      what: 'When should a system assert, and when should it show uncertainty? The question came back for campground owners weighing an automated price, and for product teams weighing what an agent wrote.',
    },
    // TODO(dan): step 15. Did the program report what the displays did to operators' trust? The published
    // copy describes the goal, not a measured result.
  ],
};

export default pattern;
