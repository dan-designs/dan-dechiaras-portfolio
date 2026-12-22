import { useEffect, useRef } from 'react';
import { useView, takeToggleFocus, type View } from './view';

/** A page of text: the traditional, read-top-to-bottom site */
function PageIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true" focusable="false">
      <rect x="3.5" y="1.5" width="11" height="15" rx="1" stroke="currentColor" strokeWidth="1.5" />
      <path d="M6 5.5h6M6 8.5h6M6 11.5h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/** A step grid with three lit steps: the site played as an instrument */
function InstrumentIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true" focusable="false">
      {[0, 1, 2].flatMap(row => [0, 1, 2].map(col => {
        const lit = (row === 0 && col === 0) || (row === 1 && col === 2) || (row === 2 && col === 1);
        return (
          <rect
            key={`${row}-${col}`}
            x={1.5 + col * 5.5}
            y={1.5 + row * 5.5}
            width="4"
            height="4"
            fill={lit ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="1"
          />
        );
      }))}
    </svg>
  );
}

const OPTIONS: { view: View; label: string; hint: string; Icon: () => React.JSX.Element }[] = [
  { view: 'classic', label: 'Page view', hint: 'Page view: the site as pages to read', Icon: PageIcon },
  { view: 'sequencer', label: 'Instrument view', hint: 'Instrument view: the site as a step sequencer', Icon: InstrumentIcon },
];

/**
 * Switches between the page view and the instrument view. A radio group, so
 * screen readers hear "Site view, Page view, radio button, checked, 1 of 2".
 * Each instance needs its own id so two on one page never join one group.
 */
export function ViewToggle({ id, variant }: { id: string; variant: 'classic' | 'sequencer' }) {
  const { view, setView } = useView();
  const checkedRef = useRef<HTMLInputElement>(null);

  // After a switch the whole page is replaced, so focus returns to this control in the new view
  useEffect(() => {
    if (checkedRef.current && checkedRef.current.offsetParent !== null && takeToggleFocus()) checkedRef.current.focus();
  }, []);

  const classic = variant === 'classic';
  return (
    <fieldset className={classic ? 'flex items-center gap-1 border border-[#333] rounded-full p-1' : 'seq-viewtoggle'}>
      <legend className="sr-only">Site view</legend>
      {OPTIONS.map(({ view: value, label, hint, Icon }) => {
        const checked = view === value;
        return (
          <label
            key={value}
            title={hint}
            className={classic
              ? `relative inline-flex items-center justify-center size-8 rounded-full transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-canvas ${checked ? 'bg-accent text-canvas' : 'text-muted hover:text-ink hover:bg-hover'}`
              : 'seq-viewtoggle-option'}
          >
            <input
              ref={checked ? checkedRef : undefined}
              type="radio"
              name={`site-view-${id}`}
              value={value}
              checked={checked}
              onChange={() => setView(value)}
              className="sr-only"
            />
            <Icon />
            <span className="sr-only">{label}</span>
          </label>
        );
      })}
    </fieldset>
  );
}
