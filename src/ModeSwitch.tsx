import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { loadLab, takeSwitchFocus, useMode, type Mode } from './mode';

export const LAB_EXPLAINER = 'Same work, different instrument. The Lab is an experimental view that keeps changing; Classic is always one click away.';

const OPTIONS: { mode: Mode; label: string; beta?: boolean }[] = [
  { mode: 'classic', label: 'Classic' },
  { mode: 'lab', label: 'Lab', beta: true },
];

/** Starts fetching the Lab when someone reaches for the switch, so it is usually there by the click */
export const warmLab = () => { loadLab().catch(() => { /* setMode reports it if the click fails too */ }); };

/**
 * The one-sentence explanation, on hover or keyboard focus. Escape closes it,
 * and the pointer can move onto it. It stays out of the way while the first-visit
 * hint or the Lab's welcome note is already saying the same thing.
 */
function useExplainer() {
  const id = useId();
  const [open, setOpen] = useState(false);
  const show = () => { if (!document.querySelector('#lab-hint, #lab-note')) setOpen(true); };
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);
  const tip: ReactNode = (
    <span className="mode-tip" hidden={!open}>
      <span role="tooltip" id={id} className="mode-tip-text">{LAB_EXPLAINER}</span>
    </span>
  );
  return {
    id,
    tip,
    handlers: {
      onPointerEnter: (e: React.PointerEvent) => { warmLab(); if (e.pointerType !== 'touch') show(); },
      onPointerLeave: () => setOpen(false),
      onFocus: (e: React.FocusEvent) => { warmLab(); if (e.target.matches(':focus-visible')) show(); },
      onBlur: () => setOpen(false),
    },
  };
}

/**
 * Switches between Classic and the Lab: a two-position hardware switch, with
 * both positions always labeled. A native radio group, so screen readers hear
 * "Site mode, Classic, radio button, checked, 1 of 2". Each instance needs its
 * own id so two on one page never join one group.
 */
export function ModeSwitch({ id }: { id: string }) {
  const { mode, setMode } = useMode();
  // The cap moves the moment it is pressed; the page follows once the other mode is ready
  const [pressed, setPressed] = useState<Mode | null>(null);
  const position = pressed ?? mode;
  const checkedRef = useRef<HTMLInputElement>(null);
  const { id: tipId, tip, handlers } = useExplainer();

  // After a switch the whole page is replaced, so focus returns to this control in the new mode
  useEffect(() => {
    // After a frame, so it lands last even when dev's StrictMode replays the page's own focus effects
    if (checkedRef.current && checkedRef.current.offsetParent !== null && takeSwitchFocus()) requestAnimationFrame(() => checkedRef.current?.focus({ preventScroll: true }));
  }, []);

  const choose = async (next: Mode) => {
    setPressed(next);
    await setMode(next);
    setPressed(null);
  };

  return (
    <fieldset data-mode-switch data-position={position} className="mode-switch notranslate" aria-describedby={tipId} {...handlers}>
      <legend className="sr-only">Site mode</legend>{' '}
      <span className="mode-switch-cap" aria-hidden="true" />
      {/* The ' ' between parts keeps their words apart in plain text; flex and grid layouts don't draw it */}
      {OPTIONS.flatMap(({ mode: value, label, beta }) => [
        <label key={value} className="mode-switch-option">
          <input
            ref={position === value ? checkedRef : undefined}
            type="radio"
            name={`site-mode-${id}`}
            value={value}
            checked={position === value}
            onChange={() => { void choose(value); }}
            className="sr-only"
          />
          <span className="mode-switch-led" aria-hidden="true" />
          {label}{' '}
          {beta && <span className="mode-switch-beta">beta</span>}
        </label>,
        ' ',
      ])}
      {tip}
    </fieldset>
  );
}
