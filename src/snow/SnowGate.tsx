// The part of the snow that ships with the page: the visitor's setting, and
// loading the effect itself once the page is idle.
import { useCallback, useEffect, useState } from 'react';
import { whenIdle } from '../whenIdle';
import type SnowEffect from './SnowEffect';

const SNOW_KEY = 'dd-snow';

function savedChoice(): boolean | null {
  try {
    const saved = localStorage.getItem(SNOW_KEY);
    return saved === null ? null : saved === 'on';
  } catch { return null; }
}

/** On unless the visitor turned it off, or asks for reduced motion and hasn't chosen */
export function useSnowSetting() {
  // Read after mount, so prerendered HTML and hydration match
  const [choice, setChoice] = useState<boolean | null>(null);
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    setChoice(savedChoice());
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  const setOn = (on: boolean) => {
    setChoice(on);
    try { localStorage.setItem(SNOW_KEY, on ? 'on' : 'off'); } catch { /* storage is off: the choice lasts for this page */ }
  };

  return { on: reduced !== null && (choice ?? !reduced), still: reduced === true, setOn };
}

/** Sits in the hero and renders nothing until snow is on and its code has loaded */
export function SnowGate({ on, still }: { on: boolean; still: boolean }) {
  const [Effect, setEffect] = useState<typeof SnowEffect | null>(null);
  const [showing, setShowing] = useState(false);

  useEffect(() => {
    if (!on) return;
    let wanted = true;
    const cancel = whenIdle(() => {
      import('./SnowEffect').then(module => {
        if (!wanted) return;
        setEffect(() => module.default);
        setShowing(true);
      }, () => { /* offline, or a deploy replaced the file: no snow this time */ });
    });
    return () => { wanted = false; cancel(); };
  }, [on]);

  const gone = useCallback(() => setShowing(false), []);
  return Effect && showing ? <Effect on={on} still={still} onGone={gone} /> : null;
}
