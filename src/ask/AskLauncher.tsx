import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { MessageCircle } from 'lucide-react';

// The panel, its question catalog, and the chat client load on first use, so
// they add nothing to the first-load bundle
const loadPanel = () => import('./AskPanel');
const AskPanel = lazy(loadPanel);

const OPEN_KEY = 'ask-dan:open';

/**
 * The tiny floating button that opens "Ask about Dan". Prerendered as a plain
 * button; the panel itself only exists after the first click.
 */
export function AskLauncher({ pageContext, raised }: { pageContext?: string; raised?: boolean }) {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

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
    if (!next) buttonRef.current?.focus();
  }, []);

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
        aria-label="Ask about Dan, beta"
        aria-expanded={open}
        aria-controls="ask-panel"
        className={`fixed right-6 md:right-8 z-50 flex items-center gap-2 rounded-full border border-[#262626] bg-[#0C0D00] text-[#f5f5f5] pl-3.5 pr-4 py-2.5 shadow-[0_8px_30px_rgba(0,0,0,0.5)] hover:border-accent transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${raised ? 'bottom-[148px] md:bottom-24' : 'bottom-[84px] md:bottom-8'} ${open ? 'max-md:hidden' : ''}`}
      >
        <MessageCircle size={18} className="text-accent" aria-hidden="true" />
        <span className="body-sm font-bold"><span className="max-md:hidden">Ask about Dan</span><span className="md:hidden">Ask</span></span>
        <span className="label-sm text-[#111202] bg-accent rounded-full px-1.5 py-px">Beta</span>
      </button>

      {loaded && (
        <div
          id="ask-panel"
          role="dialog"
          aria-label="Ask about Dan"
          hidden={!open}
          className="fixed z-[70] inset-0 md:inset-auto md:right-8 md:bottom-8 md:w-[420px] md:h-[min(680px,calc(100vh-96px))]"
        >
          <Suspense fallback={<div className="h-full bg-[#0C0D00] md:rounded-2xl md:border md:border-[#262626]" />}>
            {/* Stays mounted while closed, so an answer keeps streaming */}
            <AskPanel mode="overlay" active={open} pageContext={pageContext} onClose={() => show(false)} onSourceClick={collapseOnSmallScreens} />
          </Suspense>
        </div>
      )}
    </>
  );
}
