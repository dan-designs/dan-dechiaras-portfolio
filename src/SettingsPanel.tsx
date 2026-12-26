import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Settings } from 'lucide-react';

/**
 * Desktop settings: a small panel under its own button. It isn't modal and doesn't
 * dim the page, so a change like the A11Y X-Ray can be seen as it is made. Escape,
 * a click elsewhere, or tabbing past the end closes it.
 */
export function SettingsPanel({ className, xrayOn, children }: { className: string; xrayOn: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  return (
    <div
      ref={wrapRef}
      className="relative hidden lg:block"
      onBlur={e => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
    >
      <button ref={buttonRef} type="button" className={className} onClick={() => setOpen(!open)} aria-expanded={open} aria-controls={open ? 'site-settings' : undefined} title="Settings">
        <Settings size={20} aria-hidden="true" />
        <span className="sr-only">Settings{xrayOn && ', X-Ray on'}</span>
        {xrayOn && <span className="absolute right-0 top-0 h-2.5 w-2.5 rounded-full bg-accent ring-2 ring-canvas" aria-hidden="true" />}
      </button>
      {open && (
        <div id="site-settings" role="group" aria-label="Settings" className="absolute right-0 top-full mt-3 w-80 max-h-[calc(100dvh-5.5rem)] overflow-y-auto overscroll-contain rounded-2xl border border-line bg-surface shadow-xl p-5 space-y-6">
          {children}
        </div>
      )}
    </div>
  );
}
