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
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

interface Chunk { id: string; route: string | null; title: string; section: string; text: string }
interface CatalogEntry { id: string; label: string; audience: string; contextRoutes?: string[] }
interface Assistant {
  config: {
    model: string; effort: 'low' | 'medium' | 'high'; maxOutputTokens: number; maxQuestionChars: number;
    maxTurns: number; maxHistoryChars: number; maxFollowups: number;
  };
  systemPrompt: string;
  catalog: CatalogEntry[];
  chunks: Chunk[];
}

export interface Turn { role: 'user' | 'assistant'; text: string }
export interface ChatRequest { questionId?: string; question?: string; pageContext?: string; history?: Turn[] }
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
  private readonly validIds: Set<string>;

  constructor(validIds: Set<string>) { this.validIds = validIds; }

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
        const id = raw.trim();
        if (this.validIds.has(id)) {
          out += `[[${id}]]`;
          if (!this.cited.includes(id)) this.cited.push(id);
        }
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

type Validated = { ok: true; question: string; questionId?: string; pageContext?: string; history: Turn[] } | { ok: false; status: number; error: string };

export function validate(body: unknown): Validated {
  const a = assistant();
  if (!body || typeof body !== 'object') return { ok: false, status: 400, error: 'bad_request' };
  const { questionId, question, pageContext, history = [] } = body as ChatRequest;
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
export async function* answer(req: Extract<Validated, { ok: true }>, client = new Anthropic()): AsyncGenerator<ChatEvent> {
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

  const filter = new AnswerFilter(new Set(a.byId.keys()));
  try {
    const stream = client.messages.stream({
      model: a.config.model,
      max_tokens: a.config.maxOutputTokens,
      thinking: { type: 'disabled' },
      output_config: { effort: a.config.effort },
      system: a.system,
      messages,
    });
    for await (const event of stream) {
      if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
        const text = filter.push(event.delta.text);
        if (text) yield { type: 'text', text };
      }
    }
    const final = await stream.finalMessage();
    if (final.stop_reason === 'refusal') { yield { type: 'error', code: 'declined' }; return; }
  } catch (error) {
    console.error('[ask] model call failed', error instanceof Anthropic.APIError ? `${error.status} ${error.name}` : error);
    yield { type: 'error', code: 'unavailable' };
    return;
  }
  const rest = filter.end();
  if (rest.text) yield { type: 'text', text: rest.text };
  const asked = new Set(req.questionId ? [req.questionId] : []);
  const citations = filter.cited.map((id) => {
    const c = a.byId.get(id)!;
    return { id, href: c.route, title: c.title, section: c.section };
  });
  yield { type: 'done', citations, followups: followupsFrom(rest.followups, asked, a.config.maxFollowups) };
}

export async function POST(request: Request): Promise<Response> {
  let body: unknown;
  try { body = await request.json(); } catch { return json(400, { error: 'bad_request' }); }
  let checked: Validated;
  try { checked = validate(body); } catch (error) {
    console.error('[ask] assistant data missing', error);
    return json(503, { error: 'unavailable' });
  }
  if ('error' in checked) return json(checked.status, { error: checked.error });
  if (!process.env.ANTHROPIC_API_KEY) return json(503, { error: 'unavailable' });

  const encoder = new TextEncoder();
  const events = answer(checked);
  const stream = new ReadableStream<Uint8Array>({
    async pull(controller) {
      const { value, done } = await events.next();
      if (done) { controller.close(); return; }
      controller.enqueue(encoder.encode(`${JSON.stringify(value)}\n`));
    },
    async cancel() { await events.return(undefined); },
  });
  return new Response(stream, {
    headers: { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
  });
}
