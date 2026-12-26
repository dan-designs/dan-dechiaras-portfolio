import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { loadLab, takeSwitchFocus, useMode, type Mode } from './mode';

export const LAB_EXPLAINER = 'Same work, different instrument. The Lab is an experimental view that keeps changing; Classic is always one click away.';

/** What the Lab is, for someone in Classic deciding whether to go */
const LAB_TIP = 'The same work, played as a step sequencer. It’s an experimental view that keeps changing; Classic is always one click away.';

/** Starts fetching the Lab when someone reaches for the switch, so it is usually there by the click */
export const warmLab = () => { loadLab().catch(() => { /* setMode reports it if the click fails too */ }); };

/** Each view in miniature: a page of cards and text, and a grid of steps */
function ViewIcon({ mode }: { mode: Mode }) {
  return (
    <svg className="mode-switch-icon" viewBox="0 0 20 16" fill="currentColor" aria-hidden="true">
      {mode === 'classic' ? (
        <path d="M0 0h8v9H0zM10 0h10v2H10zM10 3.5h10v2H10zM10 7h6v2h-6zM0 12h20v2H0z" />
      ) : (
        <>
          <path d="M0 0h4v4H0zM10.6 0h4v4h-4zM5.3 6h4v4h-4zM16 12h4v4h-4z" />
          <path opacity="0.4" d="M5.3 0h4v4h-4zM16 0h4v4h-4zM0 6h4v4H0zM10.6 6h4v4h-4zM16 6h4v4h-4zM0 12h4v4H0zM5.3 12h4v4h-4zM10.6 12h4v4h-4z" />
        </>
      )}
    </svg>
  );
}

/**
 * In Classic, says what the Lab is when the pointer rests on Lab, or when the
 * switch takes keyboard focus (arrowing onto Lab would already switch to it).
 * Escape closes it, and the pointer can move onto it. It stays out of the way
 * while the first-visit hint is already saying the same thing.
 */
function useLabTip(enabled: boolean) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const show = () => { if (enabled && !document.querySelector('#lab-hint')) setOpen(true); };
  const hide = () => setOpen(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);
  const tip: ReactNode = enabled && (
    <span className="mode-tip" hidden={!open}>
      <span role="tooltip" id={id} className="mode-tip-text">{LAB_TIP}</span>
    </span>
  );
  return { id: enabled ? id : undefined, tip, show, hide };
}

/**
 * Switches between Classic and the Lab: a mixer's crossfader between two decks,
 * each named and drawn in miniature. A native radio group, so screen readers hear
 * "Site mode, Classic, radio button, checked, 1 of 2". Click a name, click the
 * fader, or drag it. Each instance needs its own id so two on one page never join
 * one group.
 */
export function ModeSwitch({ id }: { id: string }) {
  const { mode, setMode } = useMode();
  // The fader moves the moment it is pressed; the page follows once the other mode is ready
  const [pressed, setPressed] = useState<Mode | null>(null);
  const position = pressed ?? mode;
  const checkedRef = useRef<HTMLInputElement>(null);
  const { id: tipId, tip, show, hide } = useLabTip(mode === 'classic');

  // After a switch the whole page is replaced, so focus returns to this control in the new mode
  useEffect(() => {
    // After a frame, so it lands last even when dev's StrictMode replays the page's own focus effects
    if (checkedRef.current && checkedRef.current.offsetParent !== null && takeSwitchFocus()) requestAnimationFrame(() => checkedRef.current?.focus({ preventScroll: true }));
  }, []);

  const choose = async (next: Mode) => {
    if (next === position) return;
    setPressed(next);
    await setMode(next);
    setPressed(null);
  };

  // Dragging: 0 is Classic and 1 is the Lab. Letting go settles on the nearer end; a plain click crosses over
  const drag = useRef<{ x: number; moved: boolean } | null>(null);
  const [dragAt, setDragAt] = useState<number | null>(null);
  const along = (e: React.PointerEvent) => {
    const { left, width } = e.currentTarget.getBoundingClientRect();
    return Math.min(1, Math.max(0, (e.clientX - left) / width));
  };
  const endDrag = () => { drag.current = null; setDragAt(null); };

  const option = (value: Mode, label: string, extra?: ReactNode) => (
    <label
      className="mode-switch-option"
      onPointerEnter={value === 'lab' ? e => { if (e.pointerType !== 'touch') show(); } : undefined}
      onPointerLeave={value === 'lab' ? hide : undefined}
    >
      <input
        ref={position === value ? checkedRef : undefined}
        type="radio"
        name={`site-mode-${id}`}
        value={value}
        checked={position === value}
        onChange={() => { void choose(value); }}
        aria-describedby={value === 'lab' ? tipId : undefined}
        className="sr-only"
      />
      <ViewIcon mode={value} />
      <span className="mode-switch-name">{label}{extra}</span>
      {value === 'lab' && tip}
    </label>
  );

  return (
    <fieldset
      data-mode-switch
      data-position={position}
      className="mode-switch notranslate"
      onPointerEnter={warmLab}
      onFocus={e => { warmLab(); if (e.target.matches(':focus-visible')) show(); }}
      onBlur={hide}
    >
      <legend className="sr-only">Site mode</legend>{' '}
      {/* The ' ' between parts keeps their words apart in plain text; flex layouts don't draw it */}
      {option('classic', 'Classic')}{' '}
      <span
        className="mode-switch-fader"
        aria-hidden="true"
        data-dragging={dragAt !== null || undefined}
        style={dragAt === null ? undefined : { '--at': dragAt } as React.CSSProperties}
        onPointerDown={e => {
          if (e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX, moved: false };
        }}
        onPointerMove={e => {
          if (!drag.current) return;
          if (Math.abs(e.clientX - drag.current.x) > 4) drag.current.moved = true;
          if (drag.current.moved) setDragAt(along(e));
        }}
        onPointerUp={e => {
          if (!drag.current) return;
          const next: Mode = drag.current.moved ? (along(e) < 0.5 ? 'classic' : 'lab') : position === 'lab' ? 'classic' : 'lab';
          endDrag();
          void choose(next);
        }}
        onPointerCancel={endDrag}
      >
        <span className="mode-switch-cap" />
      </span>{' '}
      {option('lab', 'Lab', <>{' '}<span className="mode-switch-beta">beta</span></>)}
    </fieldset>
  );
}
