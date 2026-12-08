/**
 * Shared chart styling, all from theme tokens: the accent pair, Tailwind's
 * neutral scale (the same grays the rest of the site uses), and the mono
 * label treatment from the label-* typography classes.
 */

/** Mono, uppercase, letter-spaced, like .label-base */
export const LABEL = 'font-mono uppercase tracking-wider font-bold fill-neutral-300';
/** Secondary label, e.g. the measurement qualifier under a heading */
export const NOTE = 'font-mono uppercase tracking-wider fill-neutral-300';
/** Large numerals */
export const NUMERAL = 'font-mono font-bold';
/** Axes, baselines, guides */
export const AXIS = 'stroke-neutral-700';
/** The two accents */
export const ACCENT_FILL = 'fill-accent';
export const ACCENT_MUTED_FILL = 'fill-accent-dark';

/** Fluid SVG: viewBox only, the browser derives height from width, so the final size is reserved before any motion */
export const SVG_CLASS = 'chart block w-full h-auto overflow-visible';
