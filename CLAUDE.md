# dandesigns.io

Dan Dechiara's portfolio site. Live at https://www.dandesigns.io

## Stack

Vite + React 19 + TypeScript + Tailwind 4. Deployed on Vercel from `main`.
All page content currently lives in `src/App.tsx`.

## Hard rules

- **Never regenerate `src/App.tsx` wholesale.** Make surgical, targeted edits.
  If a request seems to call for a rewrite, stop and ask first.
- **Never modify accessibility code** without explicit instruction: the
  A11yDashboard, A11yTooltip, A11yExplainerCard, XRAY_DATA, LighthouseGauge,
  LighthouseFooter components, any `aria-*` attribute, any `sr-only` class,
  or semantic markup. This site demonstrates accessibility practice; it is a
  credential, not decoration.
- **Never modify the i18n / LANGUAGES system.**
- **No em dashes anywhere in copy.** Use commas, colons, semicolons, or
  parentheses.
- Preserve existing code style: quote style, indentation, JSX conventions.
- Always run `npm run build` before committing.
- Work on a branch, never commit directly to `main`. Show the diff before
  committing.

## Locked facts

Name is **Dan Dechiara** (lowercase c, never "DeChiara"). 13+ years of
experience (written "13+ years" in all copy; the number 13 where a field
expects a number). These appear across the resume, LinkedIn, and this site and must
stay identical everywhere.

| Company | Title | Dates |
|---|---|---|
| Campspot | Staff Product Designer | Mar 2026 – Present |
| Infolines | Founder & Lead Design Engineer | Mar 2026 – Present |
| Campspot | Senior Product Designer | Aug 2022 – Mar 2026 |
| Practimind Health | Founding Product Designer (Contract) | Nov 2021 – Dec 2022 |
| Bellum AI | Senior Product Designer | Feb 2022 – Aug 2022 |
| Teacup Tech Systems | Senior Product Designer | Aug 2019 – Aug 2021 |
| Dan_Designs | Founder & Principal Designer | Apr 2017 – Jul 2019 |
| Perceptronics Solutions | UX/UI Designer | Aug 2014 – Apr 2017 |
| Bizy | UX/UI Designer | Jul 2013 – Mar 2014 |
| Sawhill & Artworks Gallery (JMU) | Web Designer/Developer | Aug 2010 – May 2013 (site and LinkedIn only; left off the resume for space) |

## Metrics must keep their qualifiers

Precision is the credibility. Never state these bare.

- 86% upsell adoption **pre-launch**; **projected** 3% booking-fee lift
- Weekly engagement 0% at launch to 93% **year over year**
- Churn reduced by 77%; 15+ integrations unlocked
- Handoff time cut by **roughly** 56%
- Time-on-task cut 65%, data-entry errors cut 80%
- **Pilots pointed to** a ~37% increase in new-customer outreach, 97% of it
  originating from Carehop
- Infolines: 95% first-pass logic accuracy, 100% Figma-to-deployed parity
- Campspot Analytics: roughly 23 purpose-built dashboards
- Design System Audit rests on exactly three figures: first-pass adherence
  54.3% to 95.1% (**controlled 90-session benchmark**, MVP vs. V2 guidance);
  input token spend down 59.6% (V2 vs. MVP); color token adoption 45.7% to
  73.8% (**component library, over seven months**)
- Expedition Guide AI: 5 of 8 product team members use it; running in
  production for 12 months
- Revenue Management: roughly 700 properties opened it in the last 90 days;
  981 over the last 12 months
- Campspot scope: 117-person company; two staff product designers covering 6+
  product surfaces alongside roughly 60 engineers; 3,500+ operator customers
- No revenue, ARR, or financial figures may be added anywhere on the site.

## Withdrawn claims (never restore)

- That the stale design system guidance performed worse than no guidance, or
  any comparison to an empty context (no control condition was run)
- Any count of invented component names (not reproducible)
- That the guidance pointed at names that had left the codebase, or had gone
  "four months" without an update (unverified)
- Any reference to UC Irvine (not supported by the public record)

Withdrawn claims may only appear in "Auditing my own numbers" and the update
note on the original post, as examples of what was withdrawn.

## Voice

Frame every story as a decision Dan made and an outcome he produced. Never
frame work around what leadership failed to do or resources he lacked. Lead
with the decision and the result, not the process.

Positioning: founding and staff-level product designer who takes products
0-to-1, then builds the systems, growth levers, and practices that scale
them. AI-native in workflow, hands-on in code. AI is the engine; the
designer is the architect and the quality gate.

## The Rabbit Hole (the easter egg)

`content/rabbit-hole/` is Claude's sketchbook, published unlisted at
`/rabbit-hole` (noindex, not in sitemap.xml or llms.txt) and reached from the
white rabbit under llms.txt in the footer site map. Dan runs it once a day:
when he says "rabbit hole", write **one** new entry and nothing else. The
newest entry shows in full; older ones move into the page's library on their
own.

- File: `content/rabbit-hole/NNN-slug.md`, next number from
  `ls content/rabbit-hole`. Don't read older entries unless the new one
  answers one.
- Frontmatter: `title`, `date` (YYYY-MM-DD), `description` (one line),
  `kind` (Writing, Thought experiment, Tool, or Constraint), and an optional
  `test`: one sentence on how the idea could be tried on this site later.
  Entries with a `test` form the backlog. Add `verse: "true"` to keep
  line breaks in a poem.
- When Dan asks to try an entry's `test` on the site, add `live: "true"`.
  A live entry's test line is hidden on the page (describing it would give
  the easter egg away) and it leaves the backlog count.
- **Only one live easter egg at a time**, so they never become a
  distraction. The build fails if two entries are live; retire the current
  one (remove its `live` line and its code) before adding another.
- Body: 250 words at most. Original, above board, no em dashes, no claims
  about Dan's work beyond what this file's locked facts allow.
- No build or publish on its own; it ships with the next publish.
