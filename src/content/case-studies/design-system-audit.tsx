import type { CaseStudy } from '../types';

const caseStudy: CaseStudy = {
  id: 6,
  slug: "design-system-audit",
  title: "The Design System Audit",
  metric: "Design Systems · AI Context · Measurement",
  tags: ["Design Systems", "Design Tokens", "AI Context", "Benchmarking"],
  problem: "An audit of the design system three years on, and a controlled 90-session benchmark of what stale AI guidance was costing.",
  arc: { name: "Maturing the Campspot Ecosystem", part: 3, total: 3 },
  metrics: [
    { value: "54% → 95%", label: "First-pass design system adherence", description: "In a controlled 90-session benchmark, current guidance vs. corrected guidance." },
    { value: "-59%", label: "Input token spend", description: "In a controlled 90-session benchmark, corrected guidance vs. current guidance." },
    { value: "45% → 73%", label: "Color token adoption", description: "Measured in the component library over seven months." },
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
            The audit found the drift I expected. 116 of 124 color tokens matched between Figma and code; five had diverged in value and three were misspelled. Color token adoption in the component library had climbed from 45.3% to 73.2% over seven months. Spacing, font size, and radius sat at 0%, because no code tokens existed for them at all; Figma had 17 spacing and 8 radius variables with nothing on the other side to match.
          </p>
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
        </div>
      )
    },
    {
      title: "4. Correcting the guidance",
      body: (
        <div className="space-y-4 text-[#d4d4d4]">
          <p>
            In the controlled 90-session benchmark, correcting the guidance, matching token names to code and values to live Figma, took first-pass adherence from 53.9% to 94.8% and cut input token spend 59%. Zero invented names across thirty sessions. Twenty-three of thirty accepted on the first turn, against six. Those corrected files are now shipped in the plugin.
          </p>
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
