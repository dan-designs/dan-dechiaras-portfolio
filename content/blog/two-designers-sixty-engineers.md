---
title: "Two designers, sixty engineers"
date: "2026-12-10"
description: "At Campspot, two staff product designers cover 6+ product surfaces alongside roughly 60 engineers. At that ratio, a design system and an agent pipeline are not nice-to-haves. They are the only way the surface area gets covered."
metaDescription: "At Campspot, two staff product designers cover 6+ product surfaces alongside roughly 60 engineers. A design system and an agent pipeline make it work."
author: "Dan Dechiara"
image: "/images/blog/two-designers-sixty-engineers.webp"
imageWidth: "1280"
imageHeight: "720"
imageAlt: "Black and white detail of a building facade made of repeating angled metal panels, each a folded triangular fin in a regular grid."
imageCredit: "Ricardo Gomez Angel"
imageCreditUrl: "https://unsplash.com/@rgaleriacom"
imageSource: "Unsplash"
imageSourceUrl: "https://unsplash.com/photos/grayscale-photo-of-frame-16wDDe4nSM0"
imageLicense: "Unsplash License"
imageLicenseUrl: "https://unsplash.com/license"
tags: "Design Systems, AI Workflows, Design Leadership"
---

Campspot is a 117-person company. Two of us are staff product designers. We
cover 6+ product surfaces alongside roughly 60 engineers: an operator platform
and internal tooling used by about 9,400 people a month, plus a consumer
marketplace and per-park booking surfaces serving hundreds of thousands of
travelers.

That ratio changes what design work is. Two people cannot be in every review,
every ticket, and every edge case across six surfaces. If design quality depends
on a designer being in the room, most rooms will not have one.

So the job becomes making design legible without us.

## The design system came first

I argued for the design system and the front-end refactor before there was an
AI case for either. The case at the time was consistency, accessibility, and
international expansion: a token-based system every surface could consume, and a
front end that could actually use it.

That system is now consumed by all six product surfaces. It is the reason an
engineer can build something that looks and behaves like Campspot without a
designer reviewing every pixel. Named, versioned decisions about color, type,
and space are design judgment written down in a form people and tools can check.

## Then it became the precondition

When agent workflows became viable, we already had a machine-readable source of
truth for them to build from. That turned out to be the whole difference. Point
a model at a codebase without one and you get UI that is plausible and wrong.
Point it at a maintained token system and documented components and it has
something real to be held to.

That is what made Expedition Guide possible: a pipeline of seven specialized
Claude Code roles, from product through QA and technical writing, connected
through MCP to Figma, Jira, Confluence, and Dovetail. It extends the reach of two
designers across sixty engineers' worth of output. It has been running in
production for 12 months, and 5 of 8 people on the product team use it.

## Two tiers, on purpose

I shipped it in two tiers: a full IDE version for people who live in a
repository, and a lighter skills version for everyone else. That decision
mattered more than any single agent.

A tool only usable by the people who could have built it themselves is not
infrastructure. At a ratio of two designers to sixty engineers, a tool that
only the designers can run does not cover anything new. The leverage comes from
the people who would never configure sub-agents in an IDE getting the same
guardrails anyway.

## What the ratio teaches

Small design teams are usually described as a constraint to work around. I
think of it as a forcing function. It made us write the system down, then made
the written-down system good enough for a model to read, then made the tooling
simple enough for the whole team to use.

Neither the design system nor the agent pipeline is a nice-to-have at this
ratio. They are how the surface area gets covered at all.
