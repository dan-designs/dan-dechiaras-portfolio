---
title: "Auditing my own numbers"
date: "2026-12-10"
description: "I re-checked every figure I had published about the design system benchmark. Three survived. Two came down. Here is the method, and the standard I am holding the rest of this site to."
metaDescription: "I re-checked every figure I had published about the design system benchmark. Three survived. Two came down. Here is the method."
author: "Dan Dechiara"
image: "/images/blog/auditing-my-own-numbers.webp"
imageWidth: "1280"
imageHeight: "720"
imageAlt: "The front panel of a vintage grey measuring instrument: an analog meter reading in micrometers per meter above rows of cream push buttons and a black calibration knob."
imageCredit: "Bernd Dittrich"
imageCreditUrl: "https://unsplash.com/@hdbernd"
imageSource: "Unsplash"
imageSourceUrl: "https://unsplash.com/photos/vintage-mechanical-measurement-device-with-analog-dial-w-uDTP5ACc0"
imageLicense: "Unsplash License"
imageLicenseUrl: "https://unsplash.com/license"
tags: "Design Systems, Benchmarking, Measurement"
---

I spend a lot of my time arguing that AI tooling should be measured rather than
assumed. That argument only holds if my own numbers hold. So before I started
using this site as the source for my resume and LinkedIn, I audited every
figure I had published about the design system benchmark, the same way I would
audit anyone else's.

## The method

The test for each claim was simple. Could I reproduce it, today, from a source I
could point to? Not from memory, not from a slide, not from a summary I wrote
at the time. From the benchmark output, the Figma file, the generated artifact,
or the component library itself.

Every claim got one of three outcomes:

- **Reproduced.** It traces to a source and the source still says it.
- **Unsupported.** It might be true, but the comparison that would prove it was
  never run.
- **Unreproducible.** It traces to nothing I can regenerate.

Only the first kind stays published.

## What survived

Three figures traced cleanly to their sources:

- **First-pass design system adherence: 54.3% to 95.1%**, in a controlled
  90-session benchmark of the MVP guidance against the corrected V2 guidance.
- **Input token spend: down 59.6%**, V2 against MVP, from CLI-reported usage.
- **Color token adoption: 45.7% to 73.8%**, measured in the component library
  over seven months.

That is the whole story now. A three-year-old design system had accumulated
guidance nobody had re-tested, a controlled benchmark sized the cost of that and
the value of fixing it, and adoption moved over the months that followed.

## What came down

Two claims did not survive.

The first said the drifted guidance performed worse than giving the model no
guidance at all, and compared its token spend to an empty context. It was a
memorable line. It was also a comparison I never actually ran: there was no
control condition in the benchmark, so there was nothing to compare against. I
removed it everywhere it appeared, including the case study, the About page,
and an earlier post.

The second was a count of invented component names. When I went back to
reproduce it against the Figma file and the generated artifact, I could not. A
figure that cannot be regenerated from its source does not get to stay because
it once felt right.

## Why this is methodology, not a mea culpa

Claims drift the same way design system guidance drifts. They get repeated,
rounded, and summarized until the version people quote has come loose from the
version the data supports. Nobody decides to overstate anything; the distance
just accumulates.

The fix is the same in both cases: re-test on a schedule instead of trusting
what was true when it was written. I benchmark my AI guidance because guidance
decays. I audit my published numbers for the same reason.

The standard I am holding this site to from here: a number you cannot reproduce
on demand is not a result, it is a memory.
