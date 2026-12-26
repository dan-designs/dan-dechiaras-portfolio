// The part of the lights that ships with the page: the visitor's settings, and
// loading the lights themselves once the page is idle.
import { useEffect, useState } from 'react';
import { whenIdle } from '../whenIdle';
import { DEFAULT_COLOR, DEFAULT_PATTERN, PATTERNS, type LightColor, type Pattern } from './config';
import type LightsEffect from './LightsEffect';

const ON_KEY = 'dd-lights';
const COLOR_KEY = 'dd-lights-color';
const PATTERN_KEY = 'dd-lights-pattern';

const read = (key: string) => { try { return localStorage.getItem(key); } catch { return null; } };
const save = (key: string, value: string) => { try { localStorage.setItem(key, value); } catch { /* storage is off: the choice lasts for this page */ } };

export function useLightSettings() {
  // Read after mount, so prerendered HTML and hydration match
  const [on, setOn] = useState(false);
  const [color, setColor] = useState<LightColor>(DEFAULT_COLOR);
  const [pattern, setPattern] = useState<Pattern>(DEFAULT_PATTERN);
  const [still, setStill] = useState(false);

  useEffect(() => {
    setOn(read(ON_KEY) !== 'off');
    if (read(COLOR_KEY) === 'warm') setColor('warm');
    const saved = PATTERNS.find(p => p.id === read(PATTERN_KEY));
    if (saved) setPattern(saved.id);
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setStill(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  return {
    on, color, pattern, still,
    setOn: (next: boolean) => { setOn(next); save(ON_KEY, next ? 'on' : 'off'); },
    setColor: (next: LightColor) => { setColor(next); save(COLOR_KEY, next); },
    setPattern: (next: Pattern) => { setPattern(next); save(PATTERN_KEY, next); },
  };
}
export type LightSettings = ReturnType<typeof useLightSettings>;

/** Sits beside the photo and renders nothing until the lights are on and their code has loaded */
export function LightsGate({ settings }: { settings: LightSettings }) {
  const [Effect, setEffect] = useState<typeof LightsEffect | null>(null);
  const { on } = settings;

  useEffect(() => {
    if (!on) return;
    let wanted = true;
    const cancel = whenIdle(() => {
      import('./LightsEffect').then(module => { if (wanted) setEffect(() => module.default); }, () => { /* offline: no lights this time */ });
    });
    return () => { wanted = false; cancel(); };
  }, [on]);

  return Effect && on ? <Effect settings={settings} /> : null;
}
