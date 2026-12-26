/**
 * Shared chart styling, all from the theme tokens in index.css: the accent pair,
 * the text and line colors, and the mono label treatment from the label-*
 * typography classes. The Lab remaps the same tokens, so charts match it too.
 */

/** Mono, uppercase, letter-spaced, like .label-base */
export const LABEL = 'font-mono uppercase tracking-wider font-bold fill-body';
/** Secondary label, e.g. the measurement qualifier under a heading */
export const NOTE = 'font-mono uppercase tracking-wider fill-body';
/** Large numerals */
export const NUMERAL = 'font-mono font-bold';
/** Axes, baselines, guides */
export const AXIS = 'stroke-line-strong';
/** The two accents */
export const ACCENT_FILL = 'fill-accent';
export const ACCENT_MUTED_FILL = 'fill-accent-dark';

/** Fluid SVG: viewBox only, the browser derives height from width, so the final size is reserved before any motion */
export const SVG_CLASS = 'chart block w-full h-auto overflow-visible';
