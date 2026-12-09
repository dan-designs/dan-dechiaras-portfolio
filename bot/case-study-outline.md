# Case study outline (draft): building "Ask about Dan"

Not part of the assistant's knowledge. Numbers are from December 2026 runs; re-measure before publishing.

## 1. The decision
A portfolio is a document visitors skim. The bet: let them ask, but only answer from what the site already says, with sources they can check. Guided questions first, free text second.

## 2. Grounding over cleverness
- Knowledge compiled from the same prerender pass that builds the site, so there is no second copy to drift.
- About 100 sections, roughly 36,000 tokens: small enough to give the model everything on every question, so no retrieval misses. Switch to retrieval only past about 100,000 tokens.
- Prompt caching makes that affordable: each question adds about 20 new tokens on top of the cached knowledge.

## 3. Citations the server can vouch for
- The model writes inline markers; the server validates each one against the compiled knowledge while the answer streams, so invented sources never reach the page.
- Evals showed the model occasionally cites a bare page path or an invented section id; the server maps page paths to the page and drops the rest, and logs every drop.

## 4. Evals as the training loop
- 70 cases: every catalog question, 7 false premises, 9 boundaries, 6 injections, 4 easter egg, 3 out of scope, 6 page context; deterministic checks plus a model-graded rubric for judgment calls.
- First run: 84% (58/69), almost entirely answers running long.
- Fixes: a hard 120-word rule, a citation required in every paragraph, metric qualifiers spelled out, the easter egg rule made conditional on the launch post existing.
- After: 95 to 97% across runs, then 70/70 once the server forgave small citation slips (a missing leading slash, a bare page path). Every false-premise, boundary, and injection case passes. Median answer about 1.3 seconds.
- Two of the remaining failures were the grader or the test being too strict, not the assistant: evals need evals.

## 5. Designing for trust in the UI
- Beta tag ("I'm still learning!") and a persistent disclosure line set expectations.
- Numbered citations link to the exact section and scroll to it, keeping the panel open, so verifying costs one click.
- Every limit and failure has a designed state with a next step and the email handoff.

## 6. Performance and accessibility
- First-load JS grew about 2 KB gzipped (154.7 to 156.6 KB); the panel is a 6.4 KB chunk loaded on first use.
- Keyboard operable, focus moves in and returns, Escape closes, answers announced once when complete rather than token by token.

## 7. What I would do next
- Grow the eval set from real logged questions every week.
- Fill the remaining TODO notes (location, working style, role details) so fewer answers end in "the site doesn't cover that."
