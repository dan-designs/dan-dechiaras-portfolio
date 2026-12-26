import type { Pattern } from './types';

/**
 * Ask AI as a pattern. DRAFT for Dan's review. Every beat is mapped from the
 * published case study (src/content/case-studies/ask-ai.tsx); `source` names
 * the section. The eval figures are the latest run, as published there; when
 * the suite is run again, update them here too.
 */

const S1 = '1. The decision: a portfolio that answers back';
const S2 = '2. One agent, briefed like a team of specialists';
const S3 = '3. Leading the conversation';
const S4 = '4. Grounded, or nothing';
const S5 = '5. The tests are the training';
const S6 = '6. Fast, light, and accessible';
const S7 = '7. Retrospective';

const pattern: Pattern = {
  slug: 'ask-ai',
  bank: 'site',
  title: 'Ask AI (Portfolio)',
  summary: 'An assistant that answers questions about Dan from this site and nothing else, cites every claim, and is held to a test suite before any change ships.',
  outcome: '91 eval cases, with 98.9% passing on the latest run.',
  trigs: [
    // ---------- Problem (steps 1 to 4) ----------
    {
      id: 'everyone-skims', step: 1, lane: 'product', source: S1,
      title: 'Everyone skims for something else',
      what: 'A recruiter wants titles and dates, a hiring manager wants a decision and its outcome, an engineer wants to know whether Dan can build.',
    },
    {
      id: 'wrong-order', step: 2, lane: 'design', source: S1,
      title: 'The right answers, in someone else\u2019s order',
      what: 'The answers were all on the site already, just not in the order any one person wanted.',
    },
    {
      id: 'one-invented-metric', step: 3, lane: 'product', source: S1,
      title: 'One invented metric',
      what: 'A single made-up number would cost more trust than the whole feature could earn.',
    },

    // ---------- Bet (steps 5 to 8) ----------
    {
      id: 'rules-first', step: 5, lane: 'product', source: S1,
      title: 'Rules before the interface',
      what: 'What the assistant must never do was decided before what it looks like.',
    },
    {
      id: 'one-agent', step: 6, lane: 'engineering', source: S2,
      title: 'One well-briefed agent',
      what: 'A single Claude model reads the whole site on every question, instead of a network of agents.',
      why: 'The site fits in one context, so every answer can draw on every page and there is nothing to hand off between.',
      tradeoff: 'If the knowledge outgrows about 100,000 tokens, or the evals slip, it splits into specialists with a router in front.',
    },
    {
      id: 'lead-the-conversation', step: 7, lane: 'design', source: S3,
      title: 'Lead, not just answer',
      what: 'Answering a question is not the same as getting someone what they came for, so the assistant leads from a first question to the thing they needed.',
    },

    // ---------- Build (steps 9 to 12) ----------
    {
      id: 'three-briefings', step: 9, lane: 'engineering', source: S2,
      title: 'Three briefings',
      what: 'Every question carries the whole site, the page the visitor is on, and who is asking.',
    },
    {
      id: 'curated-questions', step: 9, lane: 'design', source: S2,
      title: 'Questions ready to press',
      what: 'Recruiters, hiring managers, and designers or engineers each get their own curated questions, so most people never have to type.',
    },
    {
      id: 'checked-citations', step: 10, lane: 'engineering', source: S4,
      title: 'Every citation checked',
      what: 'The server checks each citation against the site while the answer streams, and drops any it cannot find.',
      lock: { by: 'product', note: 'The rules came first: a made-up source must never reach the page.' },
    },
    {
      id: 'back-to-the-source', step: 10, lane: 'design', source: S3,
      title: 'Back to the source',
      what: 'Every claim carries a numbered citation that opens the exact section it came from, and the conversation stays where it was.',
    },
    {
      id: 'says-so-plainly', step: 11, lane: 'product', source: S3,
      title: 'Says when it does not know',
      what: 'When the site does not cover something, or a question is off limits, it says so and gives Dan\u2019s email instead of guessing.',
    },
    {
      id: 'every-way-to-browse', step: 12, lane: 'design', source: S6,
      title: 'Built for every way to browse',
      what: 'A labeled dialog that manages focus, answers read out once they are complete, and a launcher that stays still under reduced motion.',
    },
    {
      id: 'out-of-the-way', step: 12, lane: 'engineering', source: S6,
      title: 'Out of the way until wanted',
      what: 'The chat loads only when someone opens it, and the API key never reaches the browser.',
    },

    // ---------- Result (steps 13 to 16) ----------
    {
      id: 'evals', step: 13, lane: 'engineering', source: S5,
      title: 'The tests are the training',
      what: 'Nothing is fine-tuned. A suite covers false premises, off-limits topics, attempts to override the rules, and style, and it runs before any change ships.',
      evidence: '98.9% on the latest run: 90 of 91 cases.',
    },
    {
      id: 'evals-need-evals', step: 14, lane: 'engineering', source: S5,
      title: 'Evals need evals',
      what: 'Several failures along the way were the tests being too strict, not the assistant being wrong.',
    },
    {
      id: 'rules-were-the-product', step: 15, lane: 'product', source: S7,
      title: 'The rules were the product',
      what: 'The interface took days. Deciding what the assistant must never do, and proving it does not, is what made it worth shipping.',
    },
    {
      id: 'guided-wins', step: 15, lane: 'design', source: S7,
      title: 'Guided beats open-ended',
      what: 'A blank text box asks visitors to know what to ask. Curated questions and follow-ups let them explore without that burden.',
    },
    {
      id: 'misses-become-tests', step: 16, lane: 'product', source: S7,
      title: 'Misses become tests',
      what: 'Conversations are logged anonymously. When the assistant misses, the question joins the suite.',
    },
  ],
};

export default pattern;
