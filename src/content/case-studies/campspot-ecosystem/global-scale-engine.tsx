import type { CaseStudy } from '../../types';

const caseStudy: CaseStudy = {
  id: 1, 
  slug: "global-scale-engine",
  title: "The Global Scale Engine", 
  metric: "Systems Architecture • Product Strategy", 
  tags: ["Design Leadership", "Engineering Transformation", "International Expansion"],
  problem: "How I led a 4-phase design and engineering transformation to de-risk the business and unlock international expansion for Campspot.",
  solution: "Led a 4-phase design and engineering transformation to scale the platform globally.",
  process: "Placeholder process text for The Global Scale Engine.",
  impact: "Successfully de-risked the business and unlocked international expansion for Campspot.",
  imageUrl: "https://res.cloudinary.com/datad8tms/image/upload/v1773077944/Systems_Project_xswb3k.png",
  altText: "Campspot Design System Collage",
  ariaLabel: "Campspot Design System documentation and Storybook component library",
  ariaDescribedBy: "systems-desc",
  ariaDescription: "A collage showing color palettes, Storybook UI, and semantic token tables for light and dark modes.",
  figmaLink: "https://www.figma.com/deck/E3s2BTPOfnlb4mzKE41koU",
  content: [
    {
      title: "01. The Strategic Context",
      body: (
        <ul className="list-disc pl-5 space-y-2 text-[#d4d4d4]">
          <li><strong className="text-white">The Role:</strong> I served as the Design Leader overseeing the architectural overhaul and front-end refactor of our core product.</li>
          <li><strong className="text-white">The Team:</strong> 1 PM, 2 Architects, 2 Designers, 4 Engineers (Contract), 2 QAs (Contract).</li>
          <li><strong className="text-white">The Timeline:</strong> Brand Refresh Aug 2023 - Dec 2023, Design System & UI Kit Build: Nov 2023 - Dev 2024, FE Refactor(Dev): Jan 2025 - Sep 2026 (Cutover)</li>
          <li><strong className="text-white">The Mission:</strong> Execute a multi-year refresh and modernization effort to future-proof our CX while maintaining delivery of 0-to-1 and growth features. This is often referred to as "changing the engine while the plane is in the air." Our objective was to resolve years of technical and design debt to enable global market potential and secure public sector contracts.</li>
        </ul>
      )
    },
    {
      title: "2. Identifying the Opportunity",
      body: (
        <ul className="list-disc pl-5 space-y-2 text-[#d4d4d4]">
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
        <ul className="list-disc pl-5 space-y-2 text-[#d4d4d4]">
          <li><strong className="text-white">The Hypothesis:</strong> We believed that by moving to a <strong>token-based design system</strong> and a refactored front-end (Storybook/Chromium instance), we could standardize the experience and drastically reduce the time-to-market for new features and unblock i18n and public sector goals.</li>
          <li><strong className="text-white">Systemic Thinking:</strong> I led the creation of a comprehensive design system from the ground up, ensuring every component was WCAG 2.1 AA compliant and fully responsive.</li>
          <li><strong className="text-white">Simplifying the Journey:</strong> I structured the project into four distinct phases-Brand Refresh, Design System Creation, Front-End Refactor, and Final Cut-Over-to maintain business continuity without downtime.</li>
        </ul>
      )
    },
    {
      title: "4. Validation & Iteration",
      body: (
        <ul className="list-disc pl-5 space-y-2 text-[#d4d4d4]">
          <li><strong className="text-white">The Testing:</strong> We utilized <strong>Storybook</strong> for real-time component testing and accessibility audits to ensure our "engine" met international standards (EN 301 549).</li>
          <li><strong className="text-white">The Feedback:</strong> Early internal testing revealed that the transition to tokens required a major mental shift for the engineering team, leading me to create a dedicated onboarding process for the contract developers.</li>
          <li><strong className="text-white">The Pivot:</strong> We shifted from a traditional "big bang" launch to a <strong>parallel-run model</strong>, allowing us to test the new architecture in isolated environments before the final scheduled cut-over in September 2026.</li>
        </ul>
      )
    },
    {
      title: "5. Business Impact & Results",
      body: (
        <ul className="list-disc pl-5 space-y-2 text-[#d4d4d4]">
          <li><strong className="text-white">Primary Metric:</strong> <strong>~56% reduction</strong> in design-to-development handoff time.</li>
          <li><strong className="text-white">Secondary Metric:</strong> Improved QA consistency and <strong>50% projected increase</strong> in Engineering efficiency.</li>
          <li><strong className="text-white">Efficiency Metric:</strong> <strong>100% compliance</strong> with WCAG 2.1 AA and GDPR, removing legal blockers for international expansion.</li>
          <li><strong className="text-white">The Human Connection:</strong> This initiative transformed our internal culture from reactive "firefighting" to a proactive, system-first mindset that empowered the entire R&D org.</li>
        </ul>
      )
    },
    {
      title: "6. Retrospective & Leadership Growth",
      body: (
        <ul className="list-disc pl-5 space-y-2 text-[#d4d4d4]">
          <li><strong className="text-white">What Didn’t Go Well:</strong> Managing a high ratio of contract resources required more documentation overhead than initially anticipated, which slightly delayed the initial Phase 1 rollout.</li>
          <li><strong className="text-white">Next Steps:</strong> Following the September 2026 cut-over, my priority is to leverage this new architecture to launch a localized version of the platform specifically for the UK market.</li>
          <li><strong className="text-white">The Leadership Takeaway:</strong> This project proved my ability to sell a technical "under-the-hood" initiative to executive leadership by anchoring it to growth and risk mitigation rather than just aesthetics.</li>
        </ul>
      )
    },
    {
      title: "Act two: the audit, three years on.",
      unnumbered: true,
      body: (
        <div className="space-y-4 text-[#d4d4d4]">
            <p>
              I built that system to scale. What I did not anticipate was what would eventually be reading it.
            </p>
            <p>
              By late 2026 the design system lived in five hand-maintained copies. Figma, two SCSS files, a CSS file, and a LESS copy in the main app. Every path between them was manual. A single token change in Figma took thirteen steps to reach production, two of which were automated.
            </p>
            <p>
              I was about to build an automated sync between Figma, GitHub, and Claude. I decided to audit first, because I wanted a baseline I could point at when someone asked whether it worked.
            </p>
            <p>
              The audit found the drift I expected. 116 of 124 color tokens matched between Figma and code; five had diverged in value and three were misspelled. Color token adoption in the component library had climbed from 45.3% to 73.2% over seven months. Spacing, font size, and radius sat at 0%, because no code tokens existed for them at all; Figma had 17 spacing and 8 radius variables with nothing on the other side to match.
            </p>
            <p>
              Then it found something I did not expect.
            </p>
            <p>
              The guidance file my own Claude plugin was feeding every session pointed at token names that do not exist in the codebase. It had gone four months without an update. So every time a designer or engineer asked Claude for UI, Claude was being handed a confident, authoritative, wrong reference.
            </p>
            <p>
              I built a controlled benchmark to size it: ten real UI tasks, three setups, three repeats, ninety fresh Claude Code sessions. Same prompts, same model, same tools. The only variable was the appended guidance. A script scored every result against the published component selectors and the defined code tokens, and token counts came from CLI-reported usage rather than estimates.
            </p>
            <p>
              In the controlled 90-session benchmark, the current guidance was worse than no guidance at all.
            </p>
            <div className="overflow-x-auto border border-white/10 rounded-lg" tabIndex={0} role="region" aria-label="Benchmark results table">
              <table className="w-full min-w-[520px] border-collapse text-left">
                <caption className="text-left text-sm text-[#a3a3a3] p-4 border-b border-white/10">Results from a controlled 90-session benchmark: ten UI tasks, three setups, three repeats.</caption>
                <thead>
                  <tr className="border-b border-white/10 bg-[#1e1e1e]">
                    <th scope="col" className="font-mono text-[10px] tracking-widest uppercase text-[#a3a3a3] p-4 text-left">Measure</th>
                    <th scope="col" className="font-mono text-[10px] tracking-widest uppercase text-[#a3a3a3] p-4 text-right">None</th>
                    <th scope="col" className="font-mono text-[10px] tracking-widest uppercase text-[#a3a3a3] p-4 text-right">Current</th>
                    <th scope="col" className="font-mono text-[10px] tracking-widest uppercase text-[#a3a3a3] p-4 text-right">Corrected</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-white/10 last:border-0">
                    <th scope="row" className="p-4 text-sm font-medium text-[#f5f5f5] text-left">First-pass adherence</th>
                    <td className="p-4 text-sm text-[#d4d4d4] text-right">40.4%</td>
                    <td className="p-4 text-sm text-[#d4d4d4] text-right">53.9%</td>
                    <td className="p-4 text-sm font-bold text-accent text-right">94.8%</td>
                  </tr>
                  <tr className="border-b border-white/10 last:border-0">
                    <th scope="row" className="p-4 text-sm font-medium text-[#f5f5f5] text-left">Accepted first turn</th>
                    <td className="p-4 text-sm text-[#d4d4d4] text-right">0/30</td>
                    <td className="p-4 text-sm text-[#d4d4d4] text-right">6/30</td>
                    <td className="p-4 text-sm font-bold text-accent text-right">23/30</td>
                  </tr>
                  <tr className="border-b border-white/10 last:border-0">
                    <th scope="row" className="p-4 text-sm font-medium text-[#f5f5f5] text-left">Invented names</th>
                    <td className="p-4 text-sm text-[#d4d4d4] text-right">16</td>
                    <td className="p-4 text-sm text-[#d4d4d4] text-right">131</td>
                    <td className="p-4 text-sm font-bold text-accent text-right">0</td>
                  </tr>
                  <tr className="border-b border-white/10 last:border-0">
                    <th scope="row" className="p-4 text-sm font-medium text-[#f5f5f5] text-left">Input tokens</th>
                    <td className="p-4 text-sm text-[#d4d4d4] text-right">13.8M</td>
                    <td className="p-4 text-sm text-[#d4d4d4] text-right">24.5M</td>
                    <td className="p-4 text-sm font-bold text-accent text-right">10.2M</td>
                  </tr>
                  <tr className="border-b border-white/10 last:border-0">
                    <th scope="row" className="p-4 text-sm font-medium text-[#f5f5f5] text-left">Cost at list price</th>
                    <td className="p-4 text-sm text-[#d4d4d4] text-right">$29.25</td>
                    <td className="p-4 text-sm text-[#d4d4d4] text-right">$29.76</td>
                    <td className="p-4 text-sm font-bold text-accent text-right">$11.89</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p>
              Pointing Claude at names that do not exist made it invent 131 of them, then burn 1.8 times the input tokens of an empty context thrashing to reconcile its own fabrications. The thing I had built to reduce claudification was causing it.
            </p>
            <p>
              In the controlled 90-session benchmark, correcting the guidance, matching token names to code and values to live Figma, took first-pass adherence from 53.9% to 94.8% and cut input token spend 59%. Zero invented names across thirty sessions. Twenty-three of thirty accepted on the first turn, against six. Those corrected files are now shipped in the plugin.
            </p>
            <p>
              The lesson generalizes past this project. An AI system fed confident bad context does not fail quietly. It fails expensively, and it looks like it is working the whole time.
            </p>
            <p>
              The part that made this tractable at all is that the tokens were already there. A system built years earlier for a reason that no longer applies turned out to be the thing that made the new problem measurable.
            </p>
            <p>
              Designed and not yet built: GitHub as the single source of truth, Figma updated from the repo and proposing changes back through pull requests, Claude's context generated from the repo rather than hand-maintained, and a daily reconcile job. The audit is what makes that architecture arguable instead of a guess.
            </p>
        </div>
      )
    }
  ],
  metrics: [
    { label: "Velocity Delta", value: "-56%", description: "Reduction in design-to-development handoff time." },
    { label: "Accessibility", value: "100%", description: "Compliance with WCAG 2.1 AA and GDPR." },
    { label: "Engineering Efficiency", value: "+50%", description: "Projected increase in Engineering efficiency." }
  ],
  images: [
    { url: "https://picsum.photos/seed/engine/800/400?blur=2", caption: "The 'Engine' Diagram: 4-phase roadmap" },
    { url: "https://picsum.photos/seed/storybook/800/400?blur=2", caption: "System Architecture: Storybook instance alongside Figma Token library" },
    { url: "https://picsum.photos/seed/responsive/800/400?blur=2", caption: "Responsive Comparison: Before/After of a complex table" },
    { url: "https://picsum.photos/seed/a11y/800/400?blur=2", caption: "Accessibility Audit View: Component with accessibility annotations" }
  ]
};

export default caseStudy;
