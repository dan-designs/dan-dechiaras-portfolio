import type { CaseStudy } from '../types';
import { Link } from '../../navigation';

const caseStudy: CaseStudy = {
  id: 5,
  slug: "expedition-guide-ai",
  cardMetric: { value: 96, suffix: "%", label: "Product team adoption", bar: 96 },
  title: "Expedition Guide AI",
  metric: "Multi-Agent Systems · Design Engineering · AI Governance",
  tags: ["AI Workflows", "Multi-Agent Systems", "MCP", "Design Systems", "Adoption"],
  problem: "A multi-agent pipeline of seven specialized Claude Code roles, connected through MCP to the tools the team already works in.",
  arc: { name: "Maturing the Campspot Ecosystem", part: 2, total: 3 },
  imageUrl: "https://res.cloudinary.com/datad8tms/image/upload/v1777920710/Screenshot_2026-05-04_at_2.50.36_PM_byv8vw.png",
  altText: "The Expedition Guide AI repository open in VS Code: seven agent files from 1.pm.md to 7.tech-writer.md, command files such as sync-design-system.md and review-pr.md, a DESIGN.md color token reference in the editor, and a Claude Code panel.",
  metrics: [
    { value: "7", label: "Specialized agents", description: "Product management, UX research, design, frontend, code review, QA, and technical writing." },
    { value: "2", label: "Deployment tiers", description: "Full agent orchestration in the IDE, and a skills version with a far lower bar to entry." },
    { value: "96%", label: "Product team adoption", description: "Share of the product team using Expedition Guide." },
    { value: "61%", label: "Support team adoption", description: "Share of the support team using Expedition Guide." },
  ],
  content: [
    {
      title: "1. The problem with pointing AI at a codebase",
      body: (
        <div className="space-y-4 text-[#d4d4d4]">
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
        <div className="space-y-4 text-[#d4d4d4]">
          <p>
            I built Expedition Guide as a multi-agent pipeline running Claude Code sub-agents inside VS Code, with seven specialized roles: product management, UX research, design, frontend, code review, QA, and technical writing. Each one carries its own context, its own guardrails, and its own definition of done.
          </p>
          <p>
            The agents connect through MCP to the tools the team already works in: Figma for design, Atlassian for Jira and Confluence, Dovetail for research, Miro, and Pendo. That connection is what separates this from a prompt library. The agents read from where the work actually lives rather than from a description of where the work lives.
          </p>
          <p>
            I have been experimenting and utilizing the MCP workflow defined at my 9-5. I successfully implemented design-to-code and <a href="https://blog.bytebytego.com/p/figma-design-to-code-code-to-design?utm_campaign=post&utm_medium=web" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm">code-to-design workflows</a>, prepping the setup in a way that almost anyone can spin up an instance.
          </p>
          <p>
            [PLACEHOLDER: a concrete example of one task moving through the pipeline, start to finish. I am supplying this.]
          </p>
        </div>
      )
    },
    {
      title: "3. Two tiers, because adoption is a design problem",
      body: (
        <div className="space-y-4 text-[#d4d4d4]">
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
            Today 96% of the product team and 61% of the support team use it.
          </p>
          <p>
            Building both was the decision I would defend hardest. A tool only used by the people who could have built it themselves is not infrastructure. It is a personal workflow with extra steps.
          </p>
        </div>
      )
    },
    {
      title: "4. Governance before capability",
      body: (
        <div className="space-y-4 text-[#d4d4d4]">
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
      title: "5. What it does not solve",
      body: (
        <div className="space-y-4 text-[#d4d4d4]">
          <p>
            A pipeline is only as good as the context it carries, and context goes stale silently. I found that out the hard way when I audited this system a few months later and discovered the guidance file it was feeding every session had been pointing at token names that did not exist in our codebase for four months.
          </p>
          <p>
            That story is part three of this arc.
          </p>
          <p>
            <Link
              href="/work/design-system-audit"
              className="inline-flex items-center gap-2 text-accent font-mono text-sm font-bold hover:text-accent-dark underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm"
            >
              Read part three: The Design System Audit
            </Link>
          </p>
        </div>
      )
    }
  ]
};

export default caseStudy;
