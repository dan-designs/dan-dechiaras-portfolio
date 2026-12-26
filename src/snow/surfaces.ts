// Finds what snow can land on (data-snow-surface) and measures its top edge, one
// value per column. Reads layout, so call it when the page changes, never per frame.
import { BODY_COLUMN, COLUMN, GAP_SHARE, HEADLINE_SIZE, PILES, SLOPE } from './config';

export interface Surface {
  /** Matches a surface to itself across measurements, so its pile survives */
  key: string;
  el: HTMLElement;
  pile: keyof typeof PILES;
  left: number;
  right: number;
  /** Highest point of the top edge, and the bottom of the content */
  top: number;
  bottom: number;
  /** Corner radius, for boxes and images */
  radius: number;
  /** Column width (px) */
  column: number;
  /** Hides what is behind it */
  opaque: boolean;
  /** Tallest pile, after leaving room for what is above */
  max: number;
  /** Per column: y of the top edge (NaN is a gap), snow on it, and the most it holds */
  base: Float32Array;
  snow: Float32Array;
  cap: Float32Array;
}

export interface Origin { x: number; y: number }

const px = (value: string) => parseFloat(value) || 0;

function makeSurface(fields: Omit<Surface, 'max' | 'snow' | 'cap'>): Surface {
  const n = fields.base.length;
  return { ...fields, max: PILES[fields.pile].max, snow: new Float32Array(n), cap: new Float32Array(n) };
}

/** A box or image: its top edge, with the rounded corners it really has */
function measureBox(el: HTMLElement, key: string, pile: 'image' | 'fab' | 'box', origin: Origin): Surface | null {
  const rect = el.getBoundingClientRect();
  if (!rect.width || !rect.height) return null;
  const style = getComputedStyle(el);
  // An image is clipped inside its frame's border; a button's own background runs under it
  const inset = pile === 'image' ? px(style.borderTopWidth) : 0;
  const left = rect.left - origin.x + inset;
  const top = rect.top - origin.y + inset;
  const width = rect.width - inset * 2;
  const height = rect.height - inset * 2;
  const radius = Math.max(0, Math.min(px(style.borderTopLeftRadius) - inset, width / 2, height / 2));
  const base = new Float32Array(Math.max(1, Math.floor(width / COLUMN)));
  for (let i = 0; i < base.length; i++) {
    const x = (i + 0.5) * COLUMN;
    const intoCorner = radius - Math.min(x, width - x);
    const down = Math.sqrt(radius * radius - Math.max(0, intoCorner) ** 2);
    // The outer part of a round corner is too steep to hold snow
    base[i] = intoCorner > 0 && intoCorner / down > SLOPE * 1.15 ? NaN : top + radius - down;
  }
  const clear = /^(transparent|rgba\(.*, 0\)|.*\/ 0\))$/.test(style.backgroundColor);
  return makeSurface({ key, el, pile, left, right: left + width, top, bottom: top + height, radius, column: COLUMN, opaque: pile === 'image' || !clear, base });
}

interface Piece { text: string; x: number; top: number; bottom: number; style: CSSStyleDeclaration }

/** The element's text as the browser wrapped it: one list of pieces per line */
function textLines(el: HTMLElement): Piece[][] {
  const lines: Piece[][] = [];
  const range = document.createRange();
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const style = getComputedStyle(node.parentElement!);
    let piece: Piece | null = null;
    let at = 0;
    for (const char of node.textContent ?? '') {
      range.setStart(node, at);
      at += char.length;
      range.setEnd(node, at);
      const rect = range.getClientRects()[0];
      if (!rect) continue;
      if (piece && Math.abs(rect.top - piece.top) < 3) { piece.text += char; continue; }
      piece = { text: char, x: rect.left, top: rect.top, bottom: rect.bottom, style };
      const middle = (rect.top + rect.bottom) / 2;
      const line = lines.find(([first]) => middle > first.top && middle < first.bottom);
      if (line) line.push(piece); else lines.push([piece]);
    }
  }
  return lines;
}

const SCALE = 2;
let scratch: HTMLCanvasElement | null = null;

/** One line of text: draws it as the page does, then finds the topmost solid pixel in each column */
function measureLine(line: Piece[], el: HTMLElement, key: string, origin: Origin): Surface | null {
  scratch ??= document.createElement('canvas');
  const ctx = scratch.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  const setFont = ({ style }: Piece) => {
    ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    if ('letterSpacing' in ctx) ctx.letterSpacing = style.letterSpacing === 'normal' ? '0px' : style.letterSpacing;
  };
  const left = Math.floor(Math.min(...line.map(p => p.x))) - 2;
  const top = Math.floor(Math.min(...line.map(p => p.top))) - 4;
  const right = Math.ceil(Math.max(...line.map(p => { setFont(p); return p.x + ctx.measureText(p.text).width; }))) + 2;
  const bottom = Math.ceil(Math.max(...line.map(p => p.bottom))) + 4;
  const size = Math.max(...line.map(p => px(p.style.fontSize)));
  const column = size >= HEADLINE_SIZE ? COLUMN : BODY_COLUMN;
  const columns = Math.ceil((right - left) / column);
  scratch.width = columns * column * SCALE;
  scratch.height = (bottom - top) * SCALE;
  ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  ctx.textBaseline = 'alphabetic';
  let baseline = 0;
  for (const piece of line) {
    setFont(piece);
    // A text rect is the font's own ascent above the baseline
    const y = piece.top - top + ctx.measureText('x').fontBoundingBoxAscent;
    baseline = Math.max(baseline, y);
    ctx.fillText(piece.text, piece.x - left, y);
  }
  const { data, width, height } = ctx.getImageData(0, 0, scratch.width, scratch.height);
  // Snow holds on the upper part of a letter only: filling an "H", the bowl of a "u", or a comma would hurt reading
  const lowest = (baseline - size * 0.42) * SCALE;
  const base = new Float32Array(columns).fill(NaN);
  let highest = Infinity;
  for (let i = 0; i < columns; i++) {
    const from = i * column * SCALE;
    scan: for (let y = 0; y < height && y < lowest; y++) {
      for (let x = from; x < from + column * SCALE; x++) {
        if (data[(y * width + x) * 4 + 3] > 110) {
          base[i] = top - origin.y + y / SCALE;
          highest = Math.min(highest, base[i]);
          break scan;
        }
      }
    }
  }
  if (highest === Infinity) return null;
  return makeSurface({
    key, el, pile: size >= HEADLINE_SIZE ? 'headline' : 'body',
    left: left - origin.x, right: left - origin.x + columns * column,
    top: highest, bottom: top - origin.y + baseline, radius: 0, column, opaque: false, base,
  });
}

/** Uneven but smooth, so a full pile is a row of soft mounds and not a bar */
const unevenness = (x: number) => 0.8 + 0.12 * Math.sin(x * 0.043 + 1.3) + 0.08 * Math.sin(x * 0.101 + 4);

function setCaps(s: Surface) {
  const n = s.cap.length;
  const isText = s.pile === 'headline' || s.pile === 'body';
  const taper = isText ? 0 : Math.min(s.max * 3, (n * s.column) / 2);
  for (let i = 0; i < n; i++) {
    const fromEnd = (Math.min(i, n - 1 - i) + 0.5) * s.column;
    const t = taper ? Math.min(1, fromEnd / taper) : 1;
    s.cap[i] = Math.max(0.3, s.max * unevenness(s.left + i * s.column) * Math.sin((t * Math.PI) / 2));
  }
}

/** Everything in the hero that snow lands on, top to bottom, relative to origin */
export function measureHero(hero: HTMLElement, origin: Origin): Surface[] {
  const surfaces: Surface[] = [];
  hero.querySelectorAll<HTMLElement>('[data-snow-surface]').forEach((el, index) => {
    const kind = el.dataset.snowSurface;
    if (kind === 'text') {
      textLines(el).forEach((line, n) => {
        const surface = measureLine(line, el, `${index}:${n}`, origin);
        if (surface) surfaces.push(surface);
      });
    } else {
      const surface = measureBox(el, `${index}`, kind === 'image' ? 'image' : 'box', origin);
      if (surface) surfaces.push(surface);
    }
  });
  for (const s of surfaces) {
    for (const above of surfaces) {
      if (above === s || above.right <= s.left || above.left >= s.right || above.bottom > s.top) continue;
      s.max = Math.min(s.max, (s.top - above.bottom) * GAP_SHARE);
    }
    setCaps(s);
  }
  return surfaces.sort((a, b) => a.top - b.top);
}

export function measureFab(fab: HTMLElement, origin: Origin): Surface | null {
  const surface = measureBox(fab, 'fab', 'fab', origin);
  if (surface) setCaps(surface);
  return surface;
}

/** Carries a pile over to the surface's new shape */
export function carryOver(from: Surface | undefined, to: Surface) {
  if (!from) return;
  const n = to.snow.length;
  for (let i = 0; i < n; i++) {
    if (Number.isNaN(to.base[i])) continue;
    to.snow[i] = Math.min(from.snow[Math.floor((i * from.snow.length) / n)], to.max);
  }
}
