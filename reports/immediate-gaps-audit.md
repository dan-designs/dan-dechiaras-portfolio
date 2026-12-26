# Immediate gaps: audit (Checkpoint 1)

Branch `fix/immediate-gaps`, from `feat/classic-lab-beta`. No site code changed yet.
First `npm run screen-check`: **fail, 608 problems on 28 of 28 pages** (63 second job titles, 520 run-together words, 25 pages without JSON-LD).
Most of the 520 come from the header and footer, which repeat on every page.

## Still there

| Item | What the code does now |
|---|---|
| Titles | The logo cycles Design Engineer, Product Builder, Founding Designer, and its accessible name lists all three. Home's page title and social titles say "Product Designer". About's description says "founding and staff-level product designer". The hero's visible line says "product designer". |
| JSON-LD | `Person` on home, about and resume only. No `WebSite`, no `CreativeWork`. |
| Descriptions | All present and unique; 15 are over 155 characters. |
| llms.txt | Lists all 10 case studies and all 9 posts. The opening leads with Expedition Guide and benchmark detail and doesn't name Campspot, so it doesn't match the hero. |
| Run-together labels | "ShippedShipped", "LivingLiving", "DanPowered", "Dan DechiaraDan D", "HomeAbout", "BlogConnect", "ClassicLab", the footer's project list, stat values and their labels, chart text, and About's numbered lists. "ClassicLab" is from the new mode switch. |
| Stray links | "About EN 301 549" and "About W3C". |
| Lighthouse tiles | Desktop and mobile scores both come out as text with no labels between them. |
| Wave emoji | Read aloud in the hero heading. |
| "My Story" | A paragraph, not a heading. |
| Typos | "2 Engineers 1, QA" and "built to work hotels vs campgrounds" (revenue management); "Dev 2024" and "FE Refactor(Dev)" (Global Scale Engine). |
| `Revnue_Management` | A Cloudinary file name, not a file in this repo. |
| Metrics | Three shapes in use, none with a status. |
| Experience | No `type` or `outcome` fields. |
| Hero | Second button is "AI Workflows". It opens a pop-up that nothing else in Classic links to. |
| Language picker | Flags. It does have working code behind it (Google Translate); not tested live. |
| Lime dot | On whenever X-Ray is off, as an attention cue. It has no other meaning, so it goes under your rule. |

## Not there (likely the cached copy)

- "Read More" and "View Project" are plain text, not links. Each card already has one link, its title. The vague text is still what a screener reads.
- Home and Work both show 10 case studies, and llms.txt lists the same 10.
- The 54.3% to 95.1% block already sits inside the Design System Audit card, as its chart.
- No "Part 1 of 3" labels. Those three cards are already together and in order, under "Maturing the Campspot Ecosystem".
- No em dashes, skipped heading levels, missing h1s or images without an alt attribute.

## Dates that disagree with each other

- **Revenue management:** "Since Apr 2024", "8 months Jan 2025 - Aug 2025", "Two and a half years".
- **Global Scale Engine:** card says Aug 2023 to Jan 2025; the text has the refactor running Jan 2025 to a Sep 2026 cutover.
- **Design System Audit:** "Since Mar 2026", but the text describes "late 2026", and token adoption is measured over seven months.
- **Bulk Utility Metering:** "two-week sprint" and "12 days"; dated Oct 2026, released in a late November build.

## Where the brief and CLAUDE.md disagree

1. CLAUDE.md says never modify the language system; the brief replaces the flags. Proposed: change only what the picker displays.
2. CLAUDE.md's positioning line is "founding and staff-level product designer"; the brief wants one exact title. Proposed: the brief's title in every identity position.
3. The brief's hero facts say "13 years"; CLAUDE.md locks "13+ years". Proposed: "13+ years".
