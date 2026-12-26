import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { SnowEngine } from './engine';

/**
 * The snow's two canvases: one over the hero, which scrolls with it, and a small
 * one inside the Ask AI button, which doesn't. Loaded on its own by SnowGate.
 */
export default function SnowEffect({ on, still, onGone }: { on: boolean; still: boolean; onGone: () => void }) {
  const heroCanvas = useRef<HTMLCanvasElement>(null);
  const fabCanvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<SnowEngine | null>(null);
  // The one surface outside the hero
  const [fab] = useState(() =>
    [...document.querySelectorAll<HTMLElement>('[data-snow-surface]')].find(el => !el.closest('[data-place="hero"]')) ?? null);

  useEffect(() => {
    const hero = heroCanvas.current!.closest<HTMLElement>('[data-place="hero"]')!;
    const snow = new SnowEngine({ hero, heroCanvas: heroCanvas.current!, fab, fabCanvas: fabCanvas.current, still });
    engine.current = snow;
    return () => {
      snow.destroy();
      engine.current = null;
    };
  }, [fab, still]);

  useEffect(() => {
    if (on) engine.current?.resume();
    else engine.current?.melt(onGone);
  }, [on, still, onGone]);

  // Above the hero's content; below the X-Ray dashboard (z-40), header and dialogs
  return (
    <>
      <canvas ref={heroCanvas} aria-hidden="true" className="absolute top-0 z-30 max-w-none pointer-events-none" />
      {fab && createPortal(<canvas ref={fabCanvas} aria-hidden="true" className="absolute max-w-none pointer-events-none" />, fab)}
    </>
  );
}
