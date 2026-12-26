import { useEffect, useState } from 'react';
import { bootPending, endBoot } from '../mode';
import './boot.css';

/** Kept in step with the delays in boot.css */
export const BOOT_MS = 1350;
const STRIPS = 8;
const STEPS = 16;

/**
 * The Lab powering on: the panel wakes, the logo lights line by line, and the
 * playhead makes its first sweep. Plays once per entry into the Lab. The page is
 * already rendered underneath, and any key or click skips straight to it.
 */
export function LabBoot() {
  const [on, setOn] = useState(() => typeof window !== 'undefined' && bootPending() && !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    if (!on) { endBoot(); return; }
    const finish = () => { endBoot(); setOn(false); };
    const timer = setTimeout(finish, BOOT_MS);
    window.addEventListener('keydown', finish);
    window.addEventListener('pointerdown', finish);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', finish);
      window.removeEventListener('pointerdown', finish);
    };
  }, [on]);
  if (!on) return null;
  return (
    <div className="lab-boot" aria-hidden="true">
      <div className="lab-boot-line" />
      <div className="lab-boot-panel">
        {/* The logo file itself, shown through strips that light from the top down */}
        <div className="lab-boot-logo">
          <img src="/favicon.svg" alt="" className="lab-boot-ghost" />
          {Array.from({ length: STRIPS }, (_, i) => (
            <span key={i} style={{ ['--i' as string]: i }}><img src="/favicon.svg" alt="" /></span>
          ))}
        </div>
        <div className="lab-boot-steps">
          {Array.from({ length: STEPS }, (_, i) => <span key={i}><span style={{ ['--i' as string]: i }} /></span>)}
          <span className="lab-boot-playhead"><span /></span>
        </div>
      </div>
    </div>
  );
}
