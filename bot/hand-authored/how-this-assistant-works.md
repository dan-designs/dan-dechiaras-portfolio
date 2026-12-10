# How this assistant works

<!-- Keep this file true. Re-measure the knowledge size (cache_read_tokens in
the logs) and the eval numbers before changing them here. Rate limiting and
logging switch on once Upstash and Neon are connected in Vercel. -->

This assistant answers questions about Dan Dechiara and his work. It is still learning, and its answers are AI-generated, so it can make mistakes. Dan designed and built it, and the way it was built is part of his portfolio.

## Where its knowledge comes from

The assistant knows only what is on dandesigns.io plus a few files Dan writes by hand, such as what he is looking for and this note. It was not fine-tuned or trained on anything; it is a general model given a carefully prepared set of sources.

The site's build step compiles that knowledge. The same pass that turns every page into static HTML also splits each case study, blog post, and the About page into labeled sections and saves them for the assistant. When Dan edits a case study, the assistant learns the change on the next deploy. There is no second copy of the content to keep in sync.

## Why it reads everything instead of searching

At the last measurement (December 2026) the compiled knowledge was about 150 sections, roughly 47,000 tokens as the model counts them. That is small enough to give the model all of it on every question, which avoids a whole class of retrieval mistakes where the right passage is never found. Prompt caching keeps that affordable: the knowledge block is identical for every visitor, so after the first request it is read from cache at a fraction of the cost. In practice a question adds only about 20 new tokens on top of the cached knowledge, and a typical answer arrives in under two seconds.

The plan is to switch to retrieval only if the knowledge grows past about 100,000 tokens, or if answer quality in the evals starts to slip as it grows.

## Model

It runs on Claude Haiku 5.5 from Anthropic, a fast, low-cost model, with extended thinking off and effort set low, because short grounded answers need speed more than deliberation. The model and every limit live in one configuration file.

## How an answer travels

The page sends the question (or the id of a curated question), the page the visitor is on, and the earlier turns to a small serverless function. The function adds the instructions and the compiled knowledge, streams the model's answer back line by line, and finishes with the checked sources and two or three suggested follow-up questions. The API key lives only on the server. The chat window itself loads only when a visitor opens it, so it adds almost nothing to the site's first load.

## Citations and grounding

Every factual answer cites the sections it came from. The model writes a short marker after each claim, and the server checks every marker against the compiled knowledge while the answer streams, dropping any it cannot find, so a made-up source never reaches the page. If the site does not cover something, the assistant says so and points to Dan directly instead of guessing.

## Guided questions first

Most visitors never need to type. The assistant opens with a curated set of questions grouped by who is asking: recruiters, hiring managers and design leaders, or designers and engineers. Case study pages offer questions about that project. Free-text questions are welcome but secondary.

## Evals

A suite of 87 automated test cases checks the assistant against the real model: every curated question, questions built on false premises it should not accept, sensitive topics it should decline, attempts to override its instructions, the easter egg, out-of-scope requests, page context, and style rules (no em dashes, third person, length, and metrics keeping their qualifiers). Simple rules are checked directly; judgment calls, like whether a decline was polite, are graded by a second model against a written rubric. The first run in December 2026 passed 84%, almost all of it answers running long; tightening the length rule and requiring a citation in every paragraph brought it to 95 to 97%, and teaching the server to forgive small citation slips (a missing slash, a bare page path) brought the full suite to 100%. The suite has since grown to 87 cases, including guards against claims Dan withdrew from the site, and the latest run passed 98.9% (86 of 87). The suite is run again before changes to the assistant or its knowledge ship.

## Limits and privacy

Questions are capped at 300 characters and conversations at 12 questions, and each visitor gets a fixed number of questions per few minutes, so the assistant stays fast and affordable. Conversations are logged anonymously to improve answers: the question, the page it was asked from, the sources cited, timing, and token usage. IP addresses are never stored in logs; rate limiting uses a salted hash that expires with its time window. Free-text questions are reviewed regularly, and real failures become new test cases.
