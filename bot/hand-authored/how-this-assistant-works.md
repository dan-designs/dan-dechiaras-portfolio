# How this assistant works

<!-- Keep this file true. Anything described here that is not shipped yet is
marked "planned"; update it at each phase, and before launch re-measure the
corpus size from the build log. -->

This assistant answers questions about Dan Dechiara and his work. It is in beta, and its answers are AI-generated, so it can make mistakes. Dan designed and built it, and the way it was built is part of his portfolio.

## Where its knowledge comes from

The assistant knows only what is on dandesigns.io plus a few files Dan writes by hand, such as what he is looking for and this note. It was not fine-tuned or trained on anything; it is a general model given a carefully prepared set of sources.

The site's build step compiles that knowledge. The same pass that turns every page into static HTML also splits each case study, blog post, and the About page into labeled sections and saves them for the assistant. When Dan edits a case study, the assistant learns the change on the next deploy. There is no second copy of the content to keep in sync.

## Why it reads everything instead of searching

At the last measurement (December 2026) the compiled knowledge was about 17,000 tokens across roughly 80 sections. That is small enough to give the model all of it on every question, which avoids a whole class of retrieval mistakes where the right passage is never found. Prompt caching keeps that affordable: the knowledge block is identical for every visitor, so after the first request it is read from cache at a fraction of the cost.

The plan is to switch to retrieval only if the knowledge grows past about 60,000 tokens, or if answer quality in the evals starts to slip as it grows.

## Model

It runs on Claude Haiku 5.5 from Anthropic, a fast, low-cost model, set in one configuration constant so it can be changed in one place.

## Citations and grounding (planned)

Every factual answer cites the sections it came from, and the server checks each citation against the compiled knowledge before it reaches the page, dropping any it cannot find. If the site does not cover something, the assistant says so and points to Dan directly instead of guessing.

## Guided questions first (planned)

Most visitors never need to type. The assistant opens with a curated set of questions grouped by who is asking: recruiters, hiring managers and design leaders, or designers and engineers. Case study pages offer questions about that project. Free-text questions are welcome but secondary.

## Evals (planned)

A suite of automated test cases checks the assistant on every change to its instructions, its knowledge, or the code around it: the curated questions, made-up facts it should refuse to invent, sensitive topics it should decline, attempts to override its instructions, and style rules. A change that drops the pass rate below the bar fails the build.

## Privacy (planned)

Conversations are logged anonymously to improve answers: the question, the page it was asked from, the sources cited, and timing. IP addresses are never stored in logs; rate limiting uses a short-lived hashed value.
