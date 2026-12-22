import type { CaseStudy } from '../types';
import { Link } from '../../navigation';

const caseStudy: CaseStudy = {
  id: 5,
  slug: "expedition-guide-ai",
  cardMetric: { value: "5 of 8", label: "Product team members running it", status: "measured", bar: 63 },
  title: "Expedition Guide AI",
  metric: "Multi-Agent Systems · Design Engineering · AI Governance",
  timeframe: "Since Dec 2025",
  status: "Living system",
  statusShort: "Living",
  tags: ["AI Workflows", "Multi-Agent Systems", "MCP", "Design Systems", "Adoption"],
  ai: true,
  summary: "A pipeline of seven specialized Claude Code roles, connected through MCP to the tools the team already uses.",
  categories: ["ai"],
  problem: "A multi-agent pipeline of seven specialized Claude Code roles, connected through MCP to the tools the team already works in.",
  arc: { name: "Maturing the Campspot Ecosystem" },
  imageUrl: "https://res.cloudinary.com/datad8tms/image/upload/v1777920710/Screenshot_2026-05-04_at_2.50.36_PM_byv8vw.png",
  altText: "The Expedition Guide AI repository open in VS Code: seven agent files from 1.pm.md to 7.tech-writer.md, command files such as sync-design-system.md and review-pr.md, a DESIGN.md color token reference in the editor, and a Claude Code panel.",
  metrics: [
    { value: "7", label: "Specialized agents", status: "measured", detail: "Product management, UX research, design, frontend, code review, QA, and technical writing." },
    { value: "2", label: "Deployment tiers", status: "measured", detail: "Full agent orchestration in the IDE, and a skills version with a far lower bar to entry." },
    { value: "12 days", label: "Bulk utility metering, revival to shipped", status: "measured", detail: "Including QA and 5 days of dev time, against a 12-month development estimate." },
    { value: "5 of 8", label: "Product team adoption", status: "measured", detail: "Product team members using Expedition Guide." },
    { value: "12 months", label: "In production", status: "measured", detail: "Running in production for 12 months." },
    { value: "61%", label: "Support team adoption", status: "measured", detail: "Share of the support team using Expedition Guide." },
  ],
  content: [
    {
      title: "1. The problem with pointing AI at a codebase",
      body: (
        <div className="space-y-4 text-body">
          <p>
            A design system is only useful to an AI tool if the tool knows it exists. Point a model at a repository and ask for UI and it will produce something plausible and wrong: invented component names, hard-coded colors, patterns that look like yours from a distance. The output is confident, which is what makes it expensive.
          </p>
          <p>
            The fix is not a better prompt. It is context, structured and maintained, and roles that know what they are responsible for.
          </p>
        </div>
      )
    },
    {
      title: "2. Building a product team out of agents",
      body: (
        <div className="space-y-4 text-body">
          <p>
            I built Expedition Guide as a multi-agent pipeline running Claude Code sub-agents inside VS Code, with seven specialized roles: product management, UX research, design, frontend, code review, QA, and technical writing. Each one carries its own context, its own guardrails, and its own definition of done.
          </p>
          <p>
            The agents connect through MCP to the tools the team already works in: Figma for design, Atlassian for Jira and Confluence, Dovetail for research, Miro, and Pendo. That connection is what separates this from a prompt library. The agents read from where the work actually lives rather than from a description of where the work lives.
          </p>
          <p>
            I have been experimenting with and utilizing the MCP workflow defined at my 9-5. I successfully implemented design-to-code and <a href="https://blog.bytebytego.com/p/figma-design-to-code-code-to-design?utm_campaign=post&utm_medium=web" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm">code-to-design workflows</a>, prepping the setup in a way that almost anyone can spin up an instance.
          </p>
          <p>
            The proof I trust most is a feature I had carried for years. Bulk utility metering, the sheet-first workflow from <Link href="/work/bulk-utility-metering" className="text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm">Bulk Utility Metering &amp; Pro Workflows</Link>, was one of my first end-to-end 0-to-1 builds at Campspot. Every cycle I picked it back up, sharpened it with new patterns and components, and advanced the case for it. Six months of research and design had readied it for a development effort estimated at 12 months.
          </p>
          <p>
            When the front-end refactor reached the utility metering pages, I committed to building it alongside the migration in two weeks, and made it the test of whether Expedition Guide and the systems work underneath it would hold up on a complex workflow that operators depend on.
          </p>
          <p>
            Every restart used to begin the same way: recover the research, redo the design against a year of product changes, re-run validation with internal and external users, then write the epics and tickets. Expedition Guide compressed that loop. Through MCP, it pulled every earlier research session from Dovetail and the usage signals from Pendo into one source of truth, so I started from full context instead of re-becoming the expert.
          </p>
          <p>
            From there the work ran through all seven agents, looping back to review itself as it went. The PM, UX research, and design agents ran competitive analysis, rebuilt the requirements, wrote Jira tickets with acceptance criteria, and asked questions until the feature had no gaps; the revalidation even surfaced improvements that made the design stronger. The design agent built standalone prototypes for testing, then worked directly on my Figma canvases, where I refined the design before any code was written. The frontend agent built from those canvases, the code review and QA agents checked the result, and the technical writer packaged documentation for marketing, sales, support, and engineering.
          </p>
          <p>
            The handoff that matters most runs from PM to research to design to frontend, because each step inherits every decision made before it. What keeps that chain on-system is plain markdown: a CLAUDE.md and a DESIGN.md that tell every agent which components, tokens, and patterns exist. That is the design system from <Link href="/work/global-scale-engine" className="text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm">The Global Scale Engine</Link>, made legible to a model. People reviewed before any code was written, then iteratively until the UX, UI, and code were right, stepping in by hand wherever that was faster or cheaper than another agent pass.
          </p>
          <p>
            The feature was revived in 3 days, improved in 2, and implemented in 5 days of dev time while the rest of utility metering moved to the new front end. Including QA, it took 12 days, and it shipped to customers in a late November build, with documentation ready for every team that needed it. Development alone had been estimated at 12 months.
          </p>
        </div>
      )
    },
    {
      title: "3. Two tiers, because adoption is a design problem",
      body: (
        <div className="space-y-4 text-body">
          <p>
            The first version was built for engineers and designers who live in an IDE. It is the more capable one: full agent orchestration, direct repository access, design-to-code and code-to-design both working through the Figma and Claude Code MCP connection.
          </p>
          <p>
            That version also has an adoption ceiling. Asking an account manager or a support lead to configure sub-agents in VS Code is asking them to become someone else first.
          </p>
          <p>
            So I translated it into a set of skills. Same context, same guardrails, far lower bar to entry. A support team member gets the value without the setup.
          </p>
          <p>
            Today 5 of 8 people on the product team use it, along with 61% of the support team. It has been running in production for 12 months.
          </p>
          <p>
            Building both was the decision I would defend hardest. A tool only used by the people who could have built it themselves is not infrastructure. It is a personal workflow with extra steps.
          </p>
        </div>
      )
    },
    {
      title: "4. Adoption was not automatic",
      body: (
        <div className="space-y-4 text-body">
          <p>
            Adoption was not automatic. One product manager preferred their own documentation style and did not want an agent writing in a voice that was not theirs. Rather than push the tool, I worked with them to train their PM agent on their own writing conventions. They adopted it and have been using it since. The lesson generalized: shipping the pipeline in two tiers, a full IDE version and a lighter skills version, was the same principle applied structurally. A tool only usable by people who could have built it themselves is not infrastructure.
          </p>
          <p>
            Keeping it running is its own discipline. Model releases change how MCP connections behave and how auth between tools works, so every release is a triage window. I rebuild the affected path rather than wait for it to surface as a broken handoff.
          </p>
        </div>
      )
    },
    {
      title: "5. Governance before capability",
      body: (
        <div className="space-y-4 text-body">
          <p>
            Everything here runs under explicit approval. Sign-off from the Head of Security, the C-suite, and leadership before any prompt touches proprietary data, and before any AI-generated code reaches a production environment.
          </p>
          <p>
            I built it template-first for the same reason. Any coworker can configure and spin up their own instance, which means the pattern spreads without me becoming a bottleneck or a single point of failure.
          </p>
          <p>
            It is spreading. Expedition Guide is now being added into Bug Wrangler, a similar, developer-focused tool created by a coworker.
          </p>
        </div>
      )
    },
    {
      title: "6. What it does not solve",
      body: (
        <div className="space-y-4 text-body">
          <p>
            A pipeline is only as good as the context it carries, and context goes stale silently. I found that out the hard way when I audited this system later and found the guidance file it was feeding every session had drifted from the codebase.
          </p>
          <p>
            That story is The Design System Audit.
          </p>
          <p>
            <Link
              href="/work/design-system-audit"
              className="inline-flex items-center gap-2 text-accent font-mono text-sm font-bold hover:text-accent-dark underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm"
            >
              Read The Design System Audit
            </Link>
          </p>
        </div>
      )
    }
  ]
};

export default caseStudy;
