import type { CaseStudy } from '../types';

const caseStudy: CaseStudy = {
  id: 1, 
  slug: "global-scale-engine",
  cardMetric: { value: "56%", label: "Handoff time cut, roughly", status: "measured", bar: 56 },
  arc: { name: "Maturing the Campspot Ecosystem" },
  title: "The Global Scale Engine", 
  metric: "Systems Architecture • Product Strategy", 
  // TODO(dan): confirm dates. The card ends Jan 2025 and says "Shipped in 4 phases"; the page runs the refactor to a Sep 2026 cutover. "Dev 2024" was read as Dec 2024
  timeframe: "Aug 2023 – Jan 2025",
  status: "Shipped in 4 phases",
  statusShort: "Shipped",
  tags: ["Design Leadership", "Engineering Transformation", "International Expansion"],
  summary: "The design system and front-end refactor I argued for before there was an AI case for either.",
  categories: ["infra"],
  problem: "The design system and front-end refactor I argued for before there was an AI case for either. When agent workflows became viable, we already had the machine-readable source of truth they build from.",
  solution: "Led a 4-phase design and engineering transformation to scale the platform globally.",
  process: "Placeholder process text for The Global Scale Engine.",
  impact: "Successfully de-risked the business and unlocked international expansion for Campspot.",
  imageUrl: "https://res.cloudinary.com/datad8tms/image/upload/v1773077944/Systems_Project_xswb3k.png",
  altText: "Three overlapping design system pages: accent colors named Glow, Glacial, Lilac, Bud, Sunset, Pollen, and Mint; a Storybook component list; and a table of Campspot semantic tokens for light and dark mode.",
  ariaLabel: "Campspot Design System documentation and Storybook component library",
  ariaDescribedBy: "systems-desc",
  ariaDescription: "A collage showing color palettes, Storybook UI, and semantic token tables for light and dark modes.",
  figmaLink: "https://www.figma.com/deck/E3s2BTPOfnlb4mzKE41koU",
  content: [
    {
      title: "01. The Strategic Context",
      body: (
        <ul className="list-disc pl-5 space-y-2 text-body">
          <li><strong className="text-white">The Role:</strong> I served as the Design Leader overseeing the architectural overhaul and front-end refactor of our core product.</li>
          <li><strong className="text-white">The Scale:</strong> Campspot is a 117-person company with 3,500+ operator customers. Two staff product designers cover 6+ product surfaces alongside roughly 60 engineers. The operator platform and internal tooling serve ~9,400 monthly users, and the consumer marketplace and per-park booking surfaces serve hundreds of thousands of travelers monthly.</li>
          <li><strong className="text-white">The Team:</strong> 1 PM, 2 Architects, 2 Designers, 4 Engineers (Contract), 2 QAs (Contract).</li>
          <li><strong className="text-white">The Timeline:</strong> Brand Refresh Aug 2023 - Dec 2023, Design System & UI Kit Build: Nov 2023 - Dec 2024, FE Refactor (Dev): Jan 2025 - Sep 2026 (Cutover)</li>
          <li><strong className="text-white">The Mission:</strong> Execute a multi-year refresh and modernization effort to future-proof our CX while maintaining delivery of 0-to-1 and growth features. This is often referred to as "changing the engine while the plane is in the air." Our objective was to resolve years of technical and design debt to enable global market potential and secure public sector contracts.</li>
        </ul>
      )
    },
    {
      title: "2. Identifying the Opportunity",
      body: (
        <ul className="list-disc pl-5 space-y-2 text-body">
          <li><strong className="text-white">The "Silent" Problem:</strong> While the company grew rapidly, we were operating with a fragmented UI and significant compliance gaps (WCAG 2.1 AA, GDPR) that created a legal liability and blocked our business goals.</li>
          <li><strong className="text-white">The Proof:</strong> I identified that our existing infrastructure was blocking us from migrating users into Campspot following a critical UK acquisition, while also preventing us from bidding on any major government contracts due to a lack of accessibility and responsiveness.</li>
          <li><strong className="text-white">The Gap:</strong> I discovered that the application’s lack of a unified design system and non-responsive codebase was slowing down feature delivery and creating a disjointed user experience across different regions.</li>
          <li><strong className="text-white">Selling the Vision:</strong> I pitched this as a <strong>"Global Scale Engine"</strong> to leadership, framing it not as a "reskin," but as a foundational necessity to de-risk the business and increase velocity across Design, Engineering, and QA.</li>
        </ul>
      )
    },
    {
      title: "3. The Solution & Execution",
      body: (
        <ul className="list-disc pl-5 space-y-2 text-body">
          <li><strong className="text-white">The Hypothesis:</strong> We believed that by moving to a <strong>token-based design system</strong> and a refactored front-end (Storybook/Chromium instance), we could standardize the experience and drastically reduce the time-to-market for new features and unblock i18n and public sector goals.</li>
          <li><strong className="text-white">Systemic Thinking:</strong> I led the creation of a comprehensive design system from the ground up, ensuring every component was WCAG 2.1 AA compliant and fully responsive.</li>
          <li><strong className="text-white">Simplifying the Journey:</strong> I structured the project into four distinct phases (Brand Refresh, Design System Creation, Front-End Refactor, and Final Cut-Over) to maintain business continuity without downtime.</li>
        </ul>
      )
    },
    {
      title: "4. Validation & Iteration",
      body: (
        <ul className="list-disc pl-5 space-y-2 text-body">
          <li><strong className="text-white">The Testing:</strong> We utilized <strong>Storybook</strong> for real-time component testing and accessibility audits to ensure our "engine" met international standards (EN 301 549).</li>
          <li><strong className="text-white">The Feedback:</strong> Early internal testing revealed that the transition to tokens required a major mental shift for the engineering team, leading me to create a dedicated onboarding process for the contract developers.</li>
          <li><strong className="text-white">The Pivot:</strong> We shifted from a traditional "big bang" launch to a <strong>parallel-run model</strong>, allowing us to test the new architecture in isolated environments before the final scheduled cut-over in September 2026.</li>
        </ul>
      )
    },
    {
      title: "5. Business Impact & Results",
      body: (
        <ul className="list-disc pl-5 space-y-2 text-body">
          <li><strong className="text-white">Primary Metric:</strong> <strong>~56% reduction</strong> in design-to-development handoff time.</li>
          <li><strong className="text-white">Secondary Metric:</strong> Improved QA consistency and <strong>50% projected increase</strong> in Engineering efficiency.</li>
          <li><strong className="text-white">Efficiency Metric:</strong> <strong>100% compliance</strong> with WCAG 2.1 AA and GDPR, removing legal blockers for international expansion.</li>
          <li><strong className="text-white">The Human Connection:</strong> This initiative transformed our internal culture from reactive "firefighting" to a system-first habit the whole R&D org now works from.</li>
        </ul>
      )
    },
    {
      title: "6. Retrospective & Leadership Growth",
      body: (
        <ul className="list-disc pl-5 space-y-2 text-body">
          <li><strong className="text-white">What Didn’t Go Well:</strong> Managing a high ratio of contract resources required more documentation overhead than initially anticipated, which slightly delayed the initial Phase 1 rollout.</li>
          <li><strong className="text-white">Next Steps:</strong> Following the September 2026 cut-over, my priority is to use this new architecture to launch a localized version of the platform specifically for the UK market.</li>
          <li><strong className="text-white">The Payoff Nobody Forecast:</strong> I argued for the design system and the front-end refactor before there was an AI case for either. The payoff arrived in a form nobody was forecasting: when agent workflows became viable, we already had a machine-readable source of truth for them to build from. Teams without one spent that year producing it.</li>
          <li><strong className="text-white">The Leadership Takeaway:</strong> This project proved my ability to sell a technical "under-the-hood" initiative to executive leadership by anchoring it to growth and risk mitigation rather than just aesthetics.</li>
        </ul>
      )
    }
  ],
  metrics: [
    { value: "-56%", label: "Handoff time, roughly", status: "measured", detail: "Reduction in design-to-development handoff time." }, // TODO(dan): confirm status (the copy says "roughly": measured or estimated?)
    { value: "100%", label: "Accessibility", status: "measured", detail: "Compliance with WCAG 2.1 AA and GDPR." }, // TODO(dan): confirm status, and who assessed it
    { value: "+50%", label: "Engineering efficiency", status: "projected", detail: "Projected increase in Engineering efficiency." },
  ],
  images: [
    { url: "https://picsum.photos/seed/engine/800/400?blur=2", caption: "The 'Engine' Diagram: 4-phase roadmap" },
    { url: "https://picsum.photos/seed/storybook/800/400?blur=2", caption: "System Architecture: Storybook instance alongside Figma Token library" },
    { url: "https://picsum.photos/seed/responsive/800/400?blur=2", caption: "Responsive Comparison: Before/After of a complex table" },
    { url: "https://picsum.photos/seed/a11y/800/400?blur=2", caption: "Accessibility Audit View: Component with accessibility annotations" }
  ]
};

export default caseStudy;
