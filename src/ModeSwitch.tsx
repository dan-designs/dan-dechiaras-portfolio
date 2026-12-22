import { useEffect, useRef } from 'react';
import { useMode, takeSwitchFocus, type Mode } from './mode';

const OPTIONS: { mode: Mode; label: string; beta?: boolean }[] = [
  { mode: 'classic', label: 'Classic' },
  { mode: 'lab', label: 'Lab', beta: true },
];

export const LAB_EXPLAINER = 'Same work, different instrument. The Lab is an experimental view that keeps changing; Classic is always one click away.';

/**
 * Switches between Classic and the Lab. A radio group, so screen readers hear
 * "Site mode, Classic, radio button, checked, 1 of 2". Each instance needs its
 * own id so two on one page never join one group.
 */
export function ModeSwitch({ id, variant }: { id: string; variant: Mode }) {
  const { mode, setMode } = useMode();
  const checkedRef = useRef<HTMLInputElement>(null);

  // After a switch the whole page is replaced, so focus returns to this control in the new mode
  useEffect(() => {
    if (checkedRef.current && checkedRef.current.offsetParent !== null && takeSwitchFocus()) checkedRef.current.focus({ preventScroll: true });
  }, []);

  const classic = variant === 'classic';
  return (
    <fieldset title={LAB_EXPLAINER} data-mode-switch className={classic ? 'flex items-center border border-[#333] rounded-full p-0.5' : 'seq-modeswitch'}>
      <legend className="sr-only">Site mode</legend>
      {OPTIONS.map(({ mode: value, label, beta }) => {
        const checked = mode === value;
        return (
          <label
            key={value}
            className={classic
              ? `relative inline-flex items-center gap-1 h-8 px-2.5 rounded-full text-xs font-bold cursor-pointer transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-canvas ${checked ? 'bg-accent text-canvas' : 'text-ink hover:text-accent'}`
              : 'seq-modeswitch-option'}
          >
            <input
              ref={checked ? checkedRef : undefined}
              type="radio"
              name={`site-mode-${id}`}
              value={value}
              checked={checked}
              onChange={() => setMode(value)}
              className="sr-only"
            />
            {label}
            {beta && <span className={classic ? 'font-mono font-normal text-[10px]' : 'seq-modeswitch-beta'}>beta</span>}
          </label>
        );
      })}
    </fieldset>
  );
}
