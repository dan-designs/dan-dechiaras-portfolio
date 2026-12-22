import type { Pattern } from './types';

/**
 * The Integration Marketplace as a pattern. DRAFT for Dan's review. Every beat
 * is mapped from the published case study (src/content/case-studies/integration-marketplace.tsx);
 * `source` names the section. Metrics use the locked wording from CLAUDE.md.
 *
 * Left out on purpose until Dan confirms them, because they are not among the
 * locked metrics: "reducing support tickets by 40%", "60% reduction in manual
 * engineering hours", "97% Boomerang rate" and "2x increase in offerings".
 */

const S1 = '1. The Strategic Context';
const S2 = '2. Identifying the Opportunity';
const S3 = '3. Solution & Execution';
const S4 = '4. Validation & Iteration';
const S5 = '5. Business Impact & Results';
const S6 = '6. Retrospective & Leadership Growth';

const pattern: Pattern = {
  slug: 'integration-marketplace',
  bank: 'campspot',
  title: 'The Integration Marketplace',
  summary: 'A hackathon project that grew into an open ecosystem: a self-service marketplace, and a framework for deciding which integrations to build and which to connect through middleware.',
  outcome: 'Churn reduced by 77%, with 15+ integrations unlocked.',
  trigs: [
    // ---------- Problem (steps 1 to 4) ----------
    {
      id: 'why-parks-left', step: 1, lane: 'product', source: S2,
      title: 'Why parks were leaving',
      what: 'An analysis of churned accounts pointed at integrations.',
      evidence: '97% of the parks that left named a specific missing integration as their primary reason.',
    },
    {
      id: 'custom-build', step: 2, lane: 'engineering', source: S2,
      title: 'One custom build at a time',
      what: 'Building every integration by hand was the bottleneck: slow work in a market that was moving fast.',
    },
    {
      id: 'find-whats-there', step: 3, lane: 'design', source: S1,
      title: 'Show what already exists',
      what: 'It began as a hackathon project, pitched and led with one narrow goal: help operators see which integrations were available to them.',
    },

    // ---------- Bet (steps 5 to 8) ----------
    {
      id: 'marketplace-middleware', step: 5, lane: 'product', source: S2,
      title: 'Marketplace and middleware',
      what: 'The pitch: focus on high-volume connectors, to double the offering in half the time.',
    },
    {
      id: 'open-ecosystem', step: 6, lane: 'engineering', source: S1,
      title: 'From closed system to open platform',
      what: 'The platform had to become an open ecosystem, with marketplace standards worked out with product management and external partners.',
    },
    {
      id: 'app-store-ui', step: 7, lane: 'design', source: S3,
      title: 'A familiar shape',
      what: 'A standardized, app-store style interface would let the marketplace cover most requests in one consistent way.',
    },
    {
      id: 'less-strain', step: 7, lane: 'engineering', source: S3,
      title: 'Lean on middleware',
      what: 'Middleware would carry most of the connections and take strain off internal engineering.',
    },

    // ---------- Build (steps 9 to 12) ----------
    {
      id: 'tiered-framework', step: 9, lane: 'product', source: S3,
      title: 'A framework for what to build',
      what: 'The Tiered Integration Framework weighed effort and return against request volume.',
      why: 'It decided, case by case, between a direct build and a middleware connection.',
    },
    {
      id: 'build-or-connect', step: 9, lane: 'engineering', source: S3,
      title: 'Build it or connect it',
      what: 'Each integration went down one of two routes: a direct build, or middleware.',
      lock: { by: 'product', note: 'Effort, return and request volume picked the route.' },
    },
    {
      id: 'discover-and-vet', step: 10, lane: 'design', source: S3,
      title: 'Discover, vet, come back',
      what: 'A self-service marketplace where parks could find and vet tools, and return to the platform once the one they needed was supported.',
    },
    {
      id: 'coming-soon', step: 11, lane: 'product', source: S4,
      title: 'Coming Soon as research',
      what: 'A Coming Soon section tracked which integrations people clicked, and that interest set what was built next.',
    },
    {
      id: 'self-install', step: 12, lane: 'design', source: S4,
      title: 'Install it yourself',
      what: 'Setup moved from an internal task to a self-service install, so parks could manage their own connections.',
    },
    {
      id: 'developer-portal', step: 12, lane: 'engineering', source: S4,
      title: 'An easier way in for partners',
      what: 'Partners found the first API documentation too rigid, so the developer portal was redesigned to lower the barrier.',
    },

    // ---------- Result (steps 13 to 16) ----------
    {
      id: 'churn', step: 13, lane: 'product', source: S5,
      title: 'Fewer parks left',
      what: 'Parks could connect the outside tools they already used.',
      evidence: 'Churn reduced by 77%.',
    },
    {
      id: 'unlocked', step: 14, lane: 'engineering', source: S5,
      title: 'Gaps filled',
      what: 'New integrations filled critical functional gaps.',
      evidence: '15+ integrations unlocked.',
    },
    {
      id: 'cleanup', step: 15, lane: 'engineering', source: S6,
      title: 'What it cost',
      what: 'Outside middleware needed more quality control than expected, and a cleanup phase after launch to make the data consistent.',
    },
    {
      id: 'momentum', step: 16, lane: 'product', source: S1,
      title: 'Momentum for the refactor',
      what: 'The build became the internal case study that got momentum behind the front-end refactor: The Global Scale Engine.',
    },
    // TODO(dan): step 4, Design. What did operators see before the marketplace existed? The published copy
    // says they needed help finding integrations, not what the old screen was like.
  ],
};

export default pattern;
