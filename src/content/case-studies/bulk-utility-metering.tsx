import type { CaseStudy } from '../types';
import { Link } from '../../navigation';

const caseStudy: CaseStudy = {
  id: 4, 
  slug: "bulk-utility-metering",
  cardMetric: { value: "65%", label: "Time-on-task cut", status: "measured", bar: 65 },
  title: "Bulk Utility Metering & Pro Workflows", 
  metric: "Core Product • Optimization", 
  // TODO(dan): confirm dates. The page says Dec 2022 to late Nov 2026, "three years", "12 months of active design", "six months of research and design", "a two-week sprint" and "12 days"
  timeframe: "Oct 2026",
  status: "Shipped",
  statusShort: "Shipped",
  tags: ["Utility Metering", "Pro Workflows", "Feature Improvement"],
  summary: "A spreadsheet-like grid for pros who enter hundreds of utility readings a day.",
  categories: ["legible"],
  problem: "Early architecture relied on 'Wizards' that were great for beginners but a nightmare for pros who had to enter hundreds of utility readings daily.",
  solution: "A custom, high-density grid system that supported keyboard shortcuts, bulk-pasting, and real-time validation.",
  process: "Ran 'Speed Trials' against the old Wizard vs. the New Sheet UI. Added 'Bulk Error Highlighting' based on feedback.",
  impact: "65% reduction in time-on-task for monthly utility billing. 80% reduction in manual data entry errors.",
  videoUrl: "https://res.cloudinary.com/datad8tms/video/upload/v1796757882/Screen_Recording_2026-12-08_at_2.19.52_PM_hniuhi.mp4",
  altText: "A screen recording of Bulk Utility Metering in the rebuilt Campspot interface. A user sets a reading date and time, and the park's metered sites appear in one grid with their utility, meter status, last reading, and rate. New readings are typed straight into the grid and saved together. On the Billing & Invoicing tab, each site's usage change and total are calculated, and the charges are assigned to guest invoices in bulk.",
  ariaLabel: "Bulk utility metering: entering readings for multiple sites",
  ariaDescribedBy: "utility-desc",
  ariaDescription: "A screen recording showing a user set a reading date and time, enter new meter readings for several sites in one grid, save them together, then assign the calculated charges to guest invoices.",
  secondaryVideo: {
    url: "https://res.cloudinary.com/datad8tms/video/upload/v1773080160/Screen_Recording_2026-03-09_at_2.15.01_PM_oqvyxp.mov",
    ariaLabel: "The earlier version of the utility metering workflow, with manual entry and a bulk CSV import.",
    caption: "The earlier version of the workflow, recorded in March 2026, before the rebuild.",
    pausedSecret: "001-elegy-for-the-side-spreadsheet",
  },
  figmaLink: "https://www.figma.com/deck/uxi3oVr1gMolCYCF2bbJev",
  content: [
    {
      title: "1. The Strategic Context",
      body: (
        <div className="space-y-4 text-body">
          <p>I first scoped this in December 2022. It was estimated at over twelve months, which meant it never cleared the roadmap, and it sat. It was built in October 2026 in a two-week sprint and released in the late November build. Nothing about the problem got easier. The design system and the agent pipeline made it tractable, and I brought the opportunity to the COO and Head of Product myself rather than waiting for it to be prioritized. The scope, the risk, and the call were mine.</p>
          <ul className="list-disc pl-5 space-y-2 text-body">
            <li><strong className="text-white">The Role:</strong> I served as the design lead for our "Power User" tools.</li>
            <li><strong className="text-white">The Team:</strong> I worked with front-end engineers to implement high-performance, keyboard-first UI patterns.</li>
            <li><strong className="text-white">The Timeline:</strong> I carried this work across three years, with about 12 months of active design time. Six months of research and design readied it for a development effort estimated at 12 months, because the data tables it depended on did not exist yet. Each pause was a priority decision: other work carried more business impact at the time.</li>
            <li><strong className="text-white">The Mission:</strong> To eliminate the "Click-Tax" on repetitive, high-density professional workflows.</li>
          </ul>
        </div>
      )
    },
    {
      title: "2. Identifying the Opportunity",
      body: (
        <ul className="list-disc pl-5 space-y-2 text-body">
          <li><strong className="text-white">The "Silent" Problem:</strong> Our early architecture relied on "Wizards" that were great for beginners but a nightmare for pros who had to enter hundreds of utility readings daily.</li>
          <li><strong className="text-white">The Proof:</strong> User shadowing showed that park managers were literally keeping Excel sheets on the side because our UI was too slow to use directly.</li>
          <li><strong className="text-white">The Gap:</strong> The "Wizard" model forced a linear, one-by-one path. The "Pro" user needed a non-linear, Bulk-Entry environment.</li>
          <li><strong className="text-white">Selling the Vision:</strong> I pitched the "Sheet-First Paradigm," moving away from "hand-holding" and toward "professional efficiency."</li>
        </ul>
      )
    },
    {
      title: "3. Solution & Execution",
      body: (
        <ul className="list-disc pl-5 space-y-2 text-body">
          <li><strong className="text-white">The Hypothesis:</strong> If we provide a familiar, spreadsheet-like interface within the app, we can reduce time-on-task by over 50% and virtually eliminate "Excel Shadow-Work."</li>
          <li><strong className="text-white">Systemic Thinking:</strong> I designed a custom, high-density grid system that supported keyboard shortcuts, bulk-pasting, and real-time validation.</li>
          <li><strong className="text-white">Simplifying the Journey:</strong> I future-proofed the architecture to allow for Wild Energy IoT integration, where the "Sheet" would auto-populate via hardware.</li>
        </ul>
      )
    },
    {
      title: "4. Validation & Iteration",
      body: (
        <ul className="list-disc pl-5 space-y-2 text-body">
          <li><strong className="text-white">The Testing:</strong> We ran "Speed Trials" against the old Wizard vs. the New Sheet UI, measuring both speed and error rates in high-stress environments.</li>
          <li><strong className="text-white">The Feedback:</strong> Pros loved the speed but missed the "safety" of the wizard. I added "Bulk Error Highlighting" to show exactly which row had an issue without stopping the flow.</li>
          <li><strong className="text-white">The Pivot:</strong> We added a "Hardware Sync" toggle early in the UI to prepare users for the transition to automated metering.</li>
        </ul>
      )
    },
    {
      title: "5. Business Impact & Results",
      body: (
        <ul className="list-disc pl-5 space-y-2 text-body">
          <li><strong className="text-white">Primary Metric:</strong> 65% reduction in time-on-task for monthly utility billing.</li>
          <li><strong className="text-white">Efficiency Metric:</strong> 80% reduction in manual data entry errors through real-time validation.</li>
          <li><strong className="text-white">Secondary Metric:</strong> Significant increase in "NPS" from our highest-value, high-density park customers.</li>
          <li><strong className="text-white">The Human Connection:</strong> We gave park managers hours of their lives back, removing the most hated part of their monthly operational cycle.</li>
        </ul>
      )
    },
    {
      title: "6. Retrospective & Leadership Growth",
      body: (
        <ul className="list-disc pl-5 space-y-2 text-body">
          <li><strong className="text-white">What Didn’t Go Well:</strong> The "Keyboard-First" focus had a steep learning curve for our less technical users, requiring the addition of a "Hint Mode" toggle.</li>
          <li><strong className="text-white">Next Steps:</strong> Fully automating the sheet via the Wild Energy API to move from "Efficient Entry" to "Zero Entry."</li>
          <li><strong className="text-white">The Leadership Takeaway:</strong> This project proved that Senior Design isn't just about simplification; it's about providing the right level of complexity and power for the professional user.</li>
        </ul>
      )
    },
    {
      title: "7. Closing the Loop: Built in 12 Days",
      body: (
        <div className="space-y-4">
          <p>
            In 2026 the front-end refactor reached the utility metering pages, and I used that opening to build the feature I had designed years earlier. With <Link href="/work/expedition-guide-ai" className="text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm">Expedition Guide</Link>, my multi-agent pipeline, and the design system from <Link href="/work/global-scale-engine" className="text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm">The Global Scale Engine</Link> underneath it, the estimate stopped applying.
          </p>
          <ul className="list-disc pl-5 space-y-2 text-body">
            <li><strong className="text-white">Revived in 3 days:</strong> the pipeline recovered years of research from Dovetail and usage signals from Pendo into one source of truth.</li>
            <li><strong className="text-white">Improved in 2 days:</strong> revalidation surfaced refinements that made the original design stronger.</li>
            <li><strong className="text-white">Implemented in 5 days of dev time:</strong> built while migrating the rest of utility metering from the old front end to the new one.</li>
            <li><strong className="text-white">Shipped:</strong> 12 days in total, including QA, released to customers in a late November build.</li>
          </ul>
          <p>
            Development estimated at 12 months shipped in 12 days, counting the revival and QA. The years of groundwork are why: the design kept advancing every cycle, and the system underneath it was ready for agents to build from.
          </p>
        </div>
      )
    }
  ],
  metrics: [
    { value: "-65%", label: "Time-on-task", status: "measured", detail: "Reduction in time for monthly utility billing." }, // TODO(dan): confirm status, and which release it was measured on
    { value: "-80%", label: "Data entry errors", status: "measured", detail: "Reduction in errors through real-time validation." }, // TODO(dan): confirm status, and which release it was measured on
    { value: "Increased", label: "NPS", status: "measured", detail: "Significant increase from high-value customers." }, // TODO(dan): confirm status, and the score if it can be published
    { value: "12 days", label: "Build time", status: "measured", detail: "Revival to shipped, including QA, against a 12-month development estimate." },
  ]
};

export default caseStudy;
