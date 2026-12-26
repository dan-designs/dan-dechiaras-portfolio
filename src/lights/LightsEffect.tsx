import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { FOCUS_RING } from '../components/ui';
import { PATTERNS } from './config';
import { LightsEngine } from './engine';
import type { LightSettings } from './LightsGate';

/** Both strings of lights, and the arrows under the photo that step through their patterns */
export default function LightsEffect({ settings }: { settings: LightSettings }) {
  const { color, still, setPattern } = settings;
  // With reduced motion the lights stay steady, whatever was chosen before
  const pattern = still ? 'steady' : settings.pattern;
  const headerCanvas = useRef<HTMLCanvasElement>(null);
  const photoCanvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<LightsEngine | null>(null);

  useEffect(() => {
    const canvas = photoCanvas.current!;
    const lights = new LightsEngine({
      hero: canvas.closest<HTMLElement>('[data-place="hero"]')!,
      photo: canvas.parentElement!.querySelector<HTMLElement>('[data-snow-surface="image"]')!,
      headerCanvas: headerCanvas.current!,
      photoCanvas: canvas,
      still,
    });
    engine.current = lights;
    return () => { lights.destroy(); };
  }, [still]);

  useEffect(() => { engine.current?.set(pattern, color); }, [pattern, color, still]);

  const at = PATTERNS.findIndex(p => p.id === pattern);
  const step = (by: number) => setPattern(PATTERNS[(at + by + PATTERNS.length) % PATTERNS.length].id);
  // From md up the arrows are clear of the Ask AI button, so focusing one needn't scroll the page past the header's string
  const arrow = `flex h-8 w-8 md:-scroll-mb-28 items-center justify-center rounded-full text-muted hover:text-accent transition-colors ${FOCUS_RING}`;

  // Under the snow (z-30), over the hero's content
  return (
    <>
      <canvas ref={headerCanvas} aria-hidden="true" className="absolute z-20 max-w-none pointer-events-none" />
      <canvas ref={photoCanvas} aria-hidden="true" className="absolute z-20 max-w-none pointer-events-none" />
      {!still && (
        <div role="group" aria-label="Christmas light pattern" className="absolute left-1/2 top-full z-20 mt-7 md:mt-9 flex -translate-x-1/2 items-center gap-1">
          <button type="button" onClick={() => step(-1)} aria-label="Previous light pattern" className={arrow}>
            <ChevronLeft size={16} aria-hidden="true" />
          </button>
          <p role="status" className="body-sm w-20 text-center text-muted">{PATTERNS[at].name}</p>
          <button type="button" onClick={() => step(1)} aria-label="Next light pattern" className={arrow}>
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>
      )}
    </>
  );
}
