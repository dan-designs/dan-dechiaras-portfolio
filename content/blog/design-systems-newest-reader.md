---
title: "My design system's newest reader is an AI model"
date: "2026-10-14"
description: "The Campspot front-end refactor cut over in September. The token system underneath it turned out to be the foundation for something I had not planned: a team of AI agents that design and build against it."
metaDescription: "The token system under the Campspot front-end refactor turned out to be the foundation for a team of AI agents that design and build against it."
author: "Dan Dechiara"
image: "https://images.unsplash.com/photo-1566341013475-5a3244e59e1d"
imageAlt: "A brass pocket compass resting open on a printed world map."
imageCredit: "Denise Jans"
imageCreditUrl: "https://unsplash.com/photos/round-brass-colored-compass-on-map-IJy2ZUex0-Y"
tags: "AI Workflows, Design Systems, MCP"
---

In September, Campspot cut over to the refactored front end. That closed out a
multi-year effort I led: a brand refresh, a token-based design system built from
the ground up, and a front-end refactor that ran in parallel with the old
application until the switch.

I built that system for people. Designers working in Figma, engineers working in
Storybook, QA checking components against WCAG 2.1 AA. What I did not plan for
was who would be reading it a few months later.

## The reader changed

Point a model at a repository and ask it for UI, and it will produce something
plausible and wrong: invented component names, hard-coded colors, patterns that
look like yours from a distance. The output is confident, which is what makes it
expensive.

The fix is not a better prompt. It is context, structured and maintained.

A token system is exactly that kind of context. It is a set of named, versioned
decisions about color, type, and space, written down in a form a machine can
check. The work we did to make the product consistent for people turned out to
be the work that makes it legible to a model.

## Building a product team out of agents

So I built **Expedition Guide**, a multi-agent pipeline of Claude Code
sub-agents running inside VS Code. It has seven specialized roles: product
management, UX research, design, frontend, code review, QA, and technical
writing. Each one carries its own context, its own guardrails, and its own
definition of done.

The agents connect through MCP to the tools the team already works in: Figma,
Atlassian for Jira and Confluence, Dovetail, Miro, and Pendo. That connection is
what separates this from a prompt library. The agents read from where the work
actually lives, rather than from a description of where it lives.

## Two tiers, because adoption is a design problem

The first version was for people who live in an IDE. It is the more capable
one: full agent orchestration, direct repository access, and design-to-code and
code-to-design both working through the Figma and Claude Code MCP connection.

It also has a ceiling. Asking an account manager or a support lead to configure
sub-agents in VS Code is asking them to become someone else first. So I
translated it into a set of skills: same context, same guardrails, far lower bar
to entry.

Building both is the decision I would defend hardest. A tool used only by the
people who could have built it themselves is not infrastructure.

## Governance before capability

Everything runs under explicit approval: sign-off from the Head of Security, the
C-suite, and leadership before any prompt touches proprietary data, and before
any AI-generated code reaches production. I built it template-first, so any
coworker can spin up their own instance without me becoming the bottleneck.

## What I am measuring next

A pipeline is only as good as the context it carries, and context does not
announce when it goes stale. The guidance file that tells every session what our
design system looks like was written by hand, and nothing checks it against the
codebase.

Before I automate any of this, I want to know how far that file has drifted, and
what the drift costs. That is the next thing I am going to measure rather than
assume.

The full story is in the case study
[Expedition Guide AI](/work/expedition-guide-ai).
