// Draws both strings of lights. One clock and one numbering drive them, so the
// header and the photo always show the same moment of the same pattern.
import { BULB_DESKTOP, BULB_MOBILE, CLIP_SPACING, DROOP, GLASS, SOCKET, SOCKET_LIGHT, SPACING, WIRE, type LightColor, type Pattern } from './config';

/** A socket on the wire: where it is, and which way the bulb points (0 is down) */
interface Bulb { x: number; y: number; angle: number }
interface Strand { ctx: CanvasRenderingContext2D; width: number; height: number; wire: Path2D; bulbs: Bulb[]; levels: Float32Array }
type Glass = { core: string; glass: string; edge: string };

/** How brightly bulb i burns at t seconds, 0 to 1. Every bulb stays well under three flashes a second (WCAG 2.3.1) */
export function brightness(pattern: Pattern, i: number, t: number): number {
  switch (pattern) {
    case 'steady': return 1;
    // Every other bulb fades up as its neighbors fade down
    case 'glow': return 0.12 + 0.88 * (0.5 + 0.5 * Math.cos(t * 1.05 + (i % 2) * Math.PI));
    // A swell that travels along the wire
    case 'waves': return 0.1 + 0.9 * (0.5 + 0.5 * Math.sin(i * 0.42 - t * 2.4)) ** 1.6;
    // Five circuits, two dark at a time, stepping along
    case 'chase': return (((i - Math.floor(t * 2.6)) % 5) + 5) % 5 < 3 ? 1 : 0.06;
    // Mostly on; each bulb dips on its own schedule
    case 'twinkle': {
      const own = Math.abs(Math.sin(i * 127.1 + 11.7) * 43758.5) % 1;
      const wave = Math.sin(t * (1.6 + own * 2.2) + own * 40);
      return wave > 0.35 ? 0.15 : 1;
    }
  }
}

const SPRITE = { width: 88, height: 92, x: 44, y: 28 };
const SPRITE_SCALE = 2;
/** Space around the photo for the bulbs and their whole glow (px) */
const ROOM = 54;

/** A C9 bulb hanging from its socket. Lit includes its glow */
function drawBulb({ core, glass, edge }: Glass, lit: boolean) {
  const sprite = document.createElement('canvas');
  sprite.width = SPRITE.width * SPRITE_SCALE;
  sprite.height = SPRITE.height * SPRITE_SCALE;
  const ctx = sprite.getContext('2d')!;
  ctx.scale(SPRITE_SCALE, SPRITE_SCALE);
  ctx.translate(SPRITE.x, SPRITE.y);
  if (lit) {
    const glow = ctx.createRadialGradient(0, 15, 3, 0, 15, 40);
    glow.addColorStop(0, `${glass}99`);
    glow.addColorStop(0.35, `${glass}3d`);
    glow.addColorStop(1, `${glass}00`);
    ctx.fillStyle = glow;
    ctx.fillRect(-44, -28, 88, 92);
  }
  const bulb = new Path2D('M-3.6 5.5C-8.4 9.5-7.4 17.5 0 27.5C7.4 17.5 8.4 9.5 3.6 5.5Z');
  const fill = ctx.createRadialGradient(0, 12.5, 0.5, 0, 14, 13);
  if (lit) {
    fill.addColorStop(0, core);
    fill.addColorStop(0.42, glass);
    fill.addColorStop(1, edge);
  } else {
    fill.addColorStop(0, edge);
    fill.addColorStop(1, '#14140c');
  }
  ctx.fillStyle = '#0c0d00';
  ctx.fill(bulb);
  ctx.globalAlpha = lit ? 1 : 0.75;
  ctx.fillStyle = fill;
  ctx.fill(bulb);
  // Light catching the glass
  ctx.globalAlpha = lit ? 0.75 : 0.35;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(-3, 11, 1.1, 3, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  const socket = ctx.createLinearGradient(-4, 0, 4, 0);
  socket.addColorStop(0, SOCKET);
  socket.addColorStop(0.35, SOCKET_LIGHT);
  socket.addColorStop(1, SOCKET);
  ctx.fillStyle = socket;
  ctx.beginPath();
  ctx.roundRect(-4, -1.5, 8, 8, 1.5);
  ctx.fill();
  return sprite;
}

export interface LightsOptions { hero: HTMLElement; photo: HTMLElement; headerCanvas: HTMLCanvasElement; photoCanvas: HTMLCanvasElement; still: boolean }

export class LightsEngine {
  private strands: Strand[] = [];
  private sprites: { lit: HTMLCanvasElement; unlit: HTMLCanvasElement }[] = [];
  private pattern: Pattern = 'steady';
  private size = 1;
  private dpr = 1;
  private frame = 0;
  private last = 0;
  private start = performance.now();
  private onScreen = true;
  private cleanups: (() => void)[] = [];

  constructor(private options: LightsOptions) {
    const { hero, photo } = options;
    const resize = new ResizeObserver(this.measure);
    resize.observe(hero);
    resize.observe(photo);
    const visible = new IntersectionObserver(([entry]) => { this.onScreen = entry.isIntersecting; this.run(); });
    visible.observe(hero);
    window.addEventListener('resize', this.measure);
    document.addEventListener('visibilitychange', this.run);
    this.cleanups.push(() => {
      resize.disconnect();
      visible.disconnect();
      window.removeEventListener('resize', this.measure);
      document.removeEventListener('visibilitychange', this.run);
    });
  }

  set(pattern: Pattern, color: LightColor) {
    if (pattern !== this.pattern) this.start = performance.now();
    this.pattern = pattern;
    this.sprites = GLASS[color].map(glass => ({ lit: drawBulb(glass, true), unlit: drawBulb(glass, false) }));
    if (!this.strands.length) this.measure();
    else this.refresh();
  }

  destroy() {
    cancelAnimationFrame(this.frame);
    this.cleanups.forEach(clean => clean());
  }

  // ---------- Hanging the strings ----------

  private measure = () => {
    const { hero, photo, headerCanvas, photoCanvas } = this.options;
    const heroBox = hero.getBoundingClientRect();
    const photoBox = photo.getBoundingClientRect();
    if (!photoBox.width) return;
    const pageWidth = document.documentElement.clientWidth;
    this.size = pageWidth < 768 ? BULB_MOBILE : BULB_DESKTOP;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    const before = this.strands;

    // Both canvases sit in the photo's wrapper, so place them relative to the photo
    const headerHeight = Math.ceil((DROOP + 60) * this.size) + 4;
    this.place(headerCanvas, -photoBox.left, heroBox.top - photoBox.top, pageWidth, headerHeight);
    // Never past the window's edge, or the page would scroll sideways
    const room = Math.min(ROOM, Math.floor(photoBox.left));
    this.place(photoCanvas, -room, -ROOM, photoBox.width + room * 2, photoBox.height + ROOM * 2);

    const header = this.swags(pageWidth);
    const frame = this.around(room, ROOM, photoBox.width, photoBox.height, parseFloat(getComputedStyle(photo).borderTopLeftRadius) || 0);
    this.strands = [
      { ctx: headerCanvas.getContext('2d')!, width: pageWidth, height: headerHeight, ...header },
      { ctx: photoCanvas.getContext('2d')!, width: photoBox.width + room * 2, height: photoBox.height + ROOM * 2, ...frame },
    ].map((strand, s) => ({ ...strand, levels: new Float32Array(strand.bulbs.length).map((_, i) => before[s]?.levels[i] ?? before[s]?.levels[0] ?? 0) }));
    this.refresh();
  };

  private place(canvas: HTMLCanvasElement, left: number, top: number, width: number, height: number) {
    canvas.style.cssText = `left:${left}px;top:${top}px;width:${width}px;height:${height}px`;
    canvas.width = Math.round(width * this.dpr);
    canvas.height = Math.round(height * this.dpr);
  }

  /** Under the header: the wire droops between clips, and the bulbs hang from it */
  private swags(width: number) {
    const clips = Math.max(2, Math.round(width / (CLIP_SPACING * this.size)));
    const span = width / clips;
    const droop = DROOP * this.size;
    const at = (x: number) => { const t = (x % span) / span; return 1 + droop * 4 * t * (1 - t); };
    const wire = new Path2D();
    wire.moveTo(0, at(0));
    for (let x = 4; x < width + 4; x += 4) wire.lineTo(x, at(x));
    const count = Math.round(width / (SPACING * this.size));
    const bulbs = Array.from({ length: count }, (_, i) => {
      const x = ((i + 0.5) * width) / count;
      // Weight pulls them nearly straight down; the wire's slope tips them a little
      return { x, y: at(x), angle: ((at(x + 1) - at(x - 1)) / 2) * -0.5 };
    });
    return { wire, bulbs };
  }

  /** Around the photo, clockwise from the top left, pointing out */
  private around(left: number, top: number, w: number, h: number, corner: number) {
    const gap = 3;
    const x0 = left - gap, y0 = top - gap, width = w + gap * 2, height = h + gap * 2, r = corner + gap;
    const wire = new Path2D();
    wire.roundRect(x0, y0, width, height, r);
    const across = width - r * 2, down = height - r * 2, arc = (Math.PI * r) / 2;
    const total = (across + down + arc * 2) * 2;
    // Whole sets of five colors and of pairs, so the pattern meets itself without a seam
    const count = Math.max(10, Math.round(total / (SPACING * this.size) / 10) * 10);
    const bulbs = Array.from({ length: count }, (_, i): Bulb => {
      let d = ((i + 0.5) * total) / count;
      const sway = (i % 2 ? 1 : -1) * 0.09;
      // Four sides, each followed by its corner. turn is the way out from that side
      const sides = [
        { length: across, x: x0 + r, y: y0, dx: 1, dy: 0, turn: Math.PI, cx: x0 + width - r, cy: y0 + r },
        { length: down, x: x0 + width, y: y0 + r, dx: 0, dy: 1, turn: Math.PI * 1.5, cx: x0 + width - r, cy: y0 + height - r },
        { length: across, x: x0 + width - r, y: y0 + height, dx: -1, dy: 0, turn: 0, cx: x0 + r, cy: y0 + height - r },
        { length: down, x: x0, y: y0 + height - r, dx: 0, dy: -1, turn: Math.PI / 2, cx: x0 + r, cy: y0 + r },
      ];
      for (const side of sides) {
        if (d <= side.length) return { x: side.x + side.dx * d, y: side.y + side.dy * d, angle: side.turn + sway };
        d -= side.length;
        if (d <= arc) {
          const angle = side.turn + d / r;
          return { x: side.cx - Math.sin(angle) * r, y: side.cy + Math.cos(angle) * r, angle };
        }
        d -= arc;
      }
      return { x: x0 + r, y: y0, angle: Math.PI };
    });
    return { wire, bulbs };
  }

  // ---------- Lighting them ----------

  private refresh() {
    if (this.options.still) {
      for (const { levels } of this.strands) levels.fill(1);
      this.draw();
    } else {
      this.draw(); // a resized canvas is blank until the next frame
      this.run();
    }
  }

  private run = () => {
    const go = !this.options.still && this.onScreen && !document.hidden && this.strands.length > 0;
    if (go && !this.frame) {
      this.last = 0;
      this.frame = requestAnimationFrame(this.tick);
    } else if (!go && this.frame) {
      cancelAnimationFrame(this.frame);
      this.frame = 0;
    }
  };

  private tick = (now: number) => {
    this.frame = requestAnimationFrame(this.tick);
    const elapsed = this.last ? now - this.last : 33;
    if (elapsed < 30) return; // 30 a second is plenty for a filament
    this.last = now;
    // A filament takes a moment to warm and cool
    const follow = 1 - Math.exp(-Math.min(elapsed, 100) / 75);
    const t = (now - this.start) / 1000;
    let settled = this.pattern === 'steady';
    for (const { levels } of this.strands) {
      for (let i = 0; i < levels.length; i++) {
        const gap = brightness(this.pattern, i, t) - levels[i];
        levels[i] += gap * follow;
        if (Math.abs(gap) > 0.01) settled = false;
      }
    }
    this.draw();
    if (settled) {
      cancelAnimationFrame(this.frame);
      this.frame = 0;
    }
  };

  private draw() {
    const { size, dpr, sprites } = this;
    if (!sprites.length) return;
    for (const { ctx, width, height, wire, bulbs, levels } of this.strands) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = WIRE;
      ctx.lineWidth = 2;
      ctx.stroke(wire);
      bulbs.forEach(({ x, y, angle }, i) => {
        const { lit, unlit } = sprites[i % sprites.length];
        const cos = Math.cos(angle) * size * dpr, sin = Math.sin(angle) * size * dpr;
        ctx.setTransform(cos, sin, -sin, cos, x * dpr, y * dpr);
        ctx.globalAlpha = 1;
        ctx.drawImage(unlit, -SPRITE.x, -SPRITE.y, SPRITE.width, SPRITE.height);
        ctx.globalAlpha = Math.max(0, Math.min(1, levels[i]));
        ctx.drawImage(lit, -SPRITE.x, -SPRITE.y, SPRITE.width, SPRITE.height);
      });
    }
  }
}
