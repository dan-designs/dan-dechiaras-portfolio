import type { CaseStudy } from '../types';
import { BeforeAfterBars, ReductionBar, TrendLine } from '../../components/charts';

const caseStudy: CaseStudy = {
  id: 6,
  slug: "design-system-audit",
  title: "The Design System Audit",
  metric: "Design Systems · AI Context · Measurement",
  // TODO(dan): confirm dates. The card starts Mar 2026; the page places the audit in late 2026 and token adoption over "the following seven months"
  timeframe: "Since Mar 2026",
  status: "Living system",
  statusShort: "Living",
  tags: ["Design Systems", "Design Tokens", "AI Context", "Benchmarking"],
  ai: true,
  summary: "A controlled 90-session benchmark took first-pass design system adherence from 54.3% to 95.1%.",
  categories: ["infra", "ai"],
  problem: "A three-year-old design system had accumulated guidance nobody had re-tested. A controlled 90-session benchmark took first-pass adherence from 54.3% to 95.1% while cutting input token spend 59.6%.",
  arc: { name: "Maturing the Campspot Ecosystem" },
  ariaLabel: "Chart: in a controlled 90-session benchmark, first-pass design system adherence rose from 54.3% with the MVP guidance to 95.1% with the V2 guidance, up 40.8 points.",
  cardMetric: { value: "54.3% → 95.1%", label: "First-pass adherence", status: "measured", method: "Controlled 90-session benchmark, MVP vs. V2 guidance" },
  // TODO(dan): image. Until there is one, this chart is the card's picture
  cardVisual: (
    <BeforeAfterBars
      title="First-pass design system adherence rose from 54.3% to 95.1%, up 40.8 points"
      desc="In a controlled 90-session benchmark, MVP guidance vs. V2 guidance."
      before={{ label: "MVP guidance", value: 54.3 }}
      after={{ label: "V2 guidance", value: 95.1 }}
      delta={{ value: "+40.8", label: "points" }}
      trigger="inview"
      compact
    />
  ),
  heroVisual: (
    <BeforeAfterBars
      title="First-pass design system adherence rose from 54.3% to 95.1%, up 40.8 points, once the guidance was corrected"
      desc="In a controlled 90-session benchmark, first-pass adherence to the design system was 54.3% with the MVP guidance file and 95.1% with the corrected V2 guidance."
      heading="First-pass design system adherence"
      note="Controlled 90-session benchmark"
      before={{ label: "MVP guidance", value: 54.3 }}
      after={{ label: "V2 guidance", value: 95.1 }}
      delta={{ value: "+40.8", label: "points" }}
      trigger="mount"
    />
  ),
  metrics: [
    { value: "54.3% → 95.1%", label: "First-pass design system adherence", status: "measured", method: "In a controlled 90-session benchmark, MVP guidance vs. V2 guidance." },
    { value: "-59.6%", label: "Input token spend", status: "measured", method: "In a controlled 90-session benchmark, V2 guidance vs. MVP guidance." },
    { value: "45.7% → 73.8%", label: "Color token adoption", status: "measured", method: "Measured in the component library over seven months." },
  ],
  content: [
    {
      title: "1. Five copies, thirteen steps",
      body: (
        <div className="space-y-4 text-body">
          <p>
            A three-year-old design system had accumulated guidance nobody had re-tested. A controlled 90-session benchmark took first-pass adherence from 54.3% to 95.1% while cutting input token spend 59.6%. Color token adoption in the component library went from 45.7% to 73.8% over the following seven months.
          </p>
          <p>
            I built that system to scale. What I did not anticipate was what would eventually be reading it. Today it is consumed by all six Campspot product surfaces.
          </p>
          <p>
            By late 2026 the design system lived in five hand-maintained copies. Figma, two SCSS files, a CSS file, and a LESS copy in the main app. Every path between them was manual. A single token change in Figma took thirteen steps to reach production, two of which were automated.
          </p>
          <p>
            I was about to build an automated sync between Figma, GitHub, and Claude. I decided to audit first, because I wanted a baseline I could point at when someone asked whether it worked.
          </p>
        </div>
      )
    },
    {
      title: "2. What the audit found",
      body: (
        <div className="space-y-4 text-body">
          <p>
            The audit found the drift I expected. 116 of 124 color tokens matched between Figma and code; five had diverged in value and three were misspelled. Spacing, font size, and radius sat at 0%, because no code tokens existed for them at all; Figma had 17 spacing and 8 radius variables with nothing on the other side to match.
          </p>
          <p>
            Then it found something I did not expect.
          </p>
          <p>
            The guidance file my own Claude plugin was feeding every session had drifted from the codebase, and nobody had re-tested it. So every time a designer or engineer asked Claude for UI, Claude was being handed a confident, authoritative reference that no longer matched the system.
          </p>
        </div>
      )
    },
    {
      title: "3. Sizing it with a controlled benchmark",
      body: (
        <div className="space-y-4 text-body">
          <p>
            I built a controlled benchmark to size it: ten real UI tasks across ninety fresh Claude Code sessions. Same prompts, same model, same tools. The variable was the guidance, the MVP file the plugin had been shipping against a corrected V2. A script scored every result against the published component selectors and the defined code tokens, and token counts came from CLI-reported usage rather than estimates.
          </p>
          <p>
            Guidance that points at names the codebase no longer has does not fail loudly. The output still looks like it is working. The benchmark is what turned that suspicion into a number.
          </p>
        </div>
      )
    },
    {
      title: "4. Correcting the guidance",
      body: (
        <div className="space-y-4 text-body">
          <p>
            In the controlled 90-session benchmark, correcting the guidance, matching token names to code and values to live Figma, took first-pass adherence from 54.3% to 95.1% and cut input token spend 59.6%. Those corrected files are now shipped in the plugin.
          </p>
          <div className="border border-white/10 rounded-lg p-4 md:p-6">
            <ReductionBar
              title="The corrected V2 guidance cut input token spend 59.6% against the MVP guidance"
              desc="In a controlled 90-session benchmark, sessions given the corrected V2 guidance used 59.6% fewer input tokens than sessions given the MVP guidance."
              heading="Input token spend"
              note="Controlled 90-session benchmark"
              reduction={59.6}
              baselineLabel="MVP guidance"
              resultLabel="V2 guidance"
            />
          </div>
          <p>
            The lesson generalizes past this project. Context that is not re-tested drifts, and an AI system fed drifted context looks like it is working the whole time.
          </p>
        </div>
      )
    },
    {
      title: "5. What the tokens made possible",
      body: (
        <div className="space-y-4 text-body">
          <p>
            Color token adoption in the component library went from 45.7% to 73.8% over the following seven months.
          </p>
          <div className="border border-white/10 rounded-lg p-4 md:p-6">
            <TrendLine
              title="Color token adoption in the component library rose from 45.7% to 73.8% over the following seven months"
              desc="Color token adoption, measured in the component library at the start and end of the following seven months: 45.7%, then 73.8%."
              heading="Color token adoption"
              note="Component library, seven months"
              points={[{ label: "Start", value: 45.7 }, { label: "Month 7", value: 73.8 }]}
            />
          </div>
          <p>
            The part that made this tractable at all is that the tokens were already there. A system built years earlier for a reason that no longer applies turned out to be the thing that made the new problem measurable.
          </p>
          <p>
            Designed and not yet built: GitHub as the single source of truth, Figma updated from the repo and proposing changes back through pull requests, Claude's context generated from the repo rather than hand-maintained, and a daily reconcile job. The audit is what makes that architecture arguable instead of a guess.
          </p>
        </div>
      )
    }
  ]
};

export default caseStudy;
