---
title: "Calibrated trust, ten years early"
date: "2026-12-10"
description: "The design question behind agentic AI, when to accept what an automated system tells you, was specified in defense research a decade before the industry needed it. I spent three years designing interfaces for it."
metaDescription: "When to accept what an automated system tells you was a defense research question a decade before agentic AI. I spent three years designing for it."
author: "Dan Dechiara"
image: "/images/blog/calibrated-trust-ten-years-early.webp"
imageWidth: "1280"
imageHeight: "720"
imageAlt: "Close-up of a vintage oscilloscope: a blank blue display ruled with a measurement grid, framed in pale green, above knobs labeled Intensity and Focus."
imageCredit: "Julio Gutierrez"
imageCreditUrl: "https://unsplash.com/@jlgutgo"
imageSource: "Unsplash"
imageSourceUrl: "https://unsplash.com/photos/a-close-up-of-a-blue-screen-on-a-machine-r427ZzVVbwU"
imageLicense: "Unsplash License"
imageLicenseUrl: "https://unsplash.com/license"
tags: "Trust in Automation, Decision Support, AI Workflows"
---

Every team shipping agents right now is working on the same question, whether
they call it that or not: when should a person accept what an automated system
tells them?

I first worked on that question between 2014 and 2017, at Perceptronics
Solutions, on a program funded by the Air Force Research Laboratory. In 2016 it
was a research problem. It is now most of the industry.

## The goal was not confidence

The program was the Adaptive Trustworthiness Calibration Interface, built with
Raytheon Space and Airborne Systems. An automated cyber-defense system produced
a threat projection and a recommended response, both imperfect, and an operator
had seconds to act on them. There were two ways to be wrong: trusting a bad
recommendation, or ignoring a good one.

The obvious design move is to make the system look more trustworthy. The
research goal was the opposite of obvious. It was bidirectional: measure the
operator's trust in real time and move it in whichever direction they were
miscalibrated. Push the over-truster down. Pull the under-truster up.

That framing is the one I keep coming back to. Trust is not something an
interface should maximize. It is something an interface should make accurate.

## My part

I owned the UI for the three visualizations the project produced: the DICON,
Vulnerability Rings, and Flexible 3D Network Displays. The trust research itself
belonged to the human factors and UX researchers; my job was translation, finding
what was actually readable to an operator under time pressure and simplifying
toward it without losing the uncertainty the whole system existed to
communicate. The work was presented at the IEEE Symposium on Visualization for
Cyber Security in 2015.

## Configurable, with a floor

One decision from that work maps almost exactly onto agent tooling today.

Operators got micro-configuration, closer to filters on a list than to a
settings panel, so they could tune the display to their own workflow. Certain
elements stayed mandatory and could not be turned off. Personalization improves
efficiency. It should not let an operator quietly remove the thing that would
have told them not to trust the machine.

Swap "operator" for "engineer reviewing an agent's pull request" and nothing
else in that paragraph needs to change. Every agent workflow lets people tune
what they see: how much reasoning, how many diffs, which checks run. The
question is which signals are allowed to disappear.

## The same question, a decade later

When a product team decides whether to accept what an agent wrote, they are
doing what those operators did: weighing a confident recommendation against
their own read of the situation, with less time than they would like. The
interface either helps them calibrate or it nudges them toward one of the two
ways to be wrong.

So the questions I design around have not changed much. When should a system
assert? When should it show uncertainty? What does it state, and what does it
only suggest? And how do you let someone configure a display without letting
them hide the thing that protects them?

For the research side of this work, see the
[IEEE VizSec 2015 abstract](https://vizsec.org/files/2015/deVisser-abstract.pdf)
and the archive of George Mason University's
[TRUMAN lab](https://humanfactors.gmu.edu/archives/defunct-labs/truman). The full
design story is in the case study: [Calibrated Trust](/work/calibrated-trust).
