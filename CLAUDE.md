# dandesigns.io

Dan Dechiara's portfolio, for recruiters, hiring managers, design leaders, and the AI agents that read `/llms.txt`. Live at https://www.dandesigns.io. **The repo is public.**

## Commands

Vite 6, React 19, TypeScript, Tailwind 4, one Vercel Function. Node 24 on Vercel (`engines`).

- `npm run dev`: port 3000, browser-rendered, not prerendered. Ask AI works here once `.env.local` has a key and `npm run build` has run once.
- `npm run build`: client and server bundles, then `scripts/prerender.mjs` writes every page. It does not type-check.
- `npm run lint`: `tsc --noEmit`. There is no ESLint.
- `npm test`: offline tests of `api/chat.ts` only. Nothing tests the UI, so check it in a browser.
- `npm run screen-check`: run after a build. Fails on em dashes, run-together words, vague link text, and wrong titles or structured data. Rewrites `reports/screen-check.md`, which is tracked.
- `npm run preview`: serves the build. Ask AI returns 404 here, and unknown URLs show Home instead of the 404 page.
- `npm run eval`: 91 cases against the real model, so it costs money. `npm run eval -- --only boundary` runs one kind.

## Where things live

- `src/content/`: shared copy and data (home, about, resume, metrics, categories, case studies). `content/blog/*.md` and `content/rabbit-hole/*.md` hold the posts; posts in `content/blog/drafts/` (create it if missing) show on the dev server only.
- `src/App.tsx`: the Classic shell and most Classic pages, plus parts the Lab imports (dialogs, video, `OptimizedImage`, all A11y and Lighthouse components). The other Classic pages are in `src/pages/`.
- `src/sequencer/`: the Lab. `patterns/` retells each case study; `data.ts` holds its years and guide lines. `src/lab/` picks the Lab variant and plays the boot.
- `src/mode.ts` and `src/places.ts`: switching modes, and keeping the reader's place.
- `src/router.tsx`: routes. `src/seo.ts`: titles, meta, structured data. `src/agentic.ts`: `llms.txt` and `ard.json`.
- `api/chat.ts`, `src/ask/`, `bot/`: Ask AI. README.md covers its design, checks, and environment variables.
- `.claude/`: preview servers and two skills Dan starts himself, `/lighthouse` and `/refresh-agent`. It is public on purpose, as a record of how the site is made.

## Classic and the Lab

- Same routes and content, two interfaces. Classic is the default and the only prerendered HTML, so crawlers and Ask AI learn from Classic alone. The Lab (beta) loads in the browser as its own chunk.
- Change shared copy in `src/content/`, never inside one mode's component. Then check both modes (`?mode=classic`, `?mode=lab`).
- Classic is styled with Tailwind classes in JSX. The Lab uses `.seq-*` classes in `src/sequencer/sequencer.css`; no rule there may reach Classic.
- Every section in `placesFor()` (`src/places.ts`) needs one matching `data-place` in each mode. A missing, extra, or repeated one fails the build.
- A new case study needs a file and an entry in `src/content/case-studies/`, a `cardMetric`, a summary of 110 characters or fewer, and a `META` entry in `src/sequencer/data.ts`. The limit is 10 and the site has 10. Renaming a case study section can fail the build, because pattern beats cite section titles. Case study files import `Link` from `src/navigation`, not `src/router` (circular import).

## Tokens and components

- Colors, fonts, and shadows are tokens in `@theme` (`src/index.css`). Use `text-ink`, `text-body`, `bg-surface`, `border-line` and so on, never hex values, `text-white`, or Tailwind's `neutral-*`: the Lab restyles shared components by remapping these tokens in `sequencer.css`, so a new color token needs a value in both files. The few hex values left in `App.tsx` are old; don't copy them.
- `--color-cat-*` marks work categories only, never state. Always pair it with `CategoryMark` and the category's name.
- Type: `heading-1` to `heading-5`, `body-*`, and `label-*` classes. Classic buttons and links: `Button` and `TextLink` from `src/components/ui.tsx`; custom controls use its `FOCUS_RING`.
- Numbers use the `Metric` type (`src/content/metrics.ts`) with an honest `status`; anything but `measured` gets a visible label.
- Animate with `m` from `motion/react`, never `motion`: `LazyMotion strict` throws.

## Accessibility: WCAG 2.2 AA, in both modes

- **Never modify accessibility code without explicit instruction:** A11yDashboard, A11yTooltip, A11yExplainerCard, XRAY_DATA, LighthouseGauge, LighthouseFooter, any `aria-*`, any `sr-only`, or semantic markup. It is a credential, not decoration. **Never modify the LANGUAGES / i18n system.**
- Everything works by keyboard with a visible focus style. Modal dialogs hold focus, close on Escape, and return focus to their opener. Each page has one `h1` with `tabIndex={-1}`, which takes focus after in-app navigation.
- With `prefers-reduced-motion`, nothing animates on its own and the finished state shows. Controls are at least 24px and never focused behind a floating button. Motion that starts by itself stops within five seconds. Dan's four deliberate exceptions, to leave as they are: the Ask AI button's glow; the holiday snow on Classic's home page (`src/snow/`), which is on by default, has an off switch in Settings, and starts off with reduced motion; the Christmas lights there (`src/lights/`), which start on Twinkle, stop with the arrows under the photo or the switch in Settings, and hold still with reduced motion; and the sand on Aidan's page (`src/aidan/`), which has a Pause button and, with reduced motion, holds still until a question is asked. Text contrast is at least 4.5:1, and color never carries meaning alone.
- In copy, this site and Dan's current practice are "WCAG 2.2 AA". Past work keeps the version it was built to (Campspot: 2.1 AA).

## Gotchas

- Merging or pushing to `main` publishes the site. `main` is unprotected and there is no CI beyond Vercel's preview build.
- Components render on the server first. Read `window`, storage, and cookies in effects, and format dates in UTC, or hydration breaks.
- `{' '}` between elements is deliberate: it keeps words apart for crawlers. Don't tidy it away.
- With the X-Ray on, Classic layouts switch at `lg` instead of `md` (`showA11y ? 'lg:...' : 'md:...'`). New Classic sections need both.
- Values kept in step by hand: `MODE_KEY` and the `index.html` script; `POWER_DOWN_MS` and `DURATION_MS` with `index.css`; `BOOT_MS` with `boot.css`.
- `src/data/lighthouse.json` is written by `npm run audit`, which tests the live site. Never edit it by hand.
- The repo sits in an iCloud-synced folder, which adds copies like `404 2.html` to `dist/` and `main 2` to `.git/`. Never commit one. If a build looks wrong, build again.
- `TODO(dan)` marks a fact Dan hasn't confirmed. Ask; never fill it in. Keep confidential detail out of comments too.

## Working rules

- Start from the latest `main`, on a new branch. One change per branch and PR. Plan before multi-file changes.
- Never commit, push, open a PR, or merge without Dan's approval. Show the diff first.
- Don't add features, dependencies, or refactors Dan didn't ask for. **Never regenerate `src/App.tsx`:** make targeted edits, and match the existing style.
- **Done means:** `lint`, `build`, `test`, and `screen-check` pass; the change is keyboard tested; and Dan has screenshots at 1440, 1024, and 390, in both modes if both changed. If Ask AI or copy it cites changed, run `eval` too.

## Copy and locked facts

- Always "Dan Dechiara" (lowercase c). Always "13+ years" (13 where a field needs a number). **No em dashes.** No revenue, ARR, or financial figures; "$0 external API costs" on Revenue Management is approved.
- Voice: lead with a decision Dan made and its result. Never frame work around what leadership failed to do or what he lacked. Positioning: founding and staff-level product designer who takes products 0-to-1, then builds the systems, growth levers, and practices that scale them. AI is the engine; the designer is the architect and the quality gate.
- Metrics keep their qualifiers, never bare:
  - Revenue Management: 86% upsell adoption **pre-launch**; **projected** 3% booking-fee lift; roughly 700 properties opened it in the last 90 days, 981 over the last 12 months.
  - Design System Audit, exactly three figures: first-pass adherence 54.3% to 95.1% (**controlled 90-session benchmark**, MVP vs. V2 guidance); input token spend down 59.6% (V2 vs. MVP); color token adoption 45.7% to 73.8% (**component library, over seven months**).
  - Campspot Analytics: weekly active engagement 0% at launch to 93% **year over year**; roughly 23 purpose-built dashboards. Churn reduced by 77%, 15+ integrations unlocked. Handoff time cut by **roughly** 56%. Time-on-task cut 65%, data-entry errors cut 80%. **Pilots pointed to** a ~37% increase in new-customer outreach, 97% of it from Carehop.
  - Expedition Guide AI: 5 of 8 product team members use it; in production for 12 months. Infolines: 95% first-pass logic accuracy, 100% Figma-to-deployed parity.
  - Campspot: 117 people; two staff product designers covering 6+ product surfaces alongside roughly 60 engineers; 3,500+ operator customers.
- Withdrawn, never restore: that stale guidance did worse than no guidance or an empty context; any count of invented component names; that guidance named things gone from the codebase, or went "four months" without an update; any UC Irvine reference. They may appear only in "Auditing my own numbers" and the original post's update note, as withdrawn.

| Company | Title | Dates (Dan's LinkedIn is the source of truth) |
|---|---|---|
| Campspot | Staff Product Designer | Mar 2026 – Present |
| Infolines | Founder & Lead Design Engineer | Mar 2026 – Present (not on LinkedIn) |
| Campspot | Senior Product Designer | Aug 2022 – Mar 2026 |
| Practimind Health | Founding Product Designer | Nov 2021 – Dec 2022 |
| Bellum | Senior Product Designer | Feb 2022 – Aug 2022 |
| Teacup Tech Systems | Senior Product Designer | Aug 2019 – Aug 2021 |
| Dan_Designs | Founder & Principal Designer | Apr 2017 – Jul 2019 |
| Perceptronics Solutions | UX/UI Designer | Aug 2014 – Apr 2017 |
| Bizy | User Interface Designer | Jul 2013 – Mar 2014 |
| Sawhill & Artworks Gallery (JMU) | Web Designer/Developer | Aug 2010 – May 2013 (site only) |

## The Rabbit Hole

When Dan says "rabbit hole", write **one** new `content/rabbit-hole/NNN-slug.md` (next number) and nothing else; it ships with the next publish. The page is unlisted: keep it out of the sitemap and `llms.txt`.

- 250 words at most, original, above board, no claims beyond the locked facts. Read older entries only to answer one.
- Frontmatter: `title`, `date` (YYYY-MM-DD), `description`, `kind` (Writing, Thought experiment, Tool, or Constraint); optional `test` (one sentence on trying the idea here) and `verse: "true"` (keeps line breaks).
- When Dan asks to try a `test`, add `live: "true"`. Two live entries fail the build, so first retire the current one: its `live` line and its code.
