// Holiday snow on the Classic landing view. SNOW_ENABLED is the master switch:
// false removes the effect, its setting, and its download. A visitor's saved
// choice stays in localStorage, so it works again the next time this is true.
export const SNOW_ENABLED = true;

// ---------- Amount ----------
/** Flakes in the air on wide screens */
export const FLAKES_DESKTOP = 140;
/** Flakes in the air below 768px */
export const FLAKES_MOBILE = 60;
/** How much snow each landing flake adds. Higher piles up faster */
export const PILE_RATE = 1.3;
/** Share of a pile that melts each second. Higher keeps piles lower */
export const MELT_RATE = 0.003;

// ---------- Falling ----------
/** Depth layers, far to near: share of flakes, radius (px), fall speed (px/s), opacity, how much wind moves them */
export const LAYERS = [
  { share: 0.42, radius: [0.8, 1.3], speed: [20, 32], alpha: 0.4, wind: 0.5, lands: false },
  { share: 0.36, radius: [1.6, 2.6], speed: [38, 58], alpha: 0.75, wind: 0.8, lands: true },
  { share: 0.22, radius: [2.8, 4.2], speed: [60, 90], alpha: 0.92, wind: 1.1, lands: true },
] as const;
/** Side-to-side sway speed (px/s), smallest and largest */
export const SWAY = [4, 14] as const;
/** Steady wind at its strongest (px/s) */
export const WIND = 14;
/** Extra wind at the peak of a gust (px/s) */
export const GUST = 34;
/** Seconds between gusts, shortest and longest */
export const GUST_EVERY = [14, 30] as const;
/** Seconds a gust lasts */
export const GUST_LENGTH = 4;
/** How far the pointer reaches (px), how hard it pushes flakes aside (px/s), and how much of its own speed they pick up */
export const POINTER_RADIUS = 120;
export const POINTER_PUSH = 70;
export const POINTER_WAKE = 0.22;
/** Flakes fade out over this distance above the hero's bottom edge (px) */
export const BOTTOM_FADE = 90;

// ---------- Piles ----------
/** Width of one column in a pile's height map (px). Body text needs finer ones to see the gaps between letters */
export const COLUMN = 2;
export const BODY_COLUMN = 1;
/**
 * Per surface. max: tallest pile (px). catches: chance a crossing flake lands, so
 * some reach what is below (on phones the photo sits above everything else). volume: scales PILE_RATE. spread: columns on each side
 * that a landing flake covers
 */
export const PILES = {
  image: { max: 22, catches: 0.5, volume: 1.8, spread: 9 },
  fab: { max: 12, catches: 1, volume: 1, spread: 5 },
  box: { max: 9, catches: 1, volume: 1, spread: 5 },
  headline: { max: 7, catches: 0.6, volume: 0.45, spread: 2 },
  body: { max: 2, catches: 0.25, volume: 0.16, spread: 1 },
} as const;
/** Text at or above this size (px) piles up as a headline */
export const HEADLINE_SIZE = 24;
/** Steepest slope that holds, as rise over run. Lower makes flatter mounds */
export const SLOPE = 0.65;
/** Tallest snow that holds at an open edge (px) */
export const EDGE_HEIGHT = 1;
/** A pile takes at most this share of the gap to the content above it */
export const GAP_SHARE = 0.6;

// ---------- Shaking off ----------
/** Share of a button's pile that hover or focus knocks loose, and of the photo's */
export const KNOCK_SHARE = 0.75;
export const PHOTO_KNOCK_SHARE = 0.3;
/** The pointer sweeps snow off anything it passes within this distance of (px) */
export const BRUSH_RADIUS = 18;
/** Gravity on dropped snow (px/s²) and the seconds it takes to fade */
export const GRAVITY = 360;
export const DROP_FADE = 1.3;

// ---------- Look ----------
export const COLORS = {
  flake: '240, 246, 255',
  /** Pile, from the top of a tall mound down to where it rests */
  pileTop: '#ffffff',
  pileMiddle: '#e9f0fb',
  pileBase: '#a3b8d9',
  /** Snow on letters: bluer than the text, so the two stay apart */
  text: '#c9dcf8',
  highlight: 'rgba(255, 255, 255, 0.9)',
  shadow: 'rgba(16, 26, 52, 0.2)',
};

// ---------- Running ----------
/** Turning the setting off melts everything in this many seconds */
export const MELT_AWAY = 0.8;
/** Canvas resolution cap */
export const MAX_DPR = 2;
/** Average frame time (ms) that counts as slow, and the smallest share of flakes to drop to */
export const SLOW_FRAME = 21;
export const MIN_FLAKES = 0.35;
/** Room around the floating button's canvas: above for the pile, beside and below for falling snow (px) */
export const FAB_ROOM = { top: 24, side: 24, bottom: 32 };
