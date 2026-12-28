/**
 * POST /api/chat: "Ask about Dan".
 *
 * Reads bot/generated/assistant.json (written by the prerender pass: system
 * prompt, question catalog, config, corpus) and streams an answer from Claude.
 * Imports nothing from the repo, so it runs the same on Vercel, under the Vite
 * dev middleware, and from the eval runner.
 *
 * Response: newline-delimited JSON (application/x-ndjson), one event per line.
 *   {"type":"text","text":"..."}          answer text; citations appear inline as [[chunk-id]]
 *   {"type":"done","citations":[...],"followups":[...]}
 *   {"type":"error","code":"unavailable"|"declined"}
 * Requests that fail validation get a plain JSON body and a 4xx status instead:
 *   {"error":"question_too_long"|"turn_limit"|"bad_request"|"unknown_question"}
 *
 * Why a trailing structured block instead of tool use: the answer must stream as
 * prose, and the metadata is tiny. The model writes inline [[id]] markers and a
 * final <followups> line; this server validates both while streaming, so no
 * unknown id and no raw <followups> text ever reaches the browser.
 */
import Anthropic from '@anthropic-ai/sdk';
import { neon } from '@neondatabase/serverless';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

interface Chunk { id: string; route: string | null; title: string; section: string; text: string }
interface CatalogEntry { id: string; label: string; audience: string; contextRoutes?: string[] }
interface Assistant {
  config: {
    model: string; effort: 'low' | 'medium' | 'high'; maxOutputTokens: number; aidanMaxOutputTokens: number; maxQuestionChars: number;
    maxTurns: number; maxHistoryChars: number; maxFollowups: number;
    rateLimit: { requests: number; window: `${number} ${'s' | 'm' | 'h'}` };
  };
  systemPrompt: string;
  aidanPrompt: string;
  catalog: CatalogEntry[];
  chunks: Chunk[];
}

export interface Turn { role: 'user' | 'assistant'; text: string }
export interface ChatRequest { questionId?: string; question?: string; pageContext?: string; history?: Turn[]; persona?: 'aidan' }
export interface Citation { id: string; href: string | null; title: string; section: string }
export type Followup = { id: string; label: string } | { id: null; label: string };
export type ChatEvent =
  | { type: 'text'; text: string }
  | { type: 'done'; citations: Citation[]; followups: Followup[] }
  | { type: 'error'; code: 'unavailable' | 'declined' };

let cached: (Assistant & { byId: Map<string, Chunk>; system: Anthropic.TextBlockParam[] }) | null = null;

function assistant() {
  if (cached) return cached;
  const data: Assistant = JSON.parse(readFileSync(join(process.cwd(), 'bot', 'generated', 'assistant.json'), 'utf8'));
  const sources = data.chunks
    .map((c) => `<source id="${c.id}" page="${c.route ?? 'none'}" title="${c.title}" section="${c.section}">\n${c.text}\n</source>`)
    .join('\n\n');
  const catalog = data.catalog.map((q) => `${q.id}: ${q.label}`).join('\n');
  cached = {
    ...data,
    byId: new Map(data.chunks.map((c) => [c.id, c])),
    // Identical for every visitor, so the whole system prompt is one cached prefix
    system: [
      { type: 'text', text: data.systemPrompt },
      { type: 'text', text: `# Question catalog (ids for <followups>)\n\n${catalog}` },
      { type: 'text', text: `# Sources\n\n${sources}`, cache_control: { type: 'ephemeral' } },
    ],
  };
  return cached;
}

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

const MARKER_OPEN = '[[';
const FOLLOWUPS_TAG = '<followups>';

/**
 * Filters streamed model text: passes prose through, keeps only citation
 * markers whose id exists in the corpus, and swallows the trailing
 * <followups> block. Holds back just enough text to decide.
 */
export class AnswerFilter {
  private pending = '';
  private tail: string | null = null;
  readonly cited: string[] = [];
  /** Ids the model wrote that are not in the corpus (logged, never sent) */
  readonly dropped: string[] = [];
  private readonly validIds: Set<string>;
  private readonly aliases: Map<string, string>;

  /** aliases: ids the model sometimes writes (a bare page path) mapped to a real chunk id */
  constructor(validIds: Set<string>, aliases = new Map<string, string>()) { this.validIds = validIds; this.aliases = aliases; }

  push(delta: string): string {
    if (this.tail !== null) { this.tail += delta; return ''; }
    this.pending += delta;
    let out = '';
    for (;;) {
      const tag = this.pending.indexOf(FOLLOWUPS_TAG);
      const open = this.pending.indexOf(MARKER_OPEN);
      if (tag !== -1 && (open === -1 || tag < open)) {
        out = (out + this.pending.slice(0, tag)).replace(/\s+$/, '');
        this.tail = this.pending.slice(tag + FOLLOWUPS_TAG.length);
        this.pending = '';
        return out;
      }
      if (open === -1) break;
      const close = this.pending.indexOf(']]', open + 2);
      if (close === -1) {
        // An unterminated marker longer than any real id is just text
        if (this.pending.length - open > 160) { out += this.pending.slice(0, open + 2); this.pending = this.pending.slice(open + 2); continue; }
        out += this.pending.slice(0, open);
        this.pending = this.pending.slice(open);
        return out;
      }
      out += this.pending.slice(0, open);
      for (const raw of this.pending.slice(open + 2, close).split(',')) {
        const written = raw.trim();
        // Forgive a missing leading slash or a bare page path; anything else is dropped
        const slashed = written.startsWith('/') || written.startsWith('dan/') ? written : `/${written}`;
        const id = [written, slashed].find((x) => this.validIds.has(x)) ?? this.aliases.get(written) ?? this.aliases.get(slashed) ?? written;
        if (this.validIds.has(id)) {
          out += `[[${id}]]`;
          if (!this.cited.includes(id)) this.cited.push(id);
        } else if (id) this.dropped.push(id);
      }
      this.pending = this.pending.slice(close + 2);
    }
    // Hold back a suffix that could still become "[[" or "<followups>"
    let hold = 0;
    for (let n = Math.min(FOLLOWUPS_TAG.length - 1, this.pending.length); n > 0; n--) {
      const end = this.pending.slice(-n);
      if (FOLLOWUPS_TAG.startsWith(end) || MARKER_OPEN.startsWith(end)) { hold = n; break; }
    }
    // Trailing whitespace waits too, so nothing dangles before the follow-ups
    const ready = this.pending.slice(0, this.pending.length - hold);
    const kept = ready.replace(/\s+$/, '');
    out += kept;
    this.pending = this.pending.slice(kept.length);
    return out;
  }

  /** Remaining text, plus the raw follow-up list the model wrote */
  end(): { text: string; followups: string[] } {
    const text = this.pending.replace(/\s+$/, '');
    this.pending = '';
    const list = (this.tail ?? '').split('</followups>')[0];
    return { text, followups: list.split(',').map((s) => s.trim()).filter(Boolean) };
  }
}

/** The same switch as AIDAN_ENABLED in src/aidan/config.ts: without VITE_AIDAN, on only for previews and local work */
const aidanEnabled = () => (process.env.VITE_AIDAN ?? (process.env.VERCEL_ENV === 'preview' || process.env.NODE_ENV !== 'production' ? 'on' : 'off')) === 'on';

type Validated = { ok: true; question: string; questionId?: string; pageContext?: string; history: Turn[]; aidan: boolean } | { ok: false; status: number; error: string };

export function validate(body: unknown): Validated {
  const a = assistant();
  if (!body || typeof body !== 'object') return { ok: false, status: 400, error: 'bad_request' };
  const { questionId, question, pageContext, history = [], persona } = body as ChatRequest;
  if (persona !== undefined && (persona !== 'aidan' || !aidanEnabled())) return { ok: false, status: 400, error: 'bad_request' };
  if (!Array.isArray(history) || history.some((t) => !t || (t.role !== 'user' && t.role !== 'assistant') || typeof t.text !== 'string')) {
    return { ok: false, status: 400, error: 'bad_request' };
  }
  if (history.filter((t) => t.role === 'user').length >= a.config.maxTurns) return { ok: false, status: 429, error: 'turn_limit' };
  let text: string;
  if (typeof questionId === 'string' && questionId) {
    const entry = a.catalog.find((q) => q.id === questionId);
    if (!entry) return { ok: false, status: 400, error: 'unknown_question' };
    text = entry.label;
  } else if (typeof question === 'string' && question.trim()) {
    text = question.trim();
    if (text.length > a.config.maxQuestionChars) return { ok: false, status: 400, error: 'question_too_long' };
  } else {
    return { ok: false, status: 400, error: 'bad_request' };
  }
  const page = typeof pageContext === 'string' && /^\/[a-z0-9\-/]*$/.test(pageContext) ? pageContext : undefined;
  return {
    ok: true,
    question: text,
    questionId: typeof questionId === 'string' && questionId ? questionId : undefined,
    pageContext: page,
    history: history.map((t) => ({ role: t.role, text: t.text.slice(0, a.config.maxHistoryChars) })),
    aidan: persona === 'aidan',
  };
}

function followupsFrom(raw: string[], asked: Set<string>, max: number): Followup[] {
  const a = assistant();
  const out: Followup[] = [];
  for (const item of raw) {
    if (out.length >= max) break;
    if (item.startsWith('new:')) {
      const label = item.slice(4).trim();
      if (label && label.length <= 120) out.push({ id: null, label });
      continue;
    }
    const entry = a.catalog.find((q) => q.id === item);
    if (entry && !asked.has(entry.id) && !out.some((f) => f.id === entry.id)) out.push({ id: entry.id, label: entry.label });
  }
  return out;
}

/** Streams the answer as events. Used by the HTTP handler and by the evals. */
/** Filled in by answer() for logging; never sent to the browser */
export interface Trace { inputTokens?: number; outputTokens?: number; cacheReadTokens?: number; cacheWriteTokens?: number; droppedCitations?: string[]; error?: string }

export async function* answer(req: Extract<Validated, { ok: true }>, client = new Anthropic(), trace: Trace = {}): AsyncGenerator<ChatEvent> {
  const a = assistant();
  const messages: Anthropic.MessageParam[] = [];
  for (const t of req.history) {
    // Keep strict user/assistant alternation even if the client sent something odd
    const last = messages[messages.length - 1];
    if (last && last.role === t.role) last.content = `${last.content as string}\n\n${t.text}`;
    else messages.push({ role: t.role, content: t.text });
  }
  if (messages[0]?.role === 'assistant') messages.shift();
  const page = req.pageContext ? `Page the visitor is on: ${req.pageContext}\n` : '';
  const turn = `${page}Question: ${req.question}`;
  if (messages[messages.length - 1]?.role === 'user') messages.pop();
  messages.push({ role: 'user', content: turn });

  const firstChunkOfPage = new Map<string, string>();
  for (const c of a.chunks) if (c.route && !firstChunkOfPage.has(c.route)) firstChunkOfPage.set(c.route, c.id);
  const filter = new AnswerFilter(new Set(a.byId.keys()), firstChunkOfPage);
  try {
    const stream = client.messages.stream({
      model: a.config.model,
      max_tokens: req.aidan ? a.config.aidanMaxOutputTokens : a.config.maxOutputTokens,
      thinking: { type: 'disabled' },
      output_config: { effort: a.config.effort },
      // Aidan's layer comes after the cached prefix, so he and the normal chatbot share one cache
      system: req.aidan ? [...a.system, { type: 'text', text: a.aidanPrompt }] : a.system,
      messages,
    });
    for await (const event of stream) {
      if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
        const text = filter.push(event.delta.text);
        if (text) yield { type: 'text', text };
      }
    }
    const final = await stream.finalMessage();
    trace.inputTokens = final.usage?.input_tokens;
    trace.outputTokens = final.usage?.output_tokens;
    trace.cacheReadTokens = final.usage?.cache_read_input_tokens ?? 0;
    trace.cacheWriteTokens = final.usage?.cache_creation_input_tokens ?? 0;
    if (final.stop_reason === 'refusal') { trace.error = 'declined'; yield { type: 'error', code: 'declined' }; return; }
  } catch (error) {
    trace.error = error instanceof Anthropic.APIError ? `api_${error.status}` : 'model_call_failed';
    console.error('[ask] model call failed', error instanceof Anthropic.APIError ? `${error.status} ${error.name}` : error);
    yield { type: 'error', code: 'unavailable' };
    return;
  }
  const rest = filter.end();
  if (filter.dropped.length) { trace.droppedCitations = filter.dropped; console.warn('[ask] dropped unknown citation ids', filter.dropped); }
  if (rest.text) yield { type: 'text', text: rest.text };
  const asked = new Set(req.questionId ? [req.questionId] : []);
  const citations = filter.cited.map((id) => {
    const c = a.byId.get(id)!;
    return { id, href: c.route, title: c.title, section: c.section };
  });
  yield { type: 'done', citations, followups: followupsFrom(rest.followups, asked, a.config.maxFollowups) };
}

// Rate limiting: Upstash Redis via the Vercel Marketplace (KV_REST_API_* or UPSTASH_REDIS_REST_*).
// Without those variables, requests are not limited (local dev, previews before setup).
let limiter: Ratelimit | null | undefined;
function rateLimiter(): Ratelimit | null {
  if (limiter !== undefined) return limiter;
  const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
  const { requests, window } = assistant().config.rateLimit;
  limiter = url && token
    ? new Ratelimit({ redis: new Redis({ url, token }), limiter: Ratelimit.slidingWindow(requests, window), prefix: 'ask-dan' })
    : null;
  return limiter;
}

/** The IP never leaves this function: Redis only sees a salted hash, which its window expires */
function visitorKey(request: Request): string {
  const ip = request.headers.get('x-vercel-forwarded-for') ?? request.headers.get('x-real-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0] ?? 'unknown';
  return createHash('sha256').update(`${process.env.ASK_HASH_SALT ?? 'ask-dan'}:${ip.trim()}`).digest('hex').slice(0, 32);
}

// Logging: one row per turn in Postgres (Neon via the Vercel Marketplace, DATABASE_URL), and a
// JSON line in the function logs either way. No IP addresses, hashed or otherwise.
interface TurnLog {
  event: 'answer' | 'limit' | 'error';
  questionId?: string; question?: string; pageContext?: string; turn?: number;
  citations?: string[]; latencyMs?: number; code?: string; trace?: Trace;
}
let tableReady: Promise<unknown> | null = null;
async function logTurn(entry: TurnLog) {
  console.log(JSON.stringify({ ask: entry }));
  const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
  if (!url) return;
  try {
    const sql = neon(url);
    tableReady ??= sql`CREATE TABLE IF NOT EXISTS ask_turns (
      id bigserial PRIMARY KEY, created_at timestamptz NOT NULL DEFAULT now(), event text NOT NULL,
      question_id text, question text, page_context text, turn int, citations text[], latency_ms int,
      code text, input_tokens int, output_tokens int, cache_read_tokens int, dropped_citations text[])`;
    await tableReady;
    const t = entry.trace ?? {};
    await sql`INSERT INTO ask_turns (event, question_id, question, page_context, turn, citations, latency_ms, code,
      input_tokens, output_tokens, cache_read_tokens, dropped_citations)
      VALUES (${entry.event}, ${entry.questionId ?? null}, ${entry.question ?? null}, ${entry.pageContext ?? null},
      ${entry.turn ?? null}, ${entry.citations ?? null}, ${entry.latencyMs ?? null}, ${entry.code ?? t.error ?? null},
      ${t.inputTokens ?? null}, ${t.outputTokens ?? null}, ${t.cacheReadTokens ?? null}, ${t.droppedCitations ?? null})`;
  } catch (error) {
    tableReady = null;
    console.error('[ask] logging failed', (error as Error).message);
  }
}

export async function POST(request: Request): Promise<Response> {
  let body: unknown;
  try { body = await request.json(); } catch { return json(400, { error: 'bad_request' }); }
  let checked: Validated;
  try { checked = validate(body); } catch (error) {
    console.error('[ask] assistant data missing', error);
    return json(503, { error: 'unavailable' });
  }
  if ('error' in checked) {
    if (checked.error === 'turn_limit' || checked.error === 'question_too_long') await logTurn({ event: 'limit', code: checked.error });
    return json(checked.status, { error: checked.error });
  }
  if (!process.env.ANTHROPIC_API_KEY) return json(503, { error: 'unavailable' });

  const limit = rateLimiter();
  if (limit) {
    try {
      const { success, reset } = await limit.limit(visitorKey(request));
      if (!success) {
        await logTurn({ event: 'limit', code: 'rate_limited', pageContext: checked.pageContext });
        const retryAfter = Math.max(1, Math.ceil((reset - Date.now()) / 1000));
        return new Response(JSON.stringify({ error: 'rate_limited' }), {
          status: 429,
          headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'Retry-After': String(retryAfter) },
        });
      }
    } catch (error) {
      // A Redis outage should not take the assistant down with it
      console.error('[ask] rate limit check failed', (error as Error).message);
    }
  }

  const started = Date.now();
  const trace: Trace = {};
  const citations: string[] = [];
  let failed: string | undefined;
  const encoder = new TextEncoder();
  const events = answer(checked, undefined, trace);
  const stream = new ReadableStream<Uint8Array>({
    async pull(controller) {
      const { value, done } = await events.next();
      if (done) {
        await logTurn({
          event: failed ? 'error' : 'answer',
          code: failed,
          questionId: checked.questionId,
          question: checked.questionId ? undefined : checked.question,
          pageContext: checked.pageContext,
          turn: checked.history.filter((t) => t.role === 'user').length + 1,
          citations,
          latencyMs: Date.now() - started,
          trace,
        });
        controller.close();
        return;
      }
      if (value.type === 'done') citations.push(...value.citations.map((c) => c.id));
      if (value.type === 'error') failed = value.code;
      controller.enqueue(encoder.encode(`${JSON.stringify(value)}\n`));
    },
    async cancel() { await events.return(undefined); },
  });
  return new Response(stream, {
    headers: { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
  });
}
