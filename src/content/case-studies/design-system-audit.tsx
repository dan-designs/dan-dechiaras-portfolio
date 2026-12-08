import type { CaseStudy } from '../types';
import { BeforeAfterBars, ReductionBar, TrendLine } from '../../components/charts';

// Benchmark results: one source for both the stacked phone layout and the table
const BENCHMARK_CAPTION = "Results from a controlled 90-session benchmark: ten UI tasks, three setups, three repeats. Pre-Intro uses no design system guidance, MVP the guidance file the plugin had been shipping, and V2 the corrected guidance.";
const BENCHMARK_SETUPS = ["Pre-Intro", "MVP", "V2"];
const BENCHMARK_ROWS = [
  { measure: "First-pass adherence", description: "Share of generated UI that used the published component selectors and defined code tokens, scored by script. Higher is better.", values: ["40.4%", "54.3%", "95.1%"] },
  { measure: "Accepted first turn", description: "Sessions, out of 30 per setup, accepted on the first turn. Higher is better.", values: ["0/30", "6/30", "23/30"] },
  { measure: "Invented names", description: "Component and token names that do not exist in the codebase, counted across all 30 sessions. Lower is better.", values: ["16", "131", "0"] },
  { measure: "Input tokens", description: "Total input tokens across the 30 sessions, from CLI-reported usage. Lower is better.", values: ["13.8M", "24.5M", "10.2M"] },
  { measure: "Cost at list price", description: "Total cost of the 30 sessions at list price. Lower is better.", values: ["$29.25", "$29.76", "$11.89"] },
];

const caseStudy: CaseStudy = {
  id: 6,
  slug: "design-system-audit",
  title: "The Design System Audit",
  metric: "Design Systems · AI Context · Measurement",
  tags: ["Design Systems", "Design Tokens", "AI Context", "Benchmarking"],
  problem: "An audit of the design system three years on, and a controlled 90-session benchmark of what stale AI guidance was costing.",
  arc: { name: "Maturing the Campspot Ecosystem", part: 3, total: 3 },
  ariaLabel: "Chart: in a controlled 90-session benchmark, first-pass design system adherence rose from 54.3% with the MVP guidance to 95.1% with the V2 guidance, up 40.8 points.",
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
    { value: "54.3% → 95.1%", label: "First-pass design system adherence", description: "In a controlled 90-session benchmark, MVP guidance vs. V2 guidance." },
    { value: "-59.6%", label: "Input token spend", description: "In a controlled 90-session benchmark, V2 guidance vs. MVP guidance." },
    { value: "45.7% → 73.8%", label: "Color token adoption", description: "Measured in the component library over seven months." },
  ],
  content: [
    {
      title: "1. Five copies, thirteen steps",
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
        </div>
      )
    },
    {
      title: "2. What the audit found",
      body: (
        <div className="space-y-4 text-[#d4d4d4]">
          <p>
            The audit found the drift I expected. 116 of 124 color tokens matched between Figma and code; five had diverged in value and three were misspelled. Color token adoption in the component library had climbed from 45.7% to 73.8% over seven months. Spacing, font size, and radius sat at 0%, because no code tokens existed for them at all; Figma had 17 spacing and 8 radius variables with nothing on the other side to match.
          </p>
          <div className="border border-white/10 rounded-lg p-4 md:p-6">
            <TrendLine
              title="Color token adoption in the component library rose from 45.7% to 73.8% over seven months"
              desc="Color token adoption, measured in the component library at the start and end of a seven-month period: 45.7%, then 73.8%."
              heading="Color token adoption"
              note="Component library, seven months"
              points={[{ label: "Start", value: 45.7 }, { label: "Month 7", value: 73.8 }]}
            />
          </div>
          <p>
            Then it found something I did not expect.
          </p>
          <p>
            The guidance file my own Claude plugin was feeding every session pointed at token names that do not exist in the codebase. It had gone four months without an update. So every time a designer or engineer asked Claude for UI, Claude was being handed a confident, authoritative, wrong reference.
          </p>
        </div>
      )
    },
    {
      title: "3. Sizing it with a controlled benchmark",
      body: (
        <div className="space-y-4 text-[#d4d4d4]">
          <p>
            I built a controlled benchmark to size it: ten real UI tasks, three setups, three repeats, ninety fresh Claude Code sessions. Same prompts, same model, same tools. The only variable was the appended guidance. A script scored every result against the published component selectors and the defined code tokens, and token counts came from CLI-reported usage rather than estimates.
          </p>
          <p>
            In the controlled 90-session benchmark, the current guidance was worse than no guidance at all.
          </p>
          <figure className="border border-white/10 rounded-lg">
            <figcaption id="benchmark-caption" className="text-sm text-[#d4d4d4] p-4 border-b border-white/10">{BENCHMARK_CAPTION}</figcaption>
            {/* Phones and tablets: one card per measure, no sideways scrolling */}
            <ul aria-labelledby="benchmark-caption" className="lg:hidden divide-y divide-white/10">
              {BENCHMARK_ROWS.map(row => (
                <li key={row.measure} className="p-4">
                  <p className="text-sm font-medium text-[#f5f5f5]">{row.measure}</p>
                  <p className="mt-1 text-xs text-[#d4d4d4] leading-relaxed">{row.description}</p>
                  <dl className="mt-3 grid grid-cols-3 gap-2">
                    {BENCHMARK_SETUPS.map((setup, i) => (
                      <div key={setup} className={'rounded-md p-2 ' + (i === 2 ? 'bg-accent/10 border border-accent/30' : 'bg-[#1e1e1e] border border-transparent')}>
                        <dt className="font-mono text-xs uppercase tracking-wide text-[#d4d4d4]">{setup}</dt>
                        <dd className={'mt-1 text-sm ' + (i === 2 ? 'font-bold text-accent' : 'text-[#d4d4d4]')}>{row.values[i]}</dd>
                      </div>
                    ))}
                  </dl>
                </li>
              ))}
            </ul>
            {/* From lg up the case study column is wide enough for the full table */}
            <table aria-labelledby="benchmark-caption" className="hidden lg:table w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-white/10 bg-[#1e1e1e]">
                  <th scope="col" className="font-mono text-xs tracking-widest uppercase text-[#d4d4d4] p-4 text-left">Measure</th>
                  {BENCHMARK_SETUPS.map(setup => (
                    <th key={setup} scope="col" className="font-mono text-xs tracking-widest uppercase text-[#d4d4d4] p-4 text-right whitespace-nowrap">{setup}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {BENCHMARK_ROWS.map(row => (
                  <tr key={row.measure} className="border-b border-white/10 last:border-0">
                    <th scope="row" className="p-4 text-sm font-medium text-[#f5f5f5] text-left align-top">
                      {row.measure}
                      <span className="block mt-1 text-xs font-normal text-[#d4d4d4] leading-relaxed">{row.description}</span>
                    </th>
                    {row.values.map((value, i) => (
                      <td key={i} className={'p-4 text-sm text-right align-top ' + (i === 2 ? 'font-bold text-accent' : 'text-[#d4d4d4]')}>{value}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </figure>
          <p>
            Pointing Claude at names that do not exist made it invent 131 of them, then burn 1.8 times the input tokens of an empty context thrashing to reconcile its own fabrications. The thing I had built to reduce claudification was causing it.
          </p>
        </div>
      )
    },
    {
      title: "4. Correcting the guidance",
      body: (
        <div className="space-y-4 text-[#d4d4d4]">
          <p>
            In the controlled 90-session benchmark, correcting the guidance, matching token names to code and values to live Figma, took first-pass adherence from 54.3% to 95.1% and cut input token spend 59.6%. Zero invented names across thirty sessions. Twenty-three of thirty accepted on the first turn, against six. Those corrected files are now shipped in the plugin.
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
            The lesson generalizes past this project. An AI system fed confident bad context does not fail quietly. It fails expensively, and it looks like it is working the whole time.
          </p>
        </div>
      )
    },
    {
      title: "5. What the tokens made possible",
      body: (
        <div className="space-y-4 text-[#d4d4d4]">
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
