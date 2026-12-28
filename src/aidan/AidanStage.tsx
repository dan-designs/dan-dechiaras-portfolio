import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowUp, Pause, Play, Square, Volume2, VolumeX } from 'lucide-react';
import { questionsFor } from '../../bot/questions';
import { CHIP, ERROR_COPY, MAX_QUESTION_CHARS, MAX_TURNS, type Citation, type ErrorCode, type Followup } from '../ask/useAskChat';
import { FOCUS_RING } from '../components/ui';
import { Link } from '../navigation';
import { AskError, askAidan, type Reply, type Turn } from './askAidan';
import { createVoiceControl } from './voiceControl';
import { DISPLAY_NAME } from './name';
import type { Engine, RGB } from './engine/aidan.js';

type Phase = 'rest' | 'thinking' | 'answering';

const HEAD_URL = '/aidan/head.json?v=1';
/** With reduced motion, how long the sand has to fall back before it holds still */
const CALM_AFTER_MS = 4000;

const ICON_BUTTON = `flex size-11 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-muted transition-colors duration-200 hover:border-accent hover:text-accent ${FOCUS_RING}`;
const FIELD = 'min-w-0 rounded-xl border border-line bg-surface text-ink placeholder:text-muted focus:outline-none focus:border-accent';

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The current mode's colors, as the engine wants them: RGB from 0 to 1 */
function tokenColors() {
  const probe = document.createElement('i');
  document.body.append(probe);
  const read = (token: string) => {
    probe.style.color = `var(${token})`;
    return (getComputedStyle(probe).color.match(/[\d.]+/g) ?? ['1', '1', '1']).slice(0, 3).map(n => Number(n) / 255) as RGB;
  };
  const colors = { ink: read('--color-ink'), think: read('--color-accent'), answer: read('--color-accent-dark') };
  probe.remove();
  return colors;
}

/** One link per page the answer drew on */
const sourcePages = (citations: Citation[]) =>
  citations.filter((c, i) => c.href && citations.findIndex(other => other.href === c.href) === i).slice(0, 3);

/** The sand, the captions and the chat box. Without WebGL, or while motion is paused, the captions and voice work alone */
export default function AidanStage() {
  const [phase, setPhase] = useState<Phase>('rest');
  const [draft, setDraft] = useState('');
  const [reply, setReply] = useState<Reply | null>(null);
  const [spoken, setSpoken] = useState(0);
  const [error, setError] = useState<ErrorCode | null>(null);
  const [notice, setNotice] = useState('');
  const [muted, setMuted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hasSand, setHasSand] = useState(false);
  const [voices, setVoices] = useState<string[]>([]);
  const [voiceName, setVoiceName] = useState('');
  const [turns, setTurns] = useState(0);

  const [voice] = useState(createVoiceControl);
  const stage = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const engine = useRef<Engine | null>(null);
  const request = useRef<AbortController | null>(null);
  const history = useRef<Turn[]>([]);
  const lastSent = useRef(-Infinity);
  const calm = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // Read inside callbacks that outlive a render
  const live = useRef({ muted, paused, silencing: false });
  live.current.muted = muted;
  live.current.paused = paused;

  // The engine reads window and is large, so it loads here and nowhere else
  useEffect(() => {
    let gone = false;
    const canvas = document.createElement('canvas');
    canvas.className = 'absolute inset-0 h-full w-full cursor-grab touch-pan-y';
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', `Grains of sand that gather into ${DISPLAY_NAME}'s face as he answers`);
    import('./engine/aidan.js').then(({ createAidan }) => {
      if (gone || !stage.current) return;
      stage.current.append(canvas);
      try {
        const made = createAidan(canvas, {
          headUrl: HEAD_URL,
          voice,
          onProgress: count => setSpoken(count),
          onVoiceBlocked: () => { if (!live.current.silencing) setNotice("The voice didn't start. Captions carry on without it."); },
        });
        made.setColors(tokenColors(), true);
        made.loaded.catch(() => { /* No face: the captions still carry the answer */ });
        if (reducedMotion()) made.pause();
        engine.current = made;
        setHasSand(true);
      } catch {
        canvas.remove(); // no WebGL: text only
      }
    }).catch(() => { /* the engine didn't load: text only */ });
    return () => {
      gone = true;
      clearTimeout(calm.current);
      request.current?.abort();
      voice.cancel();
      engine.current?.destroy();
      engine.current = null;
      canvas.remove();
    };
  }, [voice]);

  // The list arrives late in most browsers, and differs by device
  useEffect(() => {
    let gone = false;
    voice.onVoices(() => {
      if (gone) return;
      setVoices([...new Set(voice.voices())]);
      setVoiceName(voice.current() ?? '');
    });
    return () => { gone = true; };
  }, [voice]);

  const wake = () => {
    clearTimeout(calm.current);
    if (!live.current.paused) engine.current?.resume();
  };
  const settle = useCallback(() => {
    setPhase('rest');
    if (live.current.paused) return;
    engine.current?.rest();
    clearTimeout(calm.current);
    if (reducedMotion()) calm.current = setTimeout(() => engine.current?.pause(), CALM_AFTER_MS);
  }, []);

  /** Stops the sound; what is left of the answer goes on as captions */
  const silence = () => {
    live.current.silencing = true;
    voice.silence();
    live.current.silencing = false;
  };

  /** Resolves when the answer has been said, or shown if there is nothing to say it with */
  const present = (text: string): Promise<unknown> => {
    const speak = !live.current.muted;
    if (engine.current && !live.current.paused) return engine.current.answer(text, { speak });
    if (!speak || !voice.supported) { setSpoken(text.length); return Promise.resolve(); }
    return new Promise<void>(resolve => voice.speak(text, {
      onWord: index => setSpoken(index),
      onBlocked: () => { if (!live.current.silencing) setNotice("The voice didn't start. Captions carry on without it."); },
      onEnd: () => { setSpoken(text.length); resolve(); },
    }));
  };

  const ask = async (question: Followup) => {
    if (turns >= MAX_TURNS) { setError('turn_limit'); return; }
    // Before any await: Safari only allows sound that starts from the visitor's own tap or key
    if (!live.current.muted) voice.unlock();
    request.current?.abort();
    voice.cancel();
    const mine = new AbortController();
    request.current = mine;
    wake();
    if (!live.current.paused) engine.current?.think();
    setPhase('thinking');
    setReply(null);
    setSpoken(0);
    setError(null);
    setNotice('');
    // A phone's keyboard would cover the face
    if (window.matchMedia('(pointer: coarse)').matches) input.current?.blur();
    try {
      const answer = await askAidan(question.id ? { questionId: question.id } : { question: question.label }, history.current, mine.signal);
      if (mine.signal.aborted) return;
      history.current = [...history.current, { role: 'user', text: question.label }, { role: 'assistant', text: answer.text }];
      setTurns(n => n + 1);
      setReply(answer);
      setPhase('answering');
      await present(answer.text);
    } catch (failure) {
      if (mine.signal.aborted) return;
      setError(failure instanceof AskError ? failure.code : 'unavailable');
    }
    if (mine.signal.aborted) return;
    request.current = null;
    settle();
  };

  const stop = useCallback(() => {
    if (!request.current) return;
    request.current.abort();
    request.current = null;
    voice.cancel();
    setSpoken(Infinity);
    settle();
  }, [voice, settle]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') stop(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [stop]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    // A double Enter must not ask, and pay for, the same question twice
    if (!text || e.timeStamp - lastSent.current < 500) return;
    lastSent.current = e.timeStamp;
    setDraft('');
    void ask({ id: null, label: text.slice(0, MAX_QUESTION_CHARS) });
  };

  const toggleMute = () => {
    if (muted) voice.unlock(); else silence();
    setNotice('');
    setMuted(!muted);
  };

  const togglePause = () => {
    if (paused) {
      setPaused(false);
      if (reducedMotion() && phase === 'rest') return;
      if (phase === 'rest') engine.current?.rest();
      else if (phase === 'thinking') engine.current?.think();
      engine.current?.resume();
      return;
    }
    // A frozen face can't finish speaking, so the whole answer shows at once
    if (phase === 'answering') stop();
    clearTimeout(calm.current);
    setPaused(true);
    engine.current?.pause();
  };

  const startOver = () => {
    history.current = [];
    setTurns(0);
    setReply(null);
    setError(null);
    input.current?.focus();
  };

  const busy = phase !== 'rest';
  const suggestions: Followup[] = reply?.followups.length ? reply.followups.slice(0, 2) : questionsFor('overview').slice(0, 3);
  const pages = reply ? sourcePages(reply.citations) : [];
  const link = `text-accent underline underline-offset-2 hover:text-accent-dark rounded-sm ${FOCUS_RING}`;

  return (
    <>
      <div ref={stage} className="absolute inset-0" />
      <div className="relative z-10 order-2 mx-auto mt-auto flex w-full max-w-2xl flex-col gap-3 px-6 pt-4 pointer-events-none [&>*]:pointer-events-auto">
        {(phase === 'thinking' || reply || error) && (
          <div className="mx-auto max-h-[36dvh] max-w-full overflow-y-auto rounded-xl border border-line bg-surface/90 px-4 py-3 text-center">
            {phase === 'thinking' && <p className="label-base text-muted">Thinking</p>}
            {reply && (
              <>
                <p className="label-base text-muted" aria-hidden="true">{phase === 'answering' ? 'Answering' : 'AI answer'}</p>
                <p className="body-base mt-1 text-muted" aria-hidden="true">
                  <span className="text-ink">{phase === 'rest' ? reply.text : reply.text.slice(0, spoken)}</span>
                  {phase !== 'rest' && reply.text.slice(spoken)}
                </p>
                <p className="body-sm mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1">
                  {pages.map(c => <Link key={c.id} href={c.href!} className={link}>{c.title}</Link>)}
                  {(!pages.length || /contact/i.test(reply.text)) && <Link href="/connect" className={link}>Contact Dan</Link>}
                </p>
              </>
            )}
            {error && <p className="body-sm text-body" role="alert">{ERROR_COPY[error]}</p>}
            {error === 'turn_limit' && <button type="button" onClick={startOver} className={`body-sm mt-2 font-bold ${link}`}>Start over</button>}
          </div>
        )}
        {/* Screen readers hear each answer once, whole, instead of word by word */}
        <p className="sr-only" aria-live="polite">{phase === 'thinking' ? `${DISPLAY_NAME} is thinking.` : reply ? `${DISPLAY_NAME}, AI answer: ${reply.text}` : ''}</p>
        {notice && <p role="status" className="mx-auto rounded-xl bg-surface/90 px-3 py-1 text-center text-xs text-muted">{notice}</p>}

        {!busy && error !== 'turn_limit' && (
          <ul aria-label="Suggested questions" className="flex flex-wrap justify-center gap-2">
            {suggestions.map(q => (
              <li key={q.id ?? q.label}><button type="button" onClick={() => void ask(q)} className={CHIP}>{q.label}</button></li>
            ))}
          </ul>
        )}

        <form onSubmit={submit} className="flex items-center gap-2">
          <label htmlFor="aidan-question" className="sr-only">Ask {DISPLAY_NAME} a question</label>
          <input
            id="aidan-question"
            ref={input}
            value={draft}
            onChange={e => setDraft(e.target.value)}
            maxLength={MAX_QUESTION_CHARS}
            autoComplete="off"
            enterKeyHint="send"
            placeholder={`Ask ${DISPLAY_NAME} about Dan's work`}
            className={`${FIELD} h-12 flex-1 px-4 text-base`}
          />
          <button type="submit" disabled={!draft.trim()} aria-label="Send question" className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-accent text-canvas hover:bg-accent-dark disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface">
            <ArrowUp size={18} aria-hidden="true" />
          </button>
        </form>

        <div className="flex items-center justify-center gap-2">
          <button type="button" onClick={stop} disabled={!busy} aria-label="Stop" title="Stop" className={`${ICON_BUTTON} disabled:pointer-events-none disabled:opacity-40`}>
            <Square size={16} aria-hidden="true" />
          </button>
          {voice.supported && (
            <button type="button" onClick={toggleMute} aria-label={muted ? 'Turn voice on' : 'Turn voice off'} title={muted ? 'Turn voice on' : 'Turn voice off'} className={ICON_BUTTON}>
              {muted ? <VolumeX size={18} aria-hidden="true" /> : <Volume2 size={18} aria-hidden="true" />}
            </button>
          )}
          {hasSand && (
            <button type="button" onClick={togglePause} aria-label={paused ? 'Resume motion' : 'Pause motion'} title={paused ? 'Resume motion' : 'Pause motion'} className={ICON_BUTTON}>
              {paused ? <Play size={18} aria-hidden="true" /> : <Pause size={18} aria-hidden="true" />}
            </button>
          )}
          {voices.length > 0 ? (
            <>
              <label htmlFor="aidan-voice" className="sr-only">Voice</label>
              <select id="aidan-voice" value={voiceName} onChange={e => { voice.choose(e.target.value); setVoiceName(e.target.value); }} className={`${FIELD} h-11 w-40 px-3 text-sm`}>
                {voices.map(name => <option key={name}>{name}</option>)}
              </select>
            </>
          ) : <span className="text-xs text-muted">Captions are on</span>}
        </div>
      </div>
    </>
  );
}
