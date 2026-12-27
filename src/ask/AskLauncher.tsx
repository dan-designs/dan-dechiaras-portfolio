import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { ASK_EVENT, announcePanel, onOtherPanel, type AskRequest } from './askEvents';

// The panel, its question catalog, and the chat client load on first use, so
// they add nothing to the first-load bundle
const loadPanel = () => import('./AskPanel');
const AskPanel = lazy(loadPanel);

const OPEN_KEY = 'ask-dan:open';

/**
 * The tiny floating button that opens "Ask AI about Dan". Prerendered as a plain
 * button; the panel itself only exists after the first click.
 */
export function AskLauncher({ pageContext, raised }: { pageContext?: string; raised?: boolean }) {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef(false);
  const [request, setRequest] = useState<(AskRequest & { nonce: number }) | undefined>();

  // Reopen after a reload if the visitor left it open
  useEffect(() => {
    if (sessionStorage.getItem(OPEN_KEY) === '1') { setLoaded(true); setOpen(true); }
  }, []);

  // On a phone the panel is full screen, so the page behind it should not scroll
  useEffect(() => {
    if (!open || !window.matchMedia('(max-width: 767px)').matches) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previous; };
  }, [open]);

  const show = useCallback((next: boolean) => {
    setOpen(next);
    if (next) setLoaded(true);
    try { sessionStorage.setItem(OPEN_KEY, next ? '1' : '0'); } catch { /* private mode */ }
    // Focus moves back after the re-render: on a phone the button is hidden until then
    returnFocus.current = !next;
  }, []);

  useEffect(() => {
    if (!open && returnFocus.current) { returnFocus.current = false; buttonRef.current?.focus(); }
  }, [open]);

  // Classic's settings panel and this one never show together. Focus stays with the settings button
  useEffect(() => { if (open) announcePanel('ask'); }, [open]);
  useEffect(() => onOtherPanel('ask', () => {
    setOpen(false);
    try { sessionStorage.setItem(OPEN_KEY, '0'); } catch { /* private mode */ }
  }), []);

  // "Try it" buttons anywhere on the page open the panel with their question asked
  useEffect(() => {
    const onAsk = (e: Event) => {
      const detail = (e as CustomEvent<AskRequest>).detail;
      if (!detail) return;
      setRequest({ ...detail, nonce: Date.now() });
      show(true);
    };
    window.addEventListener(ASK_EVENT, onAsk);
    return () => window.removeEventListener(ASK_EVENT, onAsk);
  }, [show]);

  // On a phone the panel covers the page, so following a source collapses it
  const collapseOnSmallScreens = useCallback(() => {
    if (window.matchMedia('(max-width: 767px)').matches) show(false);
  }, [show]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => show(!open)}
        onPointerEnter={() => { loadPanel(); }}
        onFocus={() => { loadPanel(); }}
        aria-expanded={open}
        aria-controls="ask-panel"
        data-snow-surface="box"
        className={`fixed right-6 md:right-8 z-50 group flex items-center gap-2.5 rounded-xl border border-line bg-surface text-ink pl-1.5 pr-4 py-1.5 shadow-glow-accent hover:border-accent transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface ${raised ? 'bottom-24' : 'bottom-6 md:bottom-8'} ${open ? 'max-md:hidden' : ''}`}
      >
        <span className="ask-orb flex items-center justify-center w-9 h-9 shrink-0 rounded-full bg-surface text-accent" aria-hidden="true">
          <Sparkles size={18} fill="currentColor" strokeWidth={1.5} />
        </span>
        <span className="flex flex-col items-start leading-tight">
          <span className="body-sm font-bold">Ask AI<span className="max-md:sr-only"> about Dan</span></span>{' '}
          <span className="text-[11px] text-muted">Powered by Claude</span>
        </span>
      </button>

      {loaded && (
        <div
          id="ask-panel"
          role="dialog"
          aria-label="Ask AI about Dan"
          hidden={!open}
          className="fixed z-[70] inset-0 md:inset-auto md:right-8 md:bottom-8 md:w-[420px] md:h-[min(680px,calc(100vh-96px))]"
        >
          <Suspense fallback={<div className="h-full bg-surface md:rounded-2xl md:border md:border-line" />}>
            {/* Stays mounted while closed, so an answer keeps streaming */}
            <AskPanel mode="overlay" active={open} pageContext={pageContext} onClose={() => show(false)} onSourceClick={collapseOnSmallScreens} request={request} />
          </Suspense>
        </div>
      )}
    </>
  );
}
