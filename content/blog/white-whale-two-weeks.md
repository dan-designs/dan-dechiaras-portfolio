---
title: "My white whale was estimated at 12 to 18 months. It took two weeks."
date: "2026-10-30"
description: "Bulk utility metering was a feature I carried for years. When the chance came to build it, I bet on my agent pipeline and the design system underneath it. Here is how a 12 to 18 month estimate became two weeks of work."
metaDescription: "Bulk utility metering was a feature I carried for years. Here is how a 12 to 18 month estimate became two weeks of work."
author: "Dan Dechiara"
image: "https://images.unsplash.com/photo-1450045439515-ff27c2f2e6b1"
imageAlt: "A humpback whale's tail rising out of a deep blue ocean, water spraying off it, with clouds and mountains behind."
imageCredit: "Abigail Lynn"
imageCreditUrl: "https://unsplash.com/photos/humpback-whale-tail-breaching-ocean-9JrBiphz0e0"
tags: "AI Workflows, Design Systems, Product Delivery"
---

**Update, December 2026:** bulk utility metering shipped to customers in a late
November build.

A feature estimated at 12 to 18 months of work went from revival through QA in
12 days, built alongside everything else on my plate. It came with documentation
ready for marketing, sales, support, and engineering.

That feature was my white whale. This is the story of how it finally landed, and
why I think the way it landed matters more than the speed.

## A tale as old as product

Bulk utility metering was one of my first end-to-end 0-to-1 features after I
joined Campspot. The problem was obvious the moment you watched someone use the
product: park managers entering hundreds of utility readings, one at a time,
through a wizard built for beginners. Many of them kept a spreadsheet open on the
side because it was faster than our interface.

The solution was obvious too, and I designed it: a sheet-first, keyboard-first
grid with bulk paste and real-time validation. Six months of research and design
readied it for a development effort estimated at 12 months, because the data
tables it depended on did not exist yet. Across three years the work was active
for about 12 months in total, coming back in cycles before something with
greater business impact took its slot. That is the right call most of the time, and anyone who has worked in
product will recognize the pattern.

What I did with each cycle was keep advancing it. Every time I picked it back
up, I applied what I had learned that year: new patterns, new front-end
components, a sharper version of an implementation that was already far more
efficient than the wizard. Over time I became the one person holding all of its
context.

## The restart tax

The expensive part was never the design. It was starting again. Each revival
followed the same loop:

- pick up where we left off and recover the research
- redo the design against a year of product changes
- re-run testing and validation with internal and external users
- write the epics and tickets for engineering

Every pass through that loop cost weeks before anything new happened.

## What changed in 2026

Two things had been building in parallel.

The first was the design system. The token-based system and front-end refactor
from [The Global Scale Engine](/work/global-scale-engine) gave the product a
structured, named, documented set of components and patterns.

The second was **Expedition Guide**, my multi-agent pipeline of seven Claude Code
roles connected through MCP to Figma, Atlassian, Dovetail, Miro, and Pendo. I had
spent the year making the design system consumable by AI, so designers and
developers could move fast without policing hallucinated components and invented
patterns in a product that depends on operator trust.

Then the front-end refactor reached the utility metering pages. That was the
opening. I committed to building bulk metering alongside the migration in two
weeks. Given how complex the workflow is, that was a real risk, and it was also
the honest test of whether the systems work and the pipeline would hold up.

## How it ran

**Context first.** Through MCP, Expedition Guide pulled every earlier research
session from Dovetail and the usage signals from Pendo, filled the gaps between
them, and assembled one master document from years of scattered work. I started
from full context instead of spending weeks re-becoming the expert. Alongside
the pipeline I kept a separate chat as a thinking partner, a place to reason out
loud before handing work to the agents.

**Then every agent, in loops.** The work passed through all seven agents, and
the pipeline looped back to review itself as it went:

- The UX research, PM, and design agents ran competitive analysis, rebuilt the
  requirements, wrote Jira tickets with acceptance criteria, and kept asking
  questions until the feature had no gaps. The revalidation even surfaced
  improvements that made my existing design stronger.
- The design agent built standalone prototypes for testing, then worked directly
  on my Figma canvases, where I refined and edited before anything moved on.
- The frontend agent built from those canvases, and the code review and QA
  agents checked the result.
- The technical writer packaged the documentation for every team that needed it.

**The handoff that matters.** The chain from PM to research to design to
frontend is where most of the value lives, because each step inherits every
decision made before it. What keeps that chain on-system is plain markdown: a
`CLAUDE.md` and a `DESIGN.md` that tell every agent which components, tokens, and
patterns exist and how to use them. Without those files, each agent would make
its own guesses. With them, the output stays inside the design system from the
first prompt.

**People at the gates.** We reviewed before any code was written, then
iteratively until the UX, the UI, and the code were right. We stepped in by hand
wherever that was faster or cheaper than another agent pass.

**The clock.** Three days to revive the feature from years of scattered context.
Two days to improve it. Five days of dev time to implement it while migrating the
rest of utility metering from the old front end to the new one. Including QA, 12
days.

## What it proved

The bet paid off twice. Bulk utility metering finally made it through QA, and Expedition Guide showed it can do the job it is being built for, on a
complex, high-trust workflow, while other work kept moving.

AI was part of every step, but it is not the whole explanation. The 12 days
were possible because of years of groundwork: a design system with strong
patterns, documentation written so a model can use it, and agent structures
built with the right human checkpoints from end to end.

That is the lesson I am taking forward. I spent years future-proofing a feature
for a tool I did not know was coming. Strong patterns, systems, and
documentation are what let a designer turn that tool into results, and they
make designers one of the strongest assets a product team can have right now.

The full pipeline story is in the case study
[Expedition Guide AI](/work/expedition-guide-ai). The original feature work is in
[Bulk Utility Metering & Pro Workflows](/work/bulk-utility-metering).
