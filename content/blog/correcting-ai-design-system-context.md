---
title: "From 54.3% to 95.1%: what correcting our AI's design system context was worth"
date: "2026-12-08"
description: "I audited the design system before automating it, caught the context feeding every Claude session drifting from the codebase, and fixed it. In a controlled 90-session benchmark, first-pass adherence went from 54.3% to 95.1% and input token spend fell 59.6%."
author: "Dan Dechiara"
image: "https://images.unsplash.com/photo-1758873263563-5ba4aa330799"
imageAlt: "Two hands reading a digital caliper as it measures a metal part on a workbench."
imageCredit: "Hans Westbeek"
imageCreditUrl: "https://unsplash.com/photos/hands-using-a-digital-caliper-to-measure-metal-part-_luiFaaZU6k"
tags: "Design Systems, AI Context, Benchmarking"
---

In a controlled 90-session benchmark, correcting the design system guidance that
Claude reads took first-pass adherence from **54.3% to 95.1%**, cut input token
spend by **59.6%**, and brought invented component and token names to **zero**.
The corrected guidance now ships in the plugin our team uses every day.

Here is how I found the problem, and why I measured it before fixing it.

## Audit first, automate second

I was about to build an automated sync between Figma, GitHub, and Claude. Before
writing any of it, I decided to audit the design system, because I wanted a
baseline I could point at when someone asked whether the sync worked.

Most of what the audit found was healthy. 116 of 124 color tokens matched
between Figma and code. Color token adoption in the component library had
climbed from 45.7% to 73.8% over seven months. The gaps were specific and
fixable: five tokens had diverged in value, three were misspelled, and spacing,
font size, and radius had no code tokens yet.

## The finding that mattered

The guidance file my Claude plugin feeds every session had drifted. It was
written for the first version of the plugin, and in the four months since, the
token names it pointed at had stopped matching the codebase. Every session was
being handed a confident reference that no longer described the system.

Drift like that is invisible from the inside. The output still looks like it is
working. So rather than patch the file and move on, I sized the problem.

## Measuring it

I built a controlled benchmark: ten real UI tasks, three setups, three repeats,
ninety fresh Claude Code sessions. Same prompts, same model, same tools. The only
variable was the guidance appended to the session:

- **Pre-Intro:** no design system guidance at all
- **MVP:** the guidance file the plugin had been shipping
- **V2:** my corrected guidance, with token names matched to code and values to
  live Figma

A script scored every result against the published component selectors and the
defined code tokens. Token counts came from CLI-reported usage, not estimates.

The benchmark confirmed why the fix was urgent. With the drifted MVP file,
Claude invented 131 names that do not exist, against 16 with no guidance at all,
and spent 1.8 times the input tokens of an empty context trying to reconcile
them. Stale context was not neutral; it was actively costly.

## What the correction delivered

In the same controlled 90-session benchmark, moving from the MVP guidance to the
corrected V2 guidance:

- took **first-pass design system adherence from 54.3% to 95.1%**, a gain of
  40.8 points
- cut **input token spend by 59.6%**
- produced **zero invented names** across thirty sessions
- had **23 of 30 sessions accepted on the first turn**, against 6 of 30

That is the version shipping today. A note on scope, because precision is the
point: these are benchmark results, not production measurements, and the token
adoption figures come from the component library only.

## What comes next

Correcting the file fixed today's drift. The sync is how I intend to prevent the
next one, and it is designed, not yet built: GitHub as the single source of
truth, Figma updated from the repository and proposing changes back through pull
requests, Claude's context generated from the repository instead of maintained by
hand, and a daily reconcile job. The benchmark gives me the baseline to prove it
works.

The lesson I am taking forward: AI context is part of the design system, and it
needs the same maintenance and measurement as everything else in it.

The full write-up, with the complete results table, is part three of a
three-part case study: [The Design System Audit](/work/design-system-audit).
