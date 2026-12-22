import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { MODE_KEY, useMode } from './mode';

const HINT_KEY = 'dd-lab-hint';

/** One invitation to the Lab, on a first visit to Classic. Shown once, then never again; not a dialog, and it never takes focus */
export function LabHint() {
  const { setMode } = useMode();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      // Someone who has used the switch already knows; without storage "once" can't be kept, so it stays quiet
      if (localStorage.getItem(MODE_KEY) || localStorage.getItem(HINT_KEY)) return;
      localStorage.setItem(HINT_KEY, 'shown');
      setOpen(true);
    } catch { /* storage is off */ }
  }, []);

  if (!open) return null;
  const dismiss = () => {
    setOpen(false);
    // Focus was on a button that is going away: hand it to the nearest visible control in the header
    const header = document.querySelector('[data-site-header]');
    const next = [...(header?.querySelectorAll<HTMLElement>('[data-mode-switch] input:checked, [aria-label="Toggle navigation menu"]') ?? [])].find(el => el.offsetParent !== null);
    next?.focus({ preventScroll: true });
  };
  return (
    <section
      aria-label="About the Lab"
      onKeyDown={e => { if (e.key === 'Escape') dismiss(); }}
      className="absolute top-full right-4 md:right-8 mt-3 w-[min(20rem,calc(100vw-2rem))] bg-surface border border-line rounded-2xl p-4 pr-12 shadow-xl z-40 print:hidden"
    >
      <p className="text-sm text-body">
        <strong className="text-ink">New: the Lab.</strong> The same work, played as a step sequencer.
      </p>
      <button type="button" onClick={() => setMode('lab')} className="mt-3 inline-flex items-center border-2 border-accent rounded-sm px-3 py-1.5 text-sm font-semibold text-ink hover:bg-accent hover:text-canvas transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface">
        Try the Lab
      </button>
      <button type="button" onClick={dismiss} aria-label="Dismiss" className="absolute top-2 right-2 size-8 inline-flex items-center justify-center rounded-sm text-muted hover:text-ink cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
        <X size={16} aria-hidden="true" />
      </button>
    </section>
  );
}
