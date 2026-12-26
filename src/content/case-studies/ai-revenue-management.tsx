import type { CaseStudy } from '../types';

const caseStudy: CaseStudy = {
  id: 2, 
  slug: "ai-revenue-management",
  cardMetric: { value: "86%", label: "Upsell adoption", status: "pre-launch", bar: 86 },
  title: "AI-Driven Revenue Management", 
  metric: "Core Product • AI/ML UX • Education", 
  // TODO(dan): confirm RMS timeline. The page says "Since Apr 2024", "8 months Jan 2025 - Aug 2025" and "Two and a half years"
  timeframe: "Since Apr 2024",
  status: "Living product, V4 in build",
  statusShort: "Living",
  tags: ["AI", "Revenue Management", "Growth Strategy"],
  ai: true,
  summary: "Dynamic pricing for campground owners, built to show the why behind every AI suggestion.",
  categories: ["legible", "trust", "ai"],
  problem: "Owners were leaving real revenue on the table because their pricing wasn't smart enough, and the existing tools weren't built for campgrounds.",
  solution: "A dual-interface system with a 'Strategic Dashboard' for high-literacy managers and a 'Guided Action' flow for novice owners, focusing on Explainable AI.",
  process: "Conducted intensive usability sessions focused on 'Trust Benchmarks'. Pivoted from a purely automated system to a 'Human-in-the-Loop' model based on feedback.",
  impact: "70% projected adoption rate within the first 6 months of the beta. $0 external API costs by utilizing our proprietary ML model.",
  imageUrl: "/images/work/revenue-management.webp",
  altText: "A layered presentation of the Campspot Revenue Management dashboard. It includes an inventory grid for campsite management, performance charts showing occupancy and revenue impact, and the \"Campspot Compass\" AI side panel, which provides automated suggestions for adjusting base rates and stay lengths.",
  ariaLabel: "Campspot Revenue Management dashboard with AI-powered pricing suggestions.",
  ariaDescribedBy: "revenue-desc",
  ariaDescription: "Interface showing an inventory grid and the Campspot Compass AI panel for automated rate optimizations.",
  figmaLink: "https://www.figma.com/deck/OBQiUAlZSqj1ACnmfuwk6E",
  content: [
    {
      title: "1. The Strategic Context",
      body: (
        <div className="space-y-4 text-body">
          <p>Owners were not going to hand pricing over to software they did not understand. So I designed a system that shows its reasoning and leaves the final call with them. Upsell adoption among enterprise clients reached 86% pre-launch.</p>
          <ul className="list-disc pl-5 space-y-2 text-body">
            <li><strong className="text-ink">The Role:</strong> I acted as the Lead Product Strategist, bridging the gap between Data Science and the end-user.</li>
            <li><strong className="text-ink">The Team:</strong> 1 PM, 1 Product Designer, 2 Data Scientists, 2 Engineers, 1 QA.</li>
            <li><strong className="text-ink">The Timeline:</strong> 0-to-1 build over 8 months Jan 2025 - Aug 2025, moving from raw data models to a live, predictive feedback loop.</li>
            <li><strong className="text-ink">The Mission:</strong> To democratize sophisticated revenue management for campground owners, moving them from "gut-feeling" pricing to data-backed strategy.</li>
          </ul>
        </div>
      )
    },
    {
      title: "2. Identifying the Opportunity",
      body: (
        <ul className="list-disc pl-5 space-y-2 text-body">
          <li><strong className="text-ink">The "Silent" Problem:</strong> Our users were leaving significant revenue on the table due to static pricing, while external revenue management tools were too expensive and were built for hotels, not campgrounds, which have different setups and needs.</li>
          <li><strong className="text-ink">More Details:</strong> Market research showed that "Novice" users were intimidated by revenue management, while "Pro" users felt handcuffed by our existing system's lack of granular control.</li>
          <li><strong className="text-ink">The Gap:</strong> Most revenue management tools and competing AI features provide a "Price" without the "Why." I identified that building trust through Explainable AI was the only way to drive adoption in a risk-averse industry.</li>
          <li><strong className="text-ink">Selling the Vision:</strong> I pitched this as "The Revenue Co-Pilot," framing it as a tool that doesn't just change prices but educates the user on market trends to maximize ROI.</li>
        </ul>
      )
    },
    {
      title: "3. Solution & Execution",
      body: (
        <ul className="list-disc pl-5 space-y-2 text-body">
          <li><strong className="text-ink">The Hypothesis:</strong> If we visualize the expected return and the logic behind an AI suggestion, users will feel confident enough to automate their most critical business lever.</li>
          <li><strong className="text-ink">Systemic Thinking:</strong> I designed a dual-interface system: a "Strategic Dashboard" for high-literacy managers and a "Guided Action" flow for novice owners.</li>
          <li><strong className="text-ink">Simplifying the Journey:</strong> We focused on real-time feedback loops where every manual override helped the proprietary ML model learn the user's specific business goals.</li>
        </ul>
      )
    },
    {
      title: "4. Validation & Iteration",
      body: (
        <ul className="list-disc pl-5 space-y-2 text-body">
          <li><strong className="text-ink">The Testing:</strong> We conducted intensive usability sessions focused on "Trust Benchmarks," measuring how much information was required before a user felt safe clicking "Apply."</li>
          <li><strong className="text-ink">The Feedback:</strong> Users initially felt overwhelmed by the data density. I led a pivot to "Progressive Disclosure," hiding the math unless the user explicitly asked to see the "Why."</li>
          <li><strong className="text-ink">The Pivot:</strong> We shifted from a purely automated system to a "Human-in-the-Loop" model, allowing users to set guardrails that the AI had to respect.</li>
        </ul>
      )
    },
    {
      title: "5. Business Impact & Results",
      body: (
        <ul className="list-disc pl-5 space-y-2 text-body">
          <li><strong className="text-ink">Primary Metric:</strong> 86% upsell adoption rate among enterprise clients pre-launch.</li>
          <li><strong className="text-ink">Revenue Metric:</strong> Projected 3% booking fee revenue lift per reservation booked.</li>
          <li><strong className="text-ink">Efficiency Metric:</strong> $0 external API costs by utilizing our proprietary ML model instead of 3rd party services.</li>
          <li><strong className="text-ink">Reach:</strong> Roughly 700 properties opened revenue management in the last 90 days, and 981 over the last 12 months.</li>
          <li><strong className="text-ink">Secondary Metric:</strong> A significant increase in user confidence scores, with 85% of testers stating they felt "more in control" of their business.</li>
          <li><strong className="text-ink">The Human Connection:</strong> Owners went from dreading pricing to feeling in control of it, and a complex financial task became a competitive advantage.</li>
        </ul>
      )
    },
    {
      title: "6. Retrospective & Leadership Growth",
      body: (
        <div className="space-y-4 text-body">
          <ul className="list-disc pl-5 space-y-2 text-body">
            <li><strong className="text-ink">What Didn’t Go Well:</strong> The initial data visualizations were too academic. I had to learn to "speak hospitality" rather than "speak data science" to make the tool resonate.</li>
            <li><strong className="text-ink">Next Steps:</strong> Enhancing the ML model to include hyper-local event data (festivals, weather) to further refine predictive accuracy.</li>
            <li><strong className="text-ink">The Leadership Takeaway:</strong> I designed for trust before capability: show the reasoning, let owners set the guardrails, and leave the final call with them.</li>
          </ul>
          <p>Two and a half years of continuous ownership. V4 is in development.</p>
        </div>
      )
    }
  ],
  metrics: [
    { value: "86%", label: "Upsell adoption rate", status: "pre-launch", detail: "Among enterprise clients." },
    { value: "+3%", label: "Booking fee revenue lift", status: "projected", detail: "Per reservation booked." },
    { value: "981", label: "Properties that opened it", status: "measured", detail: "Properties that opened revenue management over the last 12 months; roughly 700 in the last 90 days." },
    { value: "$0", label: "External API costs", status: "measured", detail: "Utilized proprietary ML model instead of 3rd party services." }, // TODO(dan): confirm status
  ]
};

export default caseStudy;
