import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { FOCUS_RING } from '../components/ui';
import { Link } from '../navigation';
import { getPageMeta } from '../seo';
import { AIDAN_PATH, AIDAN_TAGLINE } from './config';
import { DISPLAY_NAME } from './name';

// The sand, the voice and the chat load only when this page opens, and never while prerendering
const AidanStage = lazy(() => import('./AidanStage'));

/**
 * /aidan: a full-screen page in both modes, without the site's header and footer.
 * What is prerendered is only this frame: the name, what Aidan is, and the way out.
 */
export function AidanPage({ cameFrom }: { cameFrom: string | null }) {
  const [mounted, setMounted] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    setMounted(true);
    document.title = getPageMeta(AIDAN_PATH).title;
    window.scrollTo(0, 0);
    if (cameFrom !== null) heading.current?.focus({ preventScroll: true });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Holds the Alpha line at the bottom until the rest arrives
  const space = <div className="order-2 flex-1" />;

  return (
    <main id="main-content" className="relative flex h-dvh min-h-[520px] flex-col overflow-hidden bg-canvas font-sans text-ink">
      <div className="relative z-10 order-1 flex items-start justify-between gap-4 px-6 pt-6 md:px-8 md:pt-8 pointer-events-none">
        <div>
          <h1 ref={heading} tabIndex={-1} className="heading-3 notranslate focus:outline-none">
            <span className="sr-only">{DISPLAY_NAME}</span>{' '}
            <span aria-hidden="true"><span className="text-accent">{DISPLAY_NAME.slice(0, 2)}</span>{DISPLAY_NAME.slice(2)}</span>
          </h1>
          <p className="body-sm text-muted">{AIDAN_TAGLINE}</p>
        </div>
        <Link
          href={cameFrom ?? '/'}
          onClick={e => {
            // Back to the page they came from, rather than a second copy of it in their history
            if (cameFrom === null || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            e.preventDefault();
            window.history.back();
          }}
          className={`pointer-events-auto inline-flex h-11 items-center gap-2 rounded-lg px-3 text-sm font-bold text-ink transition-colors duration-200 hover:bg-hover hover:text-accent ${FOCUS_RING}`}
        >
          <X size={18} aria-hidden="true" />Close
        </Link>
      </div>
      {mounted ? <Suspense fallback={space}><AidanStage /></Suspense> : space}
      <p className="relative z-10 order-3 mx-auto w-full max-w-2xl px-6 pb-4 pt-2 text-center text-xs text-muted">
        Alpha. {DISPLAY_NAME} is an {AIDAN_TAGLINE}. Answers are AI-generated, voice is robotic.
      </p>
    </main>
  );
}
