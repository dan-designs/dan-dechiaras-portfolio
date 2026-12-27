import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Settings } from 'lucide-react';
import { announcePanel, onOtherPanel } from './ask/askEvents';

/**
 * Settings: a quiet button at the bottom left, level with Ask AI, and a small panel
 * that opens above it. The panel isn't modal and doesn't dim the page, so a change like
 * the X-Ray can be seen as it is made. Escape, a click elsewhere, the button, tabbing
 * past the end, or opening Ask AI closes it.
 *
 * While the X-Ray is on, its own panel takes the bottom of a phone, so the button steps
 * aside; on tablets its sidebar takes the left edge, so the button moves clear of it.
 */
export function SettingsPanel({ xrayOn, raised, xrayLabel, children }: {
  xrayOn: boolean;
  /** Level with an Ask AI button that sits above a case study's own button */
  raised: boolean;
  /** The X-Ray's note about this button */
  xrayLabel: ReactNode;
  /** The settings; close() shuts the panel and puts focus on the button */
  children: (close: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    buttonRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => onOtherPanel('settings', () => setOpen(false)), []);

  useEffect(() => {
    if (!open) return;
    announcePanel('settings');
    // Safari doesn't focus a button when it is clicked, and closing Ask AI can drop focus
    buttonRef.current?.focus({ preventScroll: true });
    const outside = (e: PointerEvent) => {
      if (wrapRef.current?.contains(e.target as Node)) return;
      setOpen(false);
      // Once the click has landed: focus goes to what was clicked, or back to the button if that can't take it
      document.addEventListener('click', () => {
        if (document.activeElement === document.body) buttonRef.current?.focus({ preventScroll: true });
      }, { once: true });
    };
    const escape = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open, close]);

  return (
    <div
      ref={wrapRef}
      className={`fixed left-6 md:left-8 z-50 print:hidden ${raised ? 'bottom-24' : 'bottom-6 md:bottom-8'} ${xrayOn ? 'max-md:hidden md:max-lg:left-[344px]' : ''}`}
      onBlur={e => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
    >
      {/* 50px, the height of the Ask AI button */}
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls={open ? 'site-settings' : undefined}
        title="Settings"
        className={`relative flex size-[50px] items-center justify-center rounded-xl border bg-surface transition-colors duration-200 active:bg-chip focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface ${xrayOn ? 'border-accent text-accent' : 'border-line-strong text-muted hover:border-faint hover:text-ink'}`}
      >
        <Settings size={20} aria-hidden="true" />
        <span className="sr-only">Settings{xrayOn && ', X-Ray on'}</span>
        {xrayOn && <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-accent ring-2 ring-canvas" aria-hidden="true" />}
      </button>
      {open ? (
        <div
          id="site-settings"
          role="group"
          aria-label="Settings"
          className={`absolute bottom-full left-0 mb-3 w-80 max-w-[calc(100vw-3rem)] overflow-y-auto overscroll-contain rounded-2xl border border-line bg-surface shadow-xl p-5 space-y-6 ${raised ? 'max-h-[calc(100dvh-11rem)]' : 'max-h-[calc(100dvh-7rem)]'}`}
        >
          {children(close)}
        </div>
      ) : xrayOn && <div className="absolute bottom-0 left-full ml-3 w-72">{xrayLabel}</div>}
    </div>
  );
}
