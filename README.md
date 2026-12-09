<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

Dan Dechiara was here. 2026

## Ask about Dan

An AI assistant that answers questions about Dan's work, grounded in this site, with checked citations. Floating launcher on every page (except `/ask` and the unlisted page), full page at `/ask`.

**How it fits together**

- `scripts/bot-corpus.mjs` runs inside the prerender pass: it splits each rendered page into sections, adds `bot/hand-authored/*.md`, and writes `bot/generated/assistant.json` (gitignored): system prompt, question catalog, config, and sources.
- `api/chat.ts` (Vercel Function) reads that file, calls Claude Haiku 5.5 with the sources as a cached prefix, streams newline-delimited JSON, validates every `[[source-id]]` and follow-up while streaming, enforces limits, rate limits, and logs.
- `src/ask/` is the UI: `AskLauncher` (prerendered button) lazy-loads `AskPanel` and `useAskChat` on first use, so the first-load bundle barely changes. `src/pages/Ask.tsx` is `/ask`.
- `bot/config.ts` holds the model and every limit; `bot/questions.ts` the curated questions; `bot/system-prompt.md` and `bot/hand-authored/boundaries.md` the behavior.

**Local development**

1. Put a key in `.env.local` (gitignored): `ANTHROPIC_API_KEY=...`
2. `npm run build` once, so `bot/generated/assistant.json` exists. Run it again after changing content or anything in `bot/`.
3. `npm run dev`. The Vite dev server serves `/api/chat` too, so the Vercel CLI isn't needed.

**Checks**

- `npm test`: offline checks of the API (no key, no network).
- `npm run eval`: 70 cases against the real model (catalog questions, false premises, boundaries, injection, easter egg, scope, page context, style). `npm run eval -- --only trap,boundary` runs a subset. Results go to `bot/evals/results/` (gitignored). `EVAL_THRESHOLD` sets the bar (default 0.9).
- CI: `.github/workflows/ask-evals.yml` runs both on pull requests that touch the assistant or content, comments a summary, and fails below the bar. Needs the `ANTHROPIC_API_KEY` repository secret.
- `npm run ask:export [days]`: recent free-text questions from the log, for turning real failures into eval cases.

**Production environment variables (Vercel)**

| Variable | Needed for | Without it |
|---|---|---|
| `ANTHROPIC_API_KEY` | Answers | The API answers 503 and the panel shows its error state |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` (Upstash Redis, Vercel Marketplace) | Rate limiting, 20 questions per 10 minutes per visitor | No rate limiting |
| `DATABASE_URL` (Neon Postgres, Vercel Marketplace) | Logging to the `ask_turns` table (created automatically) | Logs go to the function logs only |
| `ASK_HASH_SALT` (any random string) | Salting the hashed IP used for rate limiting | A fixed default salt |
