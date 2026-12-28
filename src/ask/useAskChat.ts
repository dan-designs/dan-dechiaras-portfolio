import { useCallback, useEffect, useRef, useState } from 'react';

export interface Citation { id: string; href: string | null; title: string; section: string }
export interface Followup { id: string | null; label: string }
export type ErrorCode = 'unavailable' | 'declined' | 'turn_limit' | 'question_too_long' | 'rate_limited';

export type Message =
  | { role: 'user'; text: string; questionId?: string }
  | { role: 'assistant'; text: string; status: 'streaming' | 'done' | 'error'; citations: Citation[]; followups: Followup[]; error?: ErrorCode };

export const MAX_QUESTION_CHARS = 300;
export const MAX_TURNS = 12;

/** What a visitor reads when there is no answer */
export const ERROR_COPY: Record<ErrorCode, string> = {
  unavailable: "I couldn't answer that just now. Try again in a moment.",
  declined: "I can't help with that one. Try one of the questions below.",
  turn_limit: "That's the end of this conversation. Start over to keep asking.",
  question_too_long: `That question is a bit long. Try it in ${MAX_QUESTION_CHARS} characters or fewer.`,
  rate_limited: "You're asking faster than I can keep up. Give it a minute, then try again.",
};

/** A question to tap */
export const CHIP = 'text-left body-sm text-body border border-line bg-raised hover:border-accent hover:text-ink rounded-xl px-3 py-2 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-50 disabled:pointer-events-none';

const STORAGE_KEY = 'ask-dan:conversation:v1';

const readStored = (): Message[] => {
  try {
    const stored = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || '[]');
    // A reload mid-answer leaves nothing to resume, so drop the unfinished turn
    return Array.isArray(stored) ? stored.filter((m: Message) => m.role === 'user' || m.status !== 'streaming') : [];
  } catch {
    return [];
  }
};

export const knownError = (code: unknown): ErrorCode =>
  code === 'declined' || code === 'turn_limit' || code === 'question_too_long' || code === 'rate_limited' ? code : 'unavailable';

/**
 * The conversation with /api/chat. Lives in sessionStorage, so it survives
 * in-app navigation and reloads but not a new visit.
 */
export function useAskChat(pageContext?: string) {
  // The panel only renders in the browser (it is lazy-loaded), so storage can be read up front
  const [messages, setMessages] = useState<Message[]>(() => (typeof window === 'undefined' ? [] : readStored()));
  const abort = useRef<AbortController | null>(null);
  useEffect(() => {
    try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages)); } catch { /* private mode */ }
  }, [messages]);
  useEffect(() => () => abort.current?.abort(), []);

  const updateLast = (update: (m: Extract<Message, { role: 'assistant' }>) => Partial<Extract<Message, { role: 'assistant' }>>) =>
    setMessages(prev => {
      const last = prev[prev.length - 1];
      if (!last || last.role !== 'assistant') return prev;
      return [...prev.slice(0, -1), { ...last, ...update(last) }];
    });

  const ask = useCallback(async (input: { questionId?: string; question?: string; label: string }, base?: Message[]) => {
    abort.current?.abort();
    const controller = new AbortController();
    abort.current = controller;
    const earlier = (base ?? messages).filter(m => m.role === 'user' || m.status === 'done');
    const history = earlier.map(m => ({ role: m.role, text: m.text }));
    setMessages([
      ...(base ?? messages),
      { role: 'user', text: input.label, questionId: input.questionId },
      { role: 'assistant', text: '', status: 'streaming', citations: [], followups: [] },
    ]);
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionId: input.questionId, question: input.question, pageContext, history }),
        signal: controller.signal,
      });
      if (!response.ok || !response.body) {
        const body = await response.json().catch(() => ({}));
        updateLast(() => ({ status: 'error', error: knownError(body.error) }));
        return;
      }
      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = '';
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += value;
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';
        for (const line of lines) {
          if (!line.trim()) continue;
          const event = JSON.parse(line);
          if (event.type === 'text') updateLast(m => ({ text: m.text + event.text }));
          else if (event.type === 'done') updateLast(() => ({ status: 'done', citations: event.citations, followups: event.followups }));
          else if (event.type === 'error') updateLast(() => ({ status: 'error', error: knownError(event.code) }));
        }
      }
      updateLast(m => (m.status === 'streaming' ? { status: 'error', error: 'unavailable' } : {}));
    } catch (error) {
      if ((error as Error).name === 'AbortError') return;
      updateLast(() => ({ status: 'error', error: 'unavailable' }));
    }
  }, [messages, pageContext]);

  /** Asks the last question again after an error */
  const retry = useCallback(() => {
    const lastUser = [...messages].reverse().find(m => m.role === 'user') as Extract<Message, { role: 'user' }> | undefined;
    if (!lastUser) return;
    const base = messages.slice(0, messages.lastIndexOf(lastUser));
    ask({ questionId: lastUser.questionId, question: lastUser.questionId ? undefined : lastUser.text, label: lastUser.text }, base);
  }, [messages, ask]);

  const reset = useCallback(() => {
    abort.current?.abort();
    setMessages([]);
  }, []);

  const turns = messages.filter(m => m.role === 'user').length;
  const busy = messages.some(m => m.role === 'assistant' && m.status === 'streaming');
  return { messages, ask, retry, reset, turns, busy, atLimit: turns >= MAX_TURNS };
}
