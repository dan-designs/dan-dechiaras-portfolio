import type { Pattern } from './types';

/**
 * Infolines as a pattern. Every beat is mapped from the published case study
 * (src/content/case-studies/infolines.tsx); `source` names the section. Metrics
 * use the locked wording from CLAUDE.md.
 */

const S1 = '01. Origin & Thesis';
const S2 = '02. Technology: The Full Stack';
const S3 = '03. AI Methodology';
const S4 = '04. Timeline: The 4-Week Sprint';
const S5 = '05. Product Vision';
const S6 = '06. Outcomes: Two Stories, One Build';

const pattern: Pattern = {
  slug: 'infolines',
  bank: 'infolines',
  title: 'INFOLINES',
  summary: 'A B2B2C event discovery platform, taken from a blank Figma canvas to the Apple App Store in four weeks, solo, with AI-assisted engineering and a decade of knowing the scene.',
  outcome: 'Shipped to the Apple App Store in four weeks, solo: 95% first-pass logic accuracy and 100% Figma-to-deployed parity.',
  trigs: [
    // ---------- Problem (steps 1 to 4) ----------
    {
      id: 'buried-shows', step: 1, lane: 'product', source: S1,
      title: 'Local shows are buried',
      what: 'Independent event culture is losing to algorithmic feeds that bury chronological, hyper-local listings beneath engagement bait. Communities are scattered across group chats and noisy platforms.',
      why: 'The signal-to-noise ratio for finding a genuine local show had never been worse.',
    },
    {
      id: 'info-line', step: 2, lane: 'design', source: S1,
      title: 'An info line, rebuilt for a phone',
      what: 'Infolines is an homage to the 1990s telephone info lines of rave culture: clandestine, high-trust, noise-free. You called the line and got what you came for.',
      why: 'The original lines set the intent: no algorithm, no ads, just the information.',
    },
    {
      id: 'the-experiment', step: 3, lane: 'product', source: S1,
      title: 'One designer, no team',
      what: 'Building it doubled as an experiment: what is the ceiling for a single designer armed with AI and domain knowledge, with no engineering team, no agency and no shortcuts?',
      why: 'The idea had been brewing for over two years; the urgent question was how far one person could take it, live in production.',
    },
    {
      id: 'fixed-toolkit', step: 3, lane: 'engineering', source: S1,
      title: 'A fixed toolkit',
      what: 'Figma, VS Code, AI and a decade of knowing underground music scenes. No dev handoff, no sprint teams, no QA.',
      lock: { by: 'product', note: 'The experiment ruled out an engineering team, so the stack had to work for one person.' },
    },
    {
      id: 'business-stack', step: 4, lane: 'engineering', source: S2,
      title: 'Every stack choice is a business decision',
      what: 'Each technology was chosen for maximum reach, minimum overhead and zero reliance on a second engineer.',
    },

    // ---------- Bet (steps 5 to 8) ----------
    {
      id: 'two-sides', step: 5, lane: 'product', source: S1,
      title: 'Two sides, one network',
      what: 'A two-sided marketplace: simple publishing tools for independent promoters, and a curated, chronological, location-aware discovery feed for attendees.',
    },
    {
      id: 'inclusion', step: 6, lane: 'product', source: S2,
      title: 'Reach every phone from day one',
      what: 'Reaching iOS and Android users at the same time was treated as a market inclusion decision, so the platform would not split its audience by device.',
    },
    {
      id: 'expo', step: 6, lane: 'engineering', source: S2,
      title: 'Expo over two native codebases',
      what: 'One Expo and React Native codebase ships the attendee app to iOS and Android.',
      why: 'Building Swift and Kotlin in parallel as a solo developer would have been unsustainable.',
      lock: { by: 'product', note: 'Both platforms from day one, for market inclusion.' },
    },
    {
      id: 'no-install', step: 7, lane: 'design', source: S5,
      title: 'Promoters never install anything',
      what: 'A web-native dashboard lets a promoter list an event from any device, in any browser, and it reaches the attendee feed instantly.',
      why: 'Zero-friction broadcasting: no gatekeeping and no algorithm deciding who sees it.',
    },
    {
      id: 'vite', step: 7, lane: 'engineering', source: S2,
      title: 'Vite over Next.js for promoters',
      what: 'The promoter dashboard moved from the planned Next.js to Vite and React as a progressive web app, deployed on Vercel.',
      why: 'Early testing showed Next.js added routing overhead to a lightweight dashboard; Vite gave a leaner, faster build with lower cognitive load.',
    },
    {
      id: 'two-philosophies', step: 8, lane: 'design', source: S6,
      title: 'Two UX philosophies, one backend',
      what: 'The promoter and attendee experiences share a database and almost nothing else, on purpose.',
      why: 'A two-sided marketplace needs two completely different UX philosophies.',
    },
    {
      id: 'backbone', step: 8, lane: 'engineering', source: S2,
      title: 'One backbone',
      what: 'Supabase (Postgres, auth, real-time and storage) sits behind both apps, with Resend for email.',
    },

    // ---------- Build (steps 9 to 12) ----------
    {
      id: 'week-one', step: 9, lane: 'engineering', source: S4,
      title: 'Data flowing in week one',
      what: 'The Postgres backend was initialized, auth flows wired, and the dual-platform architecture defined. A first test event routed from the web dashboard into the mobile simulator.',
      evidence: 'End-to-end data flow confirmed in week one (March 2026), before any user-facing component was built.',
    },
    {
      id: 'ui-bottleneck', step: 10, lane: 'design', source: S3,
      title: 'Designs did not survive translation',
      what: 'Gemini Pro consistently failed to turn high-fidelity Figma designs into accurate front-end code. Screenshots produced broken layouts; descriptions produced generic components.',
      tradeoff: 'Hours went into back-and-forth without convergence.',
    },
    {
      id: 'gemini-logic', step: 10, lane: 'engineering', source: S3,
      title: 'Gemini Pro for the logic',
      what: 'Backend architecture, schema definition, auth flows, data modeling and state management all went through Gemini Pro in VS Code.',
      why: 'It worked well for structured, systems-level tasks with clear constraints.',
    },
    {
      id: 'design-contract', step: 11, lane: 'design', source: S3,
      title: 'The design is the contract',
      what: 'Figma screens go to Google AI Studio, used only as a Figma-to-code translator. Its layout-accurate code then goes to Gemini Pro, which wires logic against a known visual target.',
      why: 'Route the visual work through a different model instead of pushing Gemini harder: the AI respects a contract better than a description.',
      lock: { by: 'engineering', note: 'Gemini could build the engine but not the body, so the interface had to arrive as code it could wire.' },
    },
    {
      id: 'velocity', step: 11, lane: 'engineering', source: S4,
      title: 'Feature-complete in three weeks',
      what: 'The attendee feed, location filtering, promoter event creation and secure auth were built in parallel on both platforms while the Figma, AI Studio and Gemini loop ran continuously.',
      evidence: 'Feature-complete MVP at the end of week 3: both platforms working, auth live, events routing end to end.',
    },
    {
      id: 'deliverability', step: 12, lane: 'engineering', source: S4,
      title: 'Domain and email friction',
      what: 'Custom domain setup and Resend email triggered automated phishing flags, and DNS needed careful alignment so transactional email would not be blocked.',
      tradeoff: 'Significant time went into security and deliverability before the communication stack was clean.',
    },

    // ---------- Result (steps 13 to 16) ----------
    {
      id: 'decouple', step: 13, lane: 'product', source: S4,
      title: 'Decouple the releases',
      what: "Google Play's mandatory closed beta for new personal developer accounts (20 testers over a minimum period) capped Android. iOS validation went ahead on its own while the Android beta runs in parallel.",
      why: 'It was platform policy, not a code problem, so the blocker became a sequenced go-to-market instead of a stall.',
    },
    {
      id: 'testflight', step: 13, lane: 'engineering', source: S4,
      title: 'iOS goes first',
      what: "The Expo build was packaged, passed Apple's review and went to TestFlight; version 1 then shipped to the Apple App Store.",
      evidence: 'TestFlight approval on April 7, 2026.',
    },
    {
      id: 'parity', step: 14, lane: 'design', source: S6,
      title: 'Figma and production match',
      what: 'Deployed React Native components matched the Figma designs through the AI Studio bridge.',
      evidence: '100% Figma-to-deployed parity.',
    },
    {
      id: 'accuracy', step: 14, lane: 'engineering', source: S6,
      title: 'Logic right the first time',
      what: 'Backend and state management code from Gemini Pro was correct on first translation.',
      evidence: '95% first-pass logic accuracy.',
    },
    {
      id: 'richmond', step: 15, lane: 'product', source: S5,
      title: 'Richmond first',
      what: 'Anchor deeply in Richmond, VA, and build real density, trust and usage before expanding.',
      why: 'A platform with 200 active users in one city is more valuable than 2,000 passive installs spread across 20 cities.',
      tradeoff: 'Geographic expansion waits until one city has real density.',
    },
    {
      id: 'still-shipping', step: 16, lane: 'product', source: S4,
      title: 'Still shipping',
      what: 'The second version of the native app has rolled out, and the promoter web app is on version 4.',
      why: 'Once the foundation was in place and testing began, improvements could come quickly and progressively.',
    },
    {
      id: 'human-review', step: 16, lane: 'engineering', source: S6,
      title: 'Human review is not optional',
      what: 'Over long sessions the AI loses the thread of global state, and a fix in one component breaks another. The architect holds the view the model lacks.',
      why: 'AI raises the ceiling for what one technical person can ship; it does not lower the bar for technical knowledge.',
    },
  ],
};

export default pattern;
