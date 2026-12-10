import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, RotateCcw, X } from 'lucide-react';
import { Link } from '../navigation';
import { AUDIENCE_LABELS, questionsFor, type Audience } from '../../bot/questions';
import { MAX_QUESTION_CHARS, useAskChat, type Citation, type ErrorCode, type Message } from './useAskChat';
import type { AskRequest } from './askEvents';

const EMAIL = 'danpdech@gmail.com';

/** Size of the eval suite (npm run eval); keep in step with the Ask AI case study */
const EVAL_CASE_COUNT = 86;

const ERROR_COPY: Record<ErrorCode, string> = {
  unavailable: "I couldn't answer that just now. Try again in a moment.",
  declined: "I can't help with that one. Try one of the questions below.",
  turn_limit: "That's the end of this conversation. Start over to keep asking.",
  question_too_long: `That question is a bit long. Try it in ${MAX_QUESTION_CHARS} characters or fewer.`,
  rate_limited: "You're asking faster than I can keep up. Give it a minute, then try again.",
};

const chip = 'text-left body-sm text-[#d4d4d4] border border-[#262626] bg-[#171717] hover:border-accent hover:text-[#f5f5f5] rounded-xl px-3 py-2 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-50 disabled:pointer-events-none';

/** After the router renders the cited page, bring the cited section into view */
function scrollToSection(section: string) {
  const want = section.trim().toLowerCase();
  let tries = 0;
  const find = () => {
    const heading = [...document.querySelectorAll<HTMLElement>('main h1, main h2, main h3, main h4')]
      .find(h => (h.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase().includes(want));
    if (heading) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      heading.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    } else if (++tries < 10) {
      setTimeout(find, 60);
    }
  };
  setTimeout(find, 60);
}

/** Numbers each cited source in order of first appearance */
function sourceNumbers(citations: Citation[]) {
  return new Map(citations.map((c, i) => [c.id, i + 1]));
}

/** **bold** inside a line of answer text, plus citation markers as numbered links */
function Inline({ text, numbers, citations, onSource }: { text: string; numbers: Map<string, number>; citations: Citation[]; onSource: () => void }) {
  const parts = text.split(/(\[\[[^\]]+\]\]|\*\*[^*]+\*\*|danpdech@gmail\.com)/g).filter(Boolean);
  return (
    <>
      {parts.map((part, i) => {
        const marker = part.match(/^\[\[([^\]]+)\]\]$/);
        if (marker) {
          const n = numbers.get(marker[1]);
          const source = citations.find(c => c.id === marker[1]);
          if (!n) return null;
          return source?.href ? (
            <Link key={i} href={source.href} onClick={() => { onSource(); scrollToSection(source.section); }} className="text-accent font-mono text-[11px] align-super ml-0.5 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm" aria-label={`Source ${n}: ${source.title}, ${source.section}`}>
              {n}
            </Link>
          ) : (
            <span key={i} className="text-[#a3a3a3] font-mono text-[11px] align-super ml-0.5">{n}</span>
          );
        }
        if (part === EMAIL) return <a key={i} href={`mailto:${EMAIL}`} className="text-accent underline underline-offset-2">{EMAIL}</a>;
        if (part.startsWith('**') && part.endsWith('**')) return <strong key={i} className="text-[#f5f5f5] font-bold">{part.slice(2, -2)}</strong>;
        return <React.Fragment key={i}>{part}</React.Fragment>;
      })}
    </>
  );
}

/** Light markdown: paragraphs and "- " lists. Rendered as React nodes, never as HTML. */
function AnswerText({ text, citations, onSource }: { text: string; citations: Citation[]; onSource: () => void }) {
  const numbers = sourceNumbers(citations);
  const blocks = text.trim().split(/\n{2,}/);
  return (
    <div className="flex flex-col gap-3">
      {blocks.map((block, i) => {
        const lines = block.split('\n');
        if (lines.every(l => /^\s*[-*] /.test(l))) {
          return (
            <ul key={i} className="flex flex-col gap-1.5 pl-4 list-disc marker:text-accent">
              {lines.map((l, j) => <li key={j}><Inline text={l.replace(/^\s*[-*] /, '')} numbers={numbers} citations={citations} onSource={onSource} /></li>)}
            </ul>
          );
        }
        return <p key={i}><Inline text={lines.join(' ')} numbers={numbers} citations={citations} onSource={onSource} /></p>;
      })}
    </div>
  );
}

function Sources({ citations, onSource }: { citations: Citation[]; onSource: () => void }) {
  if (!citations.length) return null;
  return (
    <div className="mt-3 pt-3 border-t border-[#262626]">
      <p className="label-sm text-[#a3a3a3] mb-2">Sources</p>
      <ol className="flex flex-col gap-1">
        {citations.map((c, i) => (
          <li key={c.id} className="body-sm text-[#a3a3a3] flex gap-2">
            <span className="font-mono text-accent">{i + 1}</span>
            {c.href ? (
              <Link href={c.href} onClick={() => { onSource(); scrollToSection(c.section); }} className="hover:text-[#f5f5f5] underline underline-offset-2 decoration-[#404040] hover:decoration-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm">
                {c.title}{c.section && c.section !== c.title ? `: ${c.section}` : ''}
              </Link>
            ) : (
              <span>{c.title}{c.section && c.section !== c.title ? `: ${c.section}` : ''} (Dan's notes)</span>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

function Thinking() {
  return (
    <span className="inline-flex items-center gap-1 text-[#a3a3a3] body-sm">
      Thinking
      <span className="inline-flex gap-0.5" aria-hidden="true">
        {[0, 1, 2].map(i => <span key={i} className="w-1 h-1 rounded-full bg-accent motion-safe:animate-pulse" style={{ animationDelay: `${i * 150}ms` }} />)}
      </span>
    </span>
  );
}

const plainText = (text: string) => text.replace(/\[\[[^\]]+\]\]/g, '').replace(/\*\*/g, '');

export default function AskPanel({ mode, active = true, pageContext, onClose, onSourceClick, request }: {
  mode: 'overlay' | 'page';
  /** Overlay only: whether the panel is showing (focus moves in each time it opens) */
  active?: boolean;
  pageContext?: string;
  onClose?: () => void;
  /** Overlay on a small screen: collapse so the visitor can see the page */
  onSourceClick?: () => void;
  /** A question sent from elsewhere on the page (askAI); a new nonce asks it */
  request?: AskRequest & { nonce: number };
}) {
  const { messages, ask, retry, reset, turns, busy, atLimit } = useAskChat(pageContext);
  const [draft, setDraft] = useState('');
  const [audience, setAudience] = useState<Exclude<Audience, 'overview' | 'project'> | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const headingRef = useRef<HTMLHeadingElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { if (mode === 'overlay' && active) headingRef.current?.focus(); }, [mode, active]);

  // Keep the newest text in view while it streams
  useEffect(() => {
    const el = scrollRef.current;
    if (el && messages.length) el.scrollTop = el.scrollHeight;
  }, [messages]);

  // Screen readers hear each answer once, when it is complete, not token by token
  const last = messages[messages.length - 1];
  useEffect(() => {
    if (last?.role !== 'assistant') return;
    if (last.status === 'done') setAnnouncement(`Answer: ${plainText(last.text)}`);
    else if (last.status === 'error' && last.error) setAnnouncement(ERROR_COPY[last.error]);
  }, [last?.role === 'assistant' ? last.status : null]); // eslint-disable-line react-hooks/exhaustive-deps

  // A "Try it" button elsewhere on the page asked something: send it as if tapped here
  useEffect(() => {
    if (!request || busy || atLimit) return;
    ask({ questionId: request.questionId, question: request.questionId ? undefined : request.question, label: request.label });
  }, [request?.nonce]); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (q: { id: string | null; label: string }) => {
    if (busy || atLimit) return;
    ask(q.id ? { questionId: q.id, label: q.label } : { question: q.label, label: q.label });
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || busy || atLimit || text.length > MAX_QUESTION_CHARS) return;
    ask({ question: text, label: text });
    setDraft('');
  };

  const projectQuestions = pageContext ? questionsFor('project', pageContext).filter(q => q.contextRoutes) : [];
  const asked = new Set(messages.flatMap(m => (m.role === 'user' && m.questionId ? [m.questionId] : [])));
  const remaining = MAX_QUESTION_CHARS - draft.length;
  const isOverlay = mode === 'overlay';

  return (
    <section
      aria-labelledby="ask-heading"
      className={`flex flex-col bg-[#0C0D00] text-[#d4d4d4] ${isOverlay ? 'h-full md:rounded-2xl md:border md:border-[#262626] md:shadow-[0_20px_60px_rgba(0,0,0,0.6)]' : 'border border-[#262626] rounded-2xl min-h-[560px] max-h-[75vh]'}`}
      onKeyDown={e => { if (e.key === 'Escape' && onClose) { e.stopPropagation(); onClose(); } }}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 px-5 pt-4 pb-3 border-b border-[#262626]">
        <div className="flex flex-col gap-1">
          <h2 id="ask-heading" ref={headingRef} tabIndex={-1} className="heading-5 text-[#f5f5f5] focus:outline-none">{isOverlay ? 'Ask AI about Dan' : 'Start with a question'}</h2>
          <Link href="/work/ask-ai" onClick={() => onSourceClick?.()} className="self-start text-xs text-muted underline underline-offset-2 decoration-line hover:text-ink hover:decoration-accent rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
            Built with Claude. {EVAL_CASE_COUNT} evals. Read how.
          </Link>
          <p className="body-sm text-[#a3a3a3]">I'm still learning!</p>
        </div>
        <div className="flex items-center gap-1">
          {messages.length > 0 && (
            <button type="button" onClick={() => { reset(); setAudience(null); inputRef.current?.focus(); }} className="flex items-center gap-1.5 label-sm text-[#a3a3a3] hover:text-[#f5f5f5] px-2 py-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
              <RotateCcw size={14} aria-hidden="true" /> Start over
            </button>
          )}
          {onClose && (
            <button type="button" onClick={onClose} aria-label="Close Ask AI about Dan" className="p-2 text-[#a3a3a3] hover:text-[#f5f5f5] rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
              <X size={18} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Conversation */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-5 body-sm">
        {messages.length === 0 ? (
          <div className="flex flex-col gap-5">
            <p className="body-sm text-[#d4d4d4]">Ask about Dan's work. Answers are AI-generated from this site and cite their sources.</p>

            {projectQuestions.length > 0 && (
              <div className="flex flex-col gap-2">
                <p className="label-sm text-[#a3a3a3]">About this project</p>
                {projectQuestions.map(q => <button key={q.id} type="button" className={chip} onClick={() => choose(q)}>{q.label}</button>)}
              </div>
            )}

            <div className="flex flex-col gap-2">
              <p className="label-sm text-[#a3a3a3]">Quick overview</p>
              {questionsFor('overview').map(q => <button key={q.id} type="button" className={chip} onClick={() => choose(q)}>{q.label}</button>)}
            </div>

            <div className="flex flex-col gap-2">
              <p className="label-sm text-[#a3a3a3]">Or start from who you are</p>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(AUDIENCE_LABELS) as (keyof typeof AUDIENCE_LABELS)[]).map(a => (
                  <button
                    key={a}
                    type="button"
                    aria-expanded={audience === a}
                    aria-controls="ask-audience-questions"
                    onClick={() => setAudience(audience === a ? null : a)}
                    className={`body-sm rounded-full px-3 py-1.5 border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${audience === a ? 'border-accent text-accent' : 'border-[#262626] text-[#d4d4d4] hover:border-[#404040]'}`}
                  >
                    {AUDIENCE_LABELS[a]}
                  </button>
                ))}
              </div>
              <div id="ask-audience-questions" className="flex flex-col gap-2">
                {audience && questionsFor(audience).map(q => <button key={q.id} type="button" className={chip} onClick={() => choose(q)}>{q.label}</button>)}
              </div>
            </div>
          </div>
        ) : (
          messages.map((m: Message, i) =>
            m.role === 'user' ? (
              <p key={i} className="self-end max-w-[85%] bg-[#171717] border border-[#262626] rounded-2xl rounded-br-md px-3.5 py-2 text-[#f5f5f5]">{m.text}</p>
            ) : (
              <div key={i} className="flex flex-col">
                {m.status === 'streaming' && !m.text && <Thinking />}
                {m.text && <AnswerText text={m.text} citations={m.citations} onSource={() => onSourceClick?.()} />}
                {m.status === 'error' && m.error && (
                  <div className="flex flex-col gap-2 border-l-2 border-accent pl-3">
                    <p>{ERROR_COPY[m.error]}</p>
                    <p className="text-[#a3a3a3]">You can always email Dan at <a href={`mailto:${EMAIL}`} className="text-accent underline underline-offset-2">{EMAIL}</a>.</p>
                    {(m.error === 'unavailable' || m.error === 'rate_limited') && i === messages.length - 1 && (
                      <button type="button" onClick={retry} className="self-start label-sm text-accent border border-accent rounded-full px-3 py-1.5 hover:bg-accent hover:text-[#111202] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">Try again</button>
                    )}
                  </div>
                )}
                {m.status === 'done' && <Sources citations={m.citations} onSource={() => onSourceClick?.()} />}
                {m.status === 'done' && i === messages.length - 1 && !atLimit && m.followups.filter(f => !f.id || !asked.has(f.id)).length > 0 && (
                  <div className="flex flex-col gap-2 mt-4">
                    <p className="label-sm text-[#a3a3a3]">Keep going</p>
                    {m.followups.filter(f => !f.id || !asked.has(f.id)).map(f => (
                      <button key={f.id ?? f.label} type="button" className={chip} onClick={() => choose(f)}>{f.label}</button>
                    ))}
                  </div>
                )}
              </div>
            )
          )
        )}
        {atLimit && !busy && (
          <div className="flex flex-col gap-2 border-l-2 border-accent pl-3">
            <p>{ERROR_COPY.turn_limit}</p>
            <p className="text-[#a3a3a3]">Or email Dan at <a href={`mailto:${EMAIL}`} className="text-accent underline underline-offset-2">{EMAIL}</a>.</p>
          </div>
        )}
      </div>

      {/* Free text: secondary to the curated questions */}
      <div className="px-5 pt-3 pb-4 border-t border-[#262626] flex flex-col gap-2">
        <form onSubmit={submit} className="flex items-center gap-2">
          <label htmlFor="ask-input" className="sr-only">Ask your own question</label>
          <input
            id="ask-input"
            ref={inputRef}
            value={draft}
            onChange={e => setDraft(e.target.value.slice(0, MAX_QUESTION_CHARS))}
            maxLength={MAX_QUESTION_CHARS}
            disabled={atLimit}
            placeholder={atLimit ? 'Start over to ask more' : 'Or ask your own question'}
            aria-describedby="ask-counter ask-disclosure"
            className="flex-1 min-w-0 bg-[#111202] border border-[#262626] rounded-xl px-3 py-2.5 body-sm text-[#f5f5f5] placeholder:text-[#737373] focus:outline-none focus:border-accent disabled:opacity-50"
          />
          <button type="submit" disabled={!draft.trim() || busy || atLimit} aria-label="Send question" className="shrink-0 w-10 h-10 flex items-center justify-center rounded-xl bg-accent text-[#111202] hover:bg-accent-dark disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C0D00] focus-visible:ring-accent">
            <ArrowUp size={18} aria-hidden="true" />
          </button>
        </form>
        <p id="ask-counter" className={`font-mono text-[11px] text-right ${remaining <= 50 ? 'text-[#a3a3a3]' : 'sr-only'}`}>
          {remaining} characters left
        </p>
        <p id="ask-disclosure" className="text-[11px] leading-snug text-[#a3a3a3]">
          AI-generated from this site and can make mistakes. Conversations are logged anonymously to improve answers.{' '}
          {mode === 'overlay' && <Link href="/ask" onClick={() => onSourceClick?.()} className="underline underline-offset-2 hover:text-[#f5f5f5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm">How this works</Link>}
        </p>
        <span className="sr-only" aria-live="polite">{announcement}</span>
        {turns > 0 && <span className="sr-only">{`Question ${turns} of 12`}</span>}
      </div>
    </section>
  );
}
