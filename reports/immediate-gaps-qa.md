# Immediate gaps: final QA and open TODOs

Production build of `fix/immediate-gaps`, December 22, 2026. All checks ran on the local build, not the live site.

## Results

| Check | Result |
|---|---|
| Screen check | 0 problems in 29 files (first run: 608 problems) |
| Type check, build, unit tests | Clean; 10 of 10 tests pass |
| Ask AI test suite | 88 of 91 (96.7%; the bar is 90%). The three misses passed on three repeat runs each. One of them quoted the 56% handoff figure without "roughly" |
| Keyboard only: home, Work, a case study, About | Every stop reachable with a visible focus style |
| Reduced motion | No running animation on the pages checked |
| Width, on the pages checked | No sideways scroll at 320, 390, 768, 1280, 1440 or 1920px |
| Classic and Lab switching | 540 of 540 kept the reader's place |
| Accessibility scan, both modes, 8 pages | 3 known flags, listed below |

Lighthouse, Classic mode, one run each:

| Page | Mobile performance | Desktop performance | Accessibility, best practices, SEO |
|---|---|---|---|
| Home | 91 | 100 | 100 |
| Work | 96 | 100 | 100 |
| Revenue management | 97 | 100 | 100 |
| About | 100 | 100 | 100 |

## Known and not fixed

- The scan flags the phone logo ("Dan D" shown, full name announced) and two Lab job clips.
- With the keyboard, the floating Ask AI button sits over "Get in touch" in the footer, and over "EN 301 549 guide" on the home page at 1280 by 850.
- The A11Y X-Ray panel's "View Switch" note describes the old icons.

## Not verified

- A real phone, or a real screen reader.
- Search engine and social preview tools, which need the live site.

## TODO(dan), by page

### AI-Driven Revenue Management
- Timeline: "Since Apr 2024", "8 months Jan 2025 - Aug 2025", or "Two and a half years"?
- "$0" external API costs: is that measured?
- Lab beats: steps 4, 7 or 8, 9, 12

### The Global Scale Engine
- Dates: the card ends Jan 2025 as "Shipped in 4 phases"; the page runs to a Sep 2026 cutover. "Dev 2024" was read as Dec 2024: right?
- "56%, roughly": measured or estimated?
- "100%" WCAG 2.1 AA and GDPR compliance: measured, and by whom?
- Lab beat: step 8

### The Design System Audit
- Dates: the card starts Mar 2026; the page places the audit in late 2026, with token adoption over "the following seven months"
- A card image (the benchmark chart stands in)
- Lab beat: step 8

### Bulk Utility Metering
- Dates: Dec 2022 to Nov 2026, "three years", "a two-week sprint" and "12 days"
- "-65%", "-80%" and the NPS increase: measured, and on which release?

### The Integration Marketplace
- Order: it is said to have built momentum for the refactor, but starts four months after The Global Scale Engine does
- "77%" and "-60%": measured, and over what period?
- Lab beat: step 4

### Infolines
- Four weeks: to the App Store (card, intro) or to TestFlight on Apr 7, 2026 (Key Metrics, timeline)?
- "95%" and "100%": how were they counted?

### Reading Your Own Nervous System
- "1 to 3 weeks" is an expectation set for users: is "measured" the right status?
- Lab beats: steps 4, 15

### Calibrated Trust
- Lab beats: steps 7 or 8, 15

### Expedition Guide AI
- Lab beat: step 4

### About and Resume
- Type and one-line outcome for all ten roles
- One line on the work at Bellum AI, Dan_Designs, and Bizy
- Gaps: Jun 2013, Apr to Jul 2014, Sep to Oct 2021
- Which earlier roles involved AI, whether Reading Your Own Nervous System counts as AI, and which role Ask AI belongs under

### Home
- Pick a hero option (`reports/hero-copy-options.md`) and confirm its two new claims
