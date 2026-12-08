import { useEffect, useRef, useState } from 'react';

/**
 * Shared motion for the chart components.
 *
 * Every chart renders its final state as plain SVG. The "pending" state (bars
 * at zero, numerals hidden) exists only in CSS, behind two gates: the `js`
 * class that index.html sets on <html>, and prefers-reduced-motion:
 * no-preference. Without JavaScript, or with reduced motion, the pending rules
 * never match and the final state is what renders. See "Charts" in index.css.
 *
 * Only transform and opacity animate, and the SVG reserves its final size from
 * its viewBox, so nothing here can shift layout.
 */

export type ChartTrigger = 'mount' | 'inview';
export type ChartMotionState = 'pending' | 'played';

/** Keep in step with --chart-duration in index.css */
const DURATION_MS = 800;

/** One decimal place throughout; never a rounded integer mid-count */
export const formatCount = (value: number, decimals = 1, prefix = '', suffix = '') =>
  `${prefix}${value.toFixed(decimals)}${suffix}`;

/** Attributes for an SVG <text> whose numeral counts up from zero when the chart plays */
export const countAttributes = (to: number, decimals = 1, prefix = '', suffix = '') => ({
  'data-count-to': to,
  'data-count-decimals': decimals,
  'data-count-prefix': prefix,
  'data-count-suffix': suffix,
});

/** cubic-bezier(0, 0, 0.2, 1): Tailwind's --ease-out, which the CSS transitions use, so numerals and bars move together */
function easeOut(t: number) {
  if (t <= 0 || t >= 1) return t;
  const x1 = 0, x2 = 0.2, y1 = 0, y2 = 1;
  const bez = (u: number, a: number, b: number) => 3 * a * u * (1 - u) ** 2 + 3 * b * u ** 2 * (1 - u) + u ** 3;
  let lo = 0, hi = 1, u = t;
  for (let i = 0; i < 24; i++) {
    u = (lo + hi) / 2;
    if (bez(u, x1, x2) < t) lo = u; else hi = u;
  }
  return bez(u, y1, y2);
}

/**
 * Plays a chart once: on mount for a hero, or when ~30% of it is visible for
 * an in-page chart. Never re-triggers and never listens to scroll.
 */
export function useChartMotion<T extends Element>(trigger: ChartTrigger) {
  const ref = useRef<T>(null);
  const [motion, setMotion] = useState<ChartMotionState>('pending');

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    let observer: IntersectionObserver | undefined;

    const play = () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setMotion('played');
        return;
      }
      const counters = Array.from(el.querySelectorAll<HTMLElement | SVGElement>('[data-count-to]')).flatMap(node => {
        // Update React's own text node in place so hydration and later renders still match
        const text = node.firstChild;
        if (!text || text.nodeType !== Node.TEXT_NODE) return [];
        const d = node.dataset;
        return [{ text, to: Number(d.countTo), decimals: Number(d.countDecimals ?? 1), prefix: d.countPrefix ?? '', suffix: d.countSuffix ?? '' }];
      });
      const paint = (progress: number) => counters.forEach(c => {
        c.text.nodeValue = formatCount(progress >= 1 ? c.to : c.to * progress, c.decimals, c.prefix, c.suffix);
      });
      paint(0);
      // Flush the pending style first, so switching to "played" transitions instead of jumping
      el.getBoundingClientRect();
      setMotion('played');
      let start = 0;
      const tick = (now: number) => {
        if (!start) start = now;
        const t = Math.min((now - start) / DURATION_MS, 1);
        paint(t >= 1 ? 1 : easeOut(t));
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };

    if (trigger === 'mount' || !('IntersectionObserver' in window)) {
      play();
    } else {
      observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          observer?.disconnect();
          play();
        }
      }, { threshold: 0.3 });
      observer.observe(el);
    }

    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, [trigger]);

  return { ref, motion };
}
