<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

Dan Dechiara was here. 2026

## Ask about Dan (local development)

The assistant's API lives in `api/chat.ts` (a Vercel Function). `npm run dev` serves it too, through a small Vite middleware, so the Vercel CLI isn't needed.

1. Put a key in `.env.local` (gitignored): `ANTHROPIC_API_KEY=...`
2. Run `npm run build` once, so `bot/generated/assistant.json` exists. Run it again after changing content, `bot/system-prompt.md`, `bot/questions.ts`, or `bot/hand-authored/`.
3. Run `npm run dev`, then POST to `http://localhost:3000/api/chat` with `{"questionId":"thirty-second-version"}`.

`npm test` runs the offline checks (no key, no network). In production the key lives only in Vercel's environment variables.
