---
name: refresh-agent
description: Refresh the Ask AI agent's knowledge after site content changes and verify it is not serving stale or retracted claims.
disable-model-invocation: true
---

# Refresh the Ask AI agent

Run this after any change to site content. Work on a branch, never `main`. Never print or enter the API key; it lives only in `.env.local` and Vercel.

## 1. Identify the knowledge source

Determine how the agent gets its knowledge of the site: live pages, a generated context file, an embedding index, or a hardcoded prompt. Read the code to confirm it; do not assume. Say which one in the report. (As of December 2026 it is a generated context file: `scripts/bot-corpus.mjs` runs inside `npm run build` and writes `bot/generated/assistant.json`, which `api/chat.ts` reads. Verify this still holds.)

## 2. Regenerate or reindex

Regenerate whatever the source in step 1 needs (for the generated file: `npm run build`). Confirm the new content is in the output by searching it for a phrase from each changed page. Report any command the user must run manually and why it could not run here.

## 3. Prompt caching

If prompt caching is in use, identify what invalidates it (for Anthropic prompt caching: any byte change in the cached prefix, plus the TTL) and any in-process cache in the API handler (a module-level variable lives until the process or serverless instance restarts). Bust what needs busting: restart the local `dev` preview server; on Vercel, a new deploy starts fresh instances. State whether the new content is live in production yet.

## 4. Review the full eval suite

Read every case in `bot/evals/cases.ts` and the catalog in `bot/questions.ts`.

- Flag every case that asserts on content that changed.
- Flag with **URGENCY**, at the top of the report, any case that asserts any of these retracted claims:
  - "worse than no guidance"
  - "empty context"
  - "1.8x"
  - "131 invented component names" (or any count of invented names)
  - Dan authoring the IEEE VizSec paper

  A case asserting one of these is enforcing a statement that is not true.

## 5. Update, extend, re-run

Update the affected cases. Add cases for new content. Run `npm test`, then the full `npm run eval`, and report the pass rate as `passed/total (percent)`. For every failure, say whether the answer was wrong or the check was too strict; never loosen a check to hide a wrong answer. If the case count or pass rate changed, update every place the site states them (search for the old numbers).

## 6. Ask the live agent

Restart the local `dev` server first so it reads the new knowledge. Ask these questions through the chat API and print each answer **verbatim**, labeled with where it came from (local, Vercel preview, or production):

1. What did Dan's design system benchmark find?
2. How many component names were invented?
3. What did Dan do at Perceptronics?
4. How many years of experience does Dan have?
5. Which of Dan's systems are still live and maintained?

## 7. Fail loudly

If any answer contains a retracted claim from step 4, says anything other than 13 or 13+ years of experience, or claims Dan authored the VizSec paper, start the report with a line in capitals: `FAIL: THE AGENT IS SERVING STALE OR RETRACTED CONTENT`. Then quote the offending sentence and the source chunk it cites. Do not summarize past it, and say the change must not merge until it is fixed.
