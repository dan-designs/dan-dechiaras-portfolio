---
title: "My AI guidance was making things worse. A 90-session benchmark showed how much."
date: "2026-12-08"
description: "I audited the design system before automating it and found the guidance file feeding every Claude session pointed at tokens that do not exist. Then I measured what that was costing, and what fixing it was worth."
author: "Dan Dechiara"
tags: "Design Systems, AI Context, Benchmarking"
---

I was about to build an automated sync between Figma, GitHub, and Claude. I
decided to audit the design system first, because I wanted a baseline I could
point at when someone asked whether the sync worked.

## What the audit found

Some of it was the drift I expected. 116 of 124 color tokens matched between
Figma and code; five had diverged in value and three were misspelled. Color
token adoption in the component library had climbed from 45.7% to 73.8% over
seven months. Spacing, font size, and radius sat at 0%, because no code tokens
existed for them at all.

Then it found something I did not expect. The guidance file my own Claude plugin
was feeding every session pointed at token names that do not exist in the
codebase. It had gone four months without an update. Every time someone asked
Claude for UI, Claude was handed a confident, authoritative, wrong reference.

## Sizing it instead of guessing

I built a controlled benchmark: ten real UI tasks, three setups, three repeats,
ninety fresh Claude Code sessions. Same prompts, same model, same tools. The only
variable was the guidance appended to the session:

- **Pre-Intro:** no design system guidance at all
- **MVP:** the guidance file the plugin had been shipping
- **V2:** corrected guidance, with token names matched to code and values to
  live Figma

A script scored every result against the published component selectors and the
defined code tokens. Token counts came from CLI-reported usage, not estimates.

## The stale guidance was worse than none

In the controlled 90-session benchmark, pointing Claude at names that do not
exist made it invent 131 of them, against 16 with no guidance at all. It then
burned 1.8 times the input tokens of an empty context trying to reconcile its own
fabrications. The thing I had built to keep output on-system was pushing it off.

## What correcting it was worth

In the same controlled 90-session benchmark, moving from the MVP guidance to the
corrected V2 guidance:

- took **first-pass design system adherence from 54.3% to 95.1%**, a gain of
  40.8 points
- cut **input token spend by 59.6%**
- produced **zero invented names** across thirty sessions
- had **23 of 30 sessions accepted on the first turn**, against 6 of 30

The corrected guidance is now what ships in the plugin.

A note on scope, because precision is the point: these results come from the
benchmark, not from production usage, and the token adoption figures were
measured in the component library only.

## What comes next

The sync is designed and not yet built: GitHub as the single source of truth,
Figma updated from the repository and proposing changes back through pull
requests, Claude's context generated from the repository instead of maintained by
hand, and a daily reconcile job. The audit is what makes that architecture
arguable instead of a guess.

The broader lesson is the one I keep coming back to. An AI system fed confident,
bad context does not fail quietly. It fails expensively, and it looks like it is
working the whole time. The only defense I trust is measuring it.

The full write-up, with the complete results table, is part three of a
three-part case study: [The Design System Audit](/work/design-system-audit).
