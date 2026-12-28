import { knownError, type Citation, type ErrorCode, type Followup } from '../ask/useAskChat';

export interface Turn { role: 'user' | 'assistant'; text: string }
export interface Reply { text: string; citations: Citation[]; followups: Followup[] }

/** Why there is no answer, in the chat's own error codes */
export class AskError extends Error {
  readonly code: ErrorCode;
  constructor(code: ErrorCode) { super(code); this.code = code; }
}

/** The server asks for 45 words; this is the hard stop if an answer runs on */
const MAX_WORDS = 80;
const TIMEOUT_MS = 20_000;

/** Plain sentences to show and say: no source markers, markdown or addresses */
export function toSpoken(answer: string): string {
  const text = answer
    .replace(/\s*\[\[[^\]]*\]\]/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/(?:\bat\s+)?[\w.+-]+@[\w-]+(?:\.\w+)+/g, 'through the contact link below')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/^\s*(?:[-*]|#+)\s+/gm, '')
    .replace(/[*_`]{1,3}/g, '')
    .replace(/\s*\u2014\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
  const words = text.split(' ');
  if (words.length <= MAX_WORDS) return text;
  const cut = words.slice(0, MAX_WORDS).join(' ');
  const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '));
  return end > 0 ? cut.slice(0, end + 1) : `${cut}...`;
}

/** Asks /api/chat for one answer in Aidan's voice, and waits for all of it: the engine times the lips from the whole text */
export async function askAidan(input: { questionId?: string; question?: string }, history: Turn[], signal: AbortSignal): Promise<Reply> {
  const timeout = AbortSignal.timeout(TIMEOUT_MS);
  const reply: Reply = { text: '', citations: [], followups: [] };
  let done = false;
  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...input, history, persona: 'aidan', pageContext: '/aidan' }),
      signal: AbortSignal.any([signal, timeout]),
    });
    if (!response.ok) throw new AskError(knownError((await response.json().catch(() => ({}))).error));
    for (const line of (await response.text()).split('\n')) {
      if (!line.trim()) continue;
      const event = JSON.parse(line);
      if (event.type === 'text') reply.text += event.text;
      else if (event.type === 'done') { done = true; reply.citations = event.citations; reply.followups = event.followups; }
      else if (event.type === 'error') throw new AskError(knownError(event.code));
    }
  } catch (error) {
    if (signal.aborted || error instanceof AskError) throw error;
    throw new AskError('unavailable');
  }
  reply.text = toSpoken(reply.text);
  if (!done || !reply.text) throw new AskError('unavailable');
  return reply;
}
