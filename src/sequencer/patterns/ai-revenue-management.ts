import type { Pattern } from './types';

/**
 * AI-Driven Revenue Management as a pattern. Every beat is mapped from the
 * published case study (src/content/case-studies/ai-revenue-management.tsx);
 * `source` names the section. Metrics use the locked wording from CLAUDE.md.
 *
 * Left out on purpose until Dan confirms them: "70% projected adoption" and
 * "85% of testers felt more in control" (not among the locked metrics) and
 * "$0 external API costs" (CLAUDE.md allows no financial figures).
 */

const S2 = '2. Identifying the Opportunity';
const S3 = '3. Solution & Execution';
const S4 = '4. Validation & Iteration';
const S5 = '5. Business Impact & Results';
const S6 = '6. Retrospective & Leadership Growth';

const pattern: Pattern = {
  slug: 'ai-revenue-management',
  bank: 'campspot',
  title: 'AI-Driven Revenue Management',
  summary: 'Explainable AI pricing for campground owners: a dual-interface system that shows the expected return and the reasoning behind every suggestion, so owners trust it enough to switch it on.',
  outcome: '86% upsell adoption, pre-launch, and a projected 3% booking-fee lift per reservation.',
  trigs: [
    // ---------- Problem (steps 1 to 4) ----------
    {
      id: 'static-pricing', step: 1, lane: 'product', source: S2,
      title: 'Revenue left on the table',
      what: 'Campground owners were leaving significant revenue on the table with static pricing, and outside revenue management tools were expensive and built for hotels, which have different setups and needs.',
    },
    {
      id: 'two-users', step: 2, lane: 'design', source: S2,
      title: 'Novices intimidated, pros handcuffed',
      what: 'Market research showed novice owners were intimidated by revenue management, while pro users felt handcuffed by the existing system\u2019s lack of granular control.',
    },
    {
      id: 'price-without-why', step: 3, lane: 'product', source: S2,
      title: 'A price without the why',
      what: 'Most revenue management tools and competing AI features give a price without the reasoning behind it.',
      why: 'In a risk-averse industry, building trust through explainable AI was the only way to drive adoption.',
    },
    // TODO(dan): step 4, Engineering. What did the data or the model make possible, or rule out, before the
    // product was defined? The published copy doesn't say.

    // ---------- Bet (steps 5 to 8) ----------
    {
      id: 'co-pilot', step: 5, lane: 'product', source: S2,
      title: 'The Revenue Co-Pilot',
      what: 'Pitched as a co-pilot that educates owners on market trends to maximize return, not a tool that only changes prices.',
    },
    {
      id: 'show-the-logic', step: 6, lane: 'design', source: S3,
      title: 'Show the return and the reasoning',
      what: 'The hypothesis: if owners can see the expected return and the logic behind an AI suggestion, they will feel confident enough to automate their most critical business lever.',
    },
    {
      id: 'dual-interface', step: 7, lane: 'design', source: S3,
      title: 'Two interfaces, one system',
      what: 'A Strategic Dashboard for high-literacy managers and a Guided Action flow for novice owners.',
      why: 'Research had split owners in two: novices intimidated by revenue management, and pros who wanted more granular control.',
    },
    // TODO(dan): step 7 or 8, Product. Who decided the split by literacy level, and what was the call on
    // scope (which owners got it first)? Not in the published copy.
    {
      id: 'override-learning', step: 8, lane: 'engineering', source: S3,
      title: 'Every override teaches the model',
      what: 'Real-time feedback loops: every manual override helps the proprietary ML model learn the owner\u2019s specific business goals.',
    },

    // ---------- Build (steps 9 to 12) ----------
    {
      id: 'trust-benchmarks', step: 9, lane: 'design', source: S4,
      title: 'Trust Benchmarks',
      what: 'Usability sessions measured how much information an owner needed before feeling safe clicking Apply.',
    },
    // TODO(dan): step 9, Engineering. How was the model built and served, and what was Dan's part in it next
    // to the data scientists? The published copy only names the team.
    {
      id: 'progressive-disclosure', step: 10, lane: 'design', source: S4,
      title: 'Progressive disclosure',
      what: 'Testers felt overwhelmed by the data density, so the math stays hidden until an owner asks to see the why.',
    },
    {
      id: 'human-in-the-loop', step: 11, lane: 'product', source: S4,
      title: 'Human in the loop',
      what: 'The product pivoted from a purely automated system to one where owners set guardrails.',
    },
    {
      id: 'guardrails', step: 11, lane: 'engineering', source: S4,
      title: 'Guardrails the model respects',
      what: 'The AI has to stay inside the guardrails each owner sets.',
      lock: { by: 'product', note: 'Owners set the limits; the model works inside them.' },
    },
    // TODO(dan): step 12, Engineering. Anything about shipping it: rollout, performance, data quality,
    // how overrides feed back into training. Not in the published copy.

    // ---------- Result (steps 13 to 16) ----------
    {
      id: 'adoption', step: 13, lane: 'product', source: S5,
      title: 'Owners switched it on',
      what: 'Enterprise clients adopted the upsell before launch.',
      evidence: '86% upsell adoption among enterprise clients, pre-launch; a projected 3% booking-fee lift per reservation booked.',
    },
    {
      id: 'reach', step: 14, lane: 'product', source: S5,
      title: 'In use across properties',
      what: 'Properties keep opening revenue management after launch.',
      evidence: 'Roughly 700 properties opened it in the last 90 days; 981 over the last 12 months.',
    },
    {
      id: 'speak-hospitality', step: 15, lane: 'design', source: S6,
      title: 'Speak hospitality, not data science',
      what: 'The first data visualizations were too academic. The lesson was to speak hospitality rather than data science, so the tool would resonate.',
    },
    {
      id: 'v4', step: 16, lane: 'product', source: S6,
      title: 'V4 in development',
      what: 'A living product: the fourth version is in development.',
    },
    // TODO(dan): reconcile the timeline before it shows anywhere. The case study says "Since Apr 2024", the
    // context section says an 8-month build from Jan 2025 to Aug 2025, and the close says "two and a half
    // years of continuous ownership". The beat above avoids all three.
    {
      id: 'local-events', step: 16, lane: 'engineering', source: S6,
      title: 'Next: local events',
      what: 'Next, the model takes in hyper-local event data such as festivals and weather to refine its predictions.',
    },
  ],
};

export default pattern;
