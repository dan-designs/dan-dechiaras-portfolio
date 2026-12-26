import type { CaseStudy } from '../types';

const caseStudy: CaseStudy = {
  id: 3, 
  slug: "integration-marketplace",
  cardMetric: { value: "77%", label: "Churn reduced", status: "measured", bar: 77 },
  title: "The Integration Marketplace", 
  metric: "Growth Design • Platform Strategy", 
  // TODO(dan): confirm the order. The page says this work got momentum behind the front-end refactor, but it starts Dec 2023 and The Global Scale Engine starts Aug 2023
  timeframe: "Dec 2023 – May 2024",
  status: "Shipped",
  statusShort: "Shipped",
  tags: ["Marketplace", "Integrations", "Growth Strategy"],
  summary: "Parks were leaving over missing integrations, so I opened the platform up: churn reduced by 77%.",
  categories: ["infra"],
  problem: "Competitors offered more integrations, and parks were leaving for them: 97% of parks that left named a specific missing integration as the main reason.",
  solution: "A 'Marketplace & Middleware' strategy, focusing on high-volume connectors to double offerings in half the time.",
  process: "Created a 'Tiered Integration Framework'. Moved from a purely 'Internal Setup' to a 'Self-Service Install'.",
  impact: "97% 'Boomerang' rate-nearly all lost customers returned. 2x increase in total integration offerings compared to lead competitor.",
  imageUrl: "https://res.cloudinary.com/datad8tms/image/upload/v1773079971/IntegrationsHub_fi3bnp.png",
  altText: "A high-fidelity mockup of a laptop screen displaying the Campspot Integrations Hub. The interface highlights active third-party connections like Mailchimp and RemoteLock, alongside a marketplace section for discovering new app integrations such as Lattice and Rippling.",
  ariaLabel: "Campspot Integrations Hub interface on a laptop mockup.",
  ariaDescribedBy: "integrations-desc",
  ariaDescription: "High-fidelity view of the integrations marketplace featuring Mailchimp, RemoteLock, and other third-party connections.",
  figmaLink: "https://www.figma.com/deck/quMywYrtxPwtp2G2GeJnoO",
  content: [
    {
      title: "1. The Strategic Context",
      body: (
        <div className="space-y-4 text-body">
          <p>This started as a hackathon project I pitched and led. The goal was narrow: help operators see what integrations were available to them. It became something else. The build served as the internal case study that got momentum behind the front-end refactor, which became The Global Scale Engine.</p>
          <ul className="list-disc pl-5 space-y-2 text-body">
            <li><strong className="text-ink">The Role:</strong> I was the Platform Architect, responsible for transforming a closed system into an open ecosystem.</li>
            <li><strong className="text-ink">The Team:</strong> I collaborated with Product Management and External Partners to define the standards for our marketplace.</li>
            <li><strong className="text-ink">The Timeline:</strong> A fast-tracked, phased rollout designed to stem customer churn within two quarters.</li>
            <li><strong className="text-ink">The Mission:</strong> To scale our partner ecosystem and provide parks with the "plug-and-play" utility they were demanding.</li>
          </ul>
        </div>
      )
    },
    {
      title: "2. Identifying the Opportunity",
      body: (
        <ul className="list-disc pl-5 space-y-2 text-body">
          <li><strong className="text-ink">The "Silent" Problem:</strong> We were losing market share to competitors simply because they had more "logos" on their integration page, even if their core product was inferior.</li>
          <li><strong className="text-ink">The Proof:</strong> An analysis of churned accounts revealed that 97% of lost parks cited a specific missing integration as their primary reason for leaving.</li>
          <li><strong className="text-ink">The Gap:</strong> Our custom-build approach to integrations was a bottleneck. We were building slowly while the market was moving exponentially.</li>
          <li><strong className="text-ink">Selling the Vision:</strong> I pitched a "Marketplace & Middleware" strategy, focusing on high-volume connectors to double our offerings in half the time.</li>
        </ul>
      )
    },
    {
      title: "3. Solution & Execution",
      body: (
        <ul className="list-disc pl-5 space-y-2 text-body">
          <li><strong className="text-ink">The Hypothesis:</strong> By utilizing middleware and a standardized "App Store" UI, we could satisfy the majority of user requests while significantly reducing internal engineering strain.</li>
          <li><strong className="text-ink">Systemic Thinking:</strong> I created a "Tiered Integration Framework," using Effort + Return vs. Request Volume to decide between a direct build or a middleware connection.</li>
          <li><strong className="text-ink">Simplifying the Journey:</strong> I designed a self-service marketplace where users could discover, vet, and "Boomerang" back to our platform once their specific tool was supported.</li>
        </ul>
      )
    },
    {
      title: "4. Validation & Iteration",
      body: (
        <ul className="list-disc pl-5 space-y-2 text-body">
          <li><strong className="text-ink">The Testing:</strong> We launched a "Coming Soon" marketplace segment to track click-intent, using that data to prioritize which integrations to build next.</li>
          <li><strong className="text-ink">The Feedback:</strong> Partners found our initial API documentation too rigid. I led a redesign of the developer portal to lower the barrier to entry.</li>
          <li><strong className="text-ink">The Pivot:</strong> We moved from a purely "Internal Setup" to a "Self-Service Install," allowing parks to manage their own connections and reducing support tickets by 40%.</li>
        </ul>
      )
    },
    {
      title: "5. Business Impact & Results",
      body: (
        <ul className="list-disc pl-5 space-y-2 text-body">
          <li><strong className="text-ink">Primary Metric:</strong> Reduced churn by 77% by letting parks connect the third-party tools they already use.</li>
          <li><strong className="text-ink">Efficiency Metric:</strong> Unlocked 15+ new integrations, filling critical functional gaps.</li>
          <li><strong className="text-ink">Secondary Metric:</strong> 60% reduction in manual engineering hours per integration by utilizing the middleware strategy.</li>
          <li><strong className="text-ink">The Human Connection:</strong> We restored customer loyalty by listening to their operational needs and closing the "Utility Gap."</li>
        </ul>
      )
    },
    {
      title: "6. Retrospective & Leadership Growth",
      body: (
        <ul className="list-disc pl-5 space-y-2 text-body">
          <li><strong className="text-ink">What Didn’t Go Well:</strong> We underestimated the "Quality Control" needed for 3rd party middleware, which required a post-launch "Cleanup" phase for data consistency.</li>
          <li><strong className="text-ink">Next Steps:</strong> Opening the marketplace to 3rd party developers to create a truly decentralized "App Store" for the camping industry.</li>
          <li><strong className="text-ink">The Leadership Takeaway:</strong> I answered churn by opening the platform up rather than building every integration ourselves. Parks connect the tools they already use, and churn was reduced by 77%.</li>
        </ul>
      )
    }
  ],
  metrics: [
    { value: "77%", label: "Reduced churn", status: "measured", detail: "Churn reduction from letting parks connect the tools they already use." }, // TODO(dan): confirm status, and the period it covers
    { value: "15+", label: "Integration offerings", status: "measured", detail: "New integrations unlocked, filling functional gaps." },
    { value: "-60%", label: "Engineering hours", status: "measured", detail: "Reduction in manual engineering hours per integration." }, // TODO(dan): confirm status
  ]
};

export default caseStudy;
