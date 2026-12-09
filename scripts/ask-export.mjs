// Exports recent free-text questions from the assistant's log, so real
// failures can become new eval cases.
//   node scripts/ask-export.mjs [days=7]   (needs DATABASE_URL, e.g. in .env.local)
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { neon } from '@neondatabase/serverless';

if (existsSync('.env.local')) process.loadEnvFile('.env.local');
const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
if (!url) { console.error('DATABASE_URL is not set'); process.exit(2); }

const days = Number(process.argv[2] ?? 7);
const sql = neon(url);
const rows = await sql`
  SELECT created_at, question, page_context, citations, code, dropped_citations
  FROM ask_turns
  WHERE question IS NOT NULL AND created_at > now() - make_interval(days => ${days})
  ORDER BY created_at DESC`;
const summary = await sql`
  SELECT event, coalesce(code, '') AS code, count(*)::int AS n
  FROM ask_turns WHERE created_at > now() - make_interval(days => ${days})
  GROUP BY 1, 2 ORDER BY 3 DESC`;

const lines = [
  `# Ask about Dan: free-text questions, last ${days} days`,
  '',
  ...summary.map((s) => `- ${s.event}${s.code ? ` (${s.code})` : ''}: ${s.n}`),
  '',
  '| When | Page | Question | Cited | Flags |',
  '|---|---|---|---|---|',
  ...rows.map((r) => {
    const flags = [r.code, r.dropped_citations?.length ? `dropped ${r.dropped_citations.length}` : '', r.citations?.length ? '' : 'no citations'].filter(Boolean).join(', ');
    return `| ${new Date(r.created_at).toISOString().slice(0, 16)} | ${r.page_context ?? ''} | ${String(r.question).replace(/\|/g, '/')} | ${r.citations?.length ?? 0} | ${flags} |`;
  }),
];
mkdirSync('bot/evals/results', { recursive: true });
const out = `bot/evals/results/questions-${new Date().toISOString().slice(0, 10)}.md`;
writeFileSync(out, lines.join('\n') + '\n');
console.log(`wrote ${out} (${rows.length} questions)`);
