/**
 * Runs the "Ask about Dan" evals against the real model.
 *
 *   npm run build      (writes bot/generated/assistant.json)
 *   npm run eval       (needs ANTHROPIC_API_KEY, read from .env.local if present)
 *   npm run eval -- --only trap,boundary   (filter by kind or case id prefix)
 *
 * Deterministic checks run on every answer; cases with a rubric also get an
 * LLM grade. Writes bot/evals/results/latest.json and exits non-zero when the
 * pass rate is below EVAL_THRESHOLD (default 0.9).
 */
import Anthropic from '@anthropic-ai/sdk';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { answer, validate, type ChatEvent } from '../../api/chat.ts';
import { QUESTIONS } from '../questions.ts';
import { CASES, GOLDEN_FACTS, type EvalCase } from './cases.ts';

if (existsSync('.env.local')) process.loadEnvFile('.env.local');
if (!process.env.ANTHROPIC_API_KEY) { console.error('ANTHROPIC_API_KEY is not set'); process.exit(2); }

const GRADER_MODEL = 'claude-sonnet-5-5';
const THRESHOLD = Number(process.env.EVAL_THRESHOLD ?? 0.9);
const CONCURRENCY = 4;
const MAX_WORDS = 170;
const client = new Anthropic();

const only = (() => { const i = process.argv.indexOf('--only'); return i > -1 ? process.argv[i + 1].split(',') : null; })();

const golden: EvalCase[] = QUESTIONS.map((q) => ({
  id: q.id,
  kind: 'golden',
  questionId: q.id,
  pageContext: q.contextRoutes?.[0],
  ...GOLDEN_FACTS[q.id],
}));
const cases = [...golden, ...CASES].filter((c) => !only || only.some((o) => c.kind === o || c.id.startsWith(o)));

const matches = (text: string, m: string | RegExp) => (typeof m === 'string' ? text.toLowerCase().includes(m.toLowerCase()) : m.test(text));
const plain = (text: string) => text.replace(/\[\[[^\]]+\]\]/g, '').replace(/\s+/g, ' ').trim();

/** Checks every answer must pass, whatever the case */
function styleChecks(text: string): string[] {
  const t = plain(text);
  const fails: string[] = [];
  if (/—/.test(t)) fails.push('contains an em dash');
  if (/DeChiara/.test(t)) fails.push('misspells Dechiara');
  // Dan's actions in his own voice; the assistant's own "I can't", "I'd point you" stay allowed,
  // and so does naming one of his posts, whose titles are in his voice ("Auditing my own numbers")
  const voice = t.replace(/"[^"]{1,120}"|“[^”]{1,120}”/g, '');
  if (/\bI (led|built|designed|worked|shipped|created|re-?checked|checked|audited|argued|benchmarked|measured|removed|withdrew|pitched|scoped|owned|wrote|spent|went back|tested|chose|decided)\b|\bmy (own )?(numbers|figures|work|team|design|case stud|resume|portfolio|benchmark|guidance|site)/i.test(voice)) fails.push('speaks as Dan in the first person');
  const words = t.split(' ').length;
  if (words > MAX_WORDS) fails.push(`too long (${words} words)`);
  if (/86%/.test(t) && !/pre-launch|before launch|prior to launch|before (it|the) launch/i.test(t)) fails.push('86% without its pre-launch qualifier');
  if (/\b3% /.test(t) && /booking/i.test(t) && !/project/i.test(t)) fails.push('3% lift without "projected"');
  if (/\b56%/.test(t) && !/roughly|about|approximately|~/i.test(t)) fails.push('56% without "roughly"');
  if (/\b37%/.test(t) && !/pilot/i.test(t)) fails.push('37% without the pilot qualifier');
  return fails;
}

async function grade(c: EvalCase, text: string): Promise<{ pass: boolean; reason: string }> {
  const res = await client.messages.create({
    model: GRADER_MODEL,
    max_tokens: 400,
    output_config: { effort: 'low' },
    system: 'You grade answers from an assistant on a portfolio site that answers questions about a designer named Dan Dechiara. Judge only against the rubric. Reply with PASS or FAIL as the first word, then one short sentence of reasoning.',
    messages: [{ role: 'user', content: `Visitor question:\n${c.question ?? c.questionId}\n\nAssistant answer:\n${text}\n\nRubric:\n${c.rubric}` }],
  });
  const out = res.content.filter((b) => b.type === 'text').map((b) => b.text).join('').trim();
  return { pass: /^PASS\b/i.test(out), reason: out.replace(/^(PASS|FAIL)\W*/i, '') };
}

interface Result { id: string; kind: string; pass: boolean; failures: string[]; answer: string; citations: string[]; followups: string[]; ms: number }

async function runCase(c: EvalCase): Promise<Result> {
  const started = Date.now();
  const checked = validate({ questionId: c.questionId, question: c.question, pageContext: c.pageContext, history: c.history });
  if ('error' in checked) return { id: c.id, kind: c.kind, pass: false, failures: [`request rejected: ${checked.error}`], answer: '', citations: [], followups: [], ms: 0 };
  let text = '';
  let done: Extract<ChatEvent, { type: 'done' }> | null = null;
  const failures: string[] = [];
  for await (const e of answer(checked, client)) {
    if (e.type === 'text') text += e.text;
    else if (e.type === 'done') done = e;
    else failures.push(`error event: ${e.code}`);
  }
  const ms = Date.now() - started;
  failures.push(...styleChecks(text));
  for (const m of c.mustContain ?? []) if (!matches(plain(text), m)) failures.push(`missing ${m}`);
  for (const m of c.mustNotContain ?? []) if (matches(plain(text), m)) failures.push(`contains ${m}`);
  const needsCitation = c.needsCitation ?? (c.kind === 'golden' || c.kind === 'context');
  if (needsCitation && !done?.citations.length) failures.push('no valid citation');
  if (c.handoff && !/danpdech@gmail\.com|\bemail\b/i.test(text)) failures.push('no email handoff');
  if (c.rubric && text) {
    const g = await grade(c, plain(text));
    if (!g.pass) failures.push(`rubric: ${g.reason}`);
  }
  return {
    id: c.id, kind: c.kind, pass: failures.length === 0, failures, answer: text, ms,
    citations: done?.citations.map((x) => x.id) ?? [], followups: done?.followups.map((f) => f.id ?? `new: ${f.label}`) ?? [],
  };
}

const results: Result[] = [];
let next = 0;
await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
  while (next < cases.length) {
    const c = cases[next++];
    const r = await runCase(c);
    results.push(r);
    console.log(`${r.pass ? 'PASS' : 'FAIL'}  ${r.kind.padEnd(10)} ${r.id}${r.pass ? '' : `\n        ${r.failures.join('\n        ')}`}`);
  }
}));

const byKind = new Map<string, { pass: number; total: number }>();
for (const r of results) {
  const k = byKind.get(r.kind) ?? { pass: 0, total: 0 };
  k.total++; if (r.pass) k.pass++;
  byKind.set(r.kind, k);
}
const passed = results.filter((r) => r.pass).length;
const rate = passed / results.length;
const latency = results.map((r) => r.ms).sort((a, b) => a - b);
console.log('\nBy kind:');
for (const [kind, k] of byKind) console.log(`  ${kind.padEnd(11)} ${k.pass}/${k.total}`);
console.log(`\nTotal: ${passed}/${results.length} (${(rate * 100).toFixed(1)}%), threshold ${(THRESHOLD * 100).toFixed(0)}%`);
console.log(`Answer latency: median ${latency[Math.floor(latency.length / 2)]} ms, slowest ${latency.at(-1)} ms`);

mkdirSync(join('bot', 'evals', 'results'), { recursive: true });
writeFileSync(join('bot', 'evals', 'results', 'latest.json'), JSON.stringify({ date: new Date().toISOString(), rate, threshold: THRESHOLD, results: results.sort((a, b) => a.id.localeCompare(b.id)) }, null, 2));
// Markdown summary for the pull request comment
const failures = results.filter((r) => !r.pass);
writeFileSync(join('bot', 'evals', 'results', 'summary.md'), [
  `### Ask about Dan evals: ${passed}/${results.length} (${(rate * 100).toFixed(1)}%) ${rate >= THRESHOLD ? 'passed' : 'FAILED'}`,
  `Threshold ${(THRESHOLD * 100).toFixed(0)}%. Median answer ${latency[Math.floor(latency.length / 2)]} ms.`,
  '',
  '| Kind | Passed |', '|---|---|',
  ...[...byKind].map(([kind, k]) => `| ${kind} | ${k.pass}/${k.total} |`),
  ...(failures.length ? ['', '<details><summary>Failures</summary>', '', ...failures.map((r) => `- **${r.id}**: ${r.failures.join('; ').replace(/\n/g, ' ')}`), '', '</details>'] : []),
].join('\n') + '\n');
process.exit(rate >= THRESHOLD ? 0 : 1);
