// The snow simulation and its drawing. No React here: SnowEffect.tsx starts and stops it.
import {
  BOTTOM_FADE, BRUSH_RADIUS, COLORS, DROP_FADE, EDGE_HEIGHT, FAB_ROOM, FLAKES_DESKTOP, FLAKES_MOBILE, GRAVITY, GUST,
  GUST_EVERY, GUST_LENGTH, KNOCK_SHARE, LAYERS, MAX_DPR, MELT_AWAY, MELT_RATE, MIN_FLAKES, PHOTO_KNOCK_SHARE, PILES, PILE_RATE,
  POINTER_PUSH, POINTER_RADIUS, POINTER_WAKE, SLOPE, SLOW_FRAME, SWAY, WIND,
} from './config';
import { carryOver, measureFab, measureHero, type Surface } from './surfaces';

interface Flake {
  layer: (typeof LAYERS)[number];
  x: number; y: number; r: number; speed: number;
  sway: number; swayRate: number; phase: number;
  /** Push from the pointer, fading */
  pushX: number; pushY: number;
  /** The surface it last drifted past, so it isn't tested twice */
  passed: Surface | null;
}

/** Snow shaken or pushed off a surface */
interface Clump { live: boolean; onFab: boolean; x: number; y: number; vx: number; vy: number; r: number; age: number }

export interface SnowOptions {
  hero: HTMLElement;
  heroCanvas: HTMLCanvasElement;
  fab: HTMLElement | null;
  fabCanvas: HTMLCanvasElement | null;
  /** Reduced motion: settled piles, nothing moving */
  still: boolean;
}

const between = ([low, high]: readonly [number, number] | readonly number[]) => low + Math.random() * (high - low);
const isText = (s: Surface) => s.pile === 'headline' || s.pile === 'body';
/** A step in the top edge taller than this is a wall or a drop, not a slope */
const LEDGE = 6;
const TICK = 1 / 30;
const CLUMPS = 280;

/** A soft round dot, drawn once and stamped for every flake */
function makeSprite() {
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 32;
  const ctx = sprite.getContext('2d')!;
  const fill = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  fill.addColorStop(0, `rgba(${COLORS.flake}, 1)`);
  fill.addColorStop(0.45, `rgba(${COLORS.flake}, 0.9)`);
  fill.addColorStop(1, `rgba(${COLORS.flake}, 0)`);
  ctx.fillStyle = fill;
  ctx.fillRect(0, 0, 32, 32);
  return sprite;
}

export class SnowEngine {
  private ctx: CanvasRenderingContext2D;
  private fabCtx: CanvasRenderingContext2D | null;
  private sprite = makeSprite();
  private flakes: Flake[] = [];
  private clumps: Clump[] = Array.from({ length: CLUMPS }, () => ({ live: false, onFab: false, x: 0, y: 0, vx: 0, vy: 0, r: 0, age: 0 }));
  private surfaces: Surface[] = [];
  private fabSurface: Surface | null = null;

  private width = 0;
  private height = 0;
  private dpr = 1;
  /** The hero canvas's place in the document, and the FAB canvas's in the window */
  private pageX = 0;
  private pageY = 0;
  private fabX = 0;
  private fabY = 0;
  private fabWidth = 0;
  private fabHeight = 0;
  private scrollY = 0;
  private viewHeight = 0;

  private frame = 0;
  private last = 0;
  private time = Math.random() * 100;
  private sinceTick = 0;
  private wind = 0;
  private nextGust = between(GUST_EVERY);
  private gustAt = -1;
  private gustSide = 1;
  /** Where the mouse is in the window, and how fast it is moving (px/s) */
  private pointer: { x: number; y: number; vx: number; vy: number; at: number } | null = null;

  private onScreen = true;
  private chatOpen = false;
  private ready = false;
  private melting = 0;
  private onMelted: (() => void) | null = null;

  private density = 1;
  private frames = 0;
  private frameTotal = 0;

  private measureTimer = 0;
  private cleanups: (() => void)[] = [];
  private destroyed = false;

  constructor(private options: SnowOptions) {
    this.ctx = options.heroCanvas.getContext('2d')!;
    this.fabCtx = options.fabCanvas?.getContext('2d') ?? null;
    void this.begin();
  }

  // ---------- Starting and stopping ----------

  private async begin() {
    const { hero, fab, still } = this.options;
    await document.fonts.ready;
    const image = hero.querySelector<HTMLImageElement>('[data-snow-surface="image"] img');
    if (image && !image.complete) {
      await new Promise(resolve => {
        image.addEventListener('load', resolve, { once: true });
        image.addEventListener('error', resolve, { once: true });
      });
    }
    if (this.destroyed) return;

    const remeasure = () => {
      window.clearTimeout(this.measureTimer);
      this.measureTimer = window.setTimeout(this.measure, 100);
    };
    const resize = new ResizeObserver(remeasure);
    resize.observe(hero);
    hero.querySelectorAll('[data-snow-surface]').forEach(el => resize.observe(el));
    if (fab) resize.observe(fab);
    // Translation rewrites the text in place, sometimes without changing its size
    const rewrite = new MutationObserver(remeasure);
    hero.querySelectorAll('[data-snow-surface="text"]').forEach(el => rewrite.observe(el, { childList: true, characterData: true, subtree: true }));
    const visible = new IntersectionObserver(([entry]) => { this.onScreen = entry.isIntersecting; this.run(); });
    visible.observe(hero);
    this.cleanups.push(() => { resize.disconnect(); rewrite.disconnect(); visible.disconnect(); });

    this.listen(window, 'resize', remeasure);
    this.listen(window, 'scroll', this.onScroll, { passive: true });
    this.listen(document, 'visibilitychange', this.run);

    if (fab) {
      const readChat = () => {
        const open = fab.getAttribute('aria-expanded') === 'true';
        if (open && !this.chatOpen && !still && this.fabSurface) this.drop(this.fabSurface, 1);
        this.chatOpen = open;
      };
      readChat();
      const chat = new MutationObserver(readChat);
      chat.observe(fab, { attributeFilter: ['aria-expanded'] });
      this.cleanups.push(() => chat.disconnect());
    }

    if (!still) {
      this.listen(window, 'pointermove', e => this.movePointer(e as PointerEvent), { passive: true });
      this.listen(document.documentElement, 'pointerleave', () => { this.pointer = null; });
      const shakes = (el: HTMLElement, hover: number, click: number) => {
        const shed = (share: number) => {
          const surface = el === fab ? this.fabSurface : this.surfaces.find(s => s.el === el);
          if (surface && share) this.drop(surface, share);
        };
        this.listen(el, 'pointerenter', () => shed(hover));
        this.listen(el, 'focus', () => shed(hover));
        this.listen(el, 'click', () => shed(click));
      };
      hero.querySelectorAll<HTMLElement>('[data-snow-surface="box"]').forEach(el => shakes(el, KNOCK_SHARE, 1));
      hero.querySelectorAll<HTMLElement>('[data-snow-surface="image"]').forEach(el => shakes(el, PHOTO_KNOCK_SHARE, 1));
      if (fab) shakes(fab, KNOCK_SHARE, 0); // opening the chat drops the rest
    }

    this.ready = true;
    this.measure();
  }

  private listen(target: EventTarget, type: string, handler: (e: Event) => void, options?: AddEventListenerOptions) {
    target.addEventListener(type, handler, options);
    this.cleanups.push(() => target.removeEventListener(type, handler, options));
  }

  /** Runs the loop only while there is something to see */
  private run = () => {
    const go = this.ready && !this.destroyed && !this.options.still && this.onScreen && !document.hidden;
    if (go && !this.frame) {
      this.last = 0;
      this.frame = requestAnimationFrame(this.tick);
    } else if (!go && this.frame) {
      cancelAnimationFrame(this.frame);
      this.frame = 0;
    }
    // Nobody can see the melt, so skip it
    if (!go) this.finishMelt();
  };

  /** Stops new snow and melts what is there, then calls back */
  melt(onMelted: () => void) {
    this.onMelted = onMelted;
    this.melting = MELT_AWAY;
    if (!this.frame) this.finishMelt();
  }

  /** The visitor turned snow back on before it had all melted */
  resume() {
    this.onMelted = null;
    this.melting = 0;
  }

  private finishMelt() {
    const done = this.onMelted;
    this.onMelted = null;
    done?.();
  }

  destroy() {
    this.destroyed = true;
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    window.clearTimeout(this.measureTimer);
    this.cleanups.forEach(clean => clean());
    this.cleanups = [];
    this.onMelted = null;
  }

  // ---------- Measuring ----------

  private measure = () => {
    if (this.destroyed) return;
    const { hero, heroCanvas, fab, fabCanvas, still } = this.options;
    const box = hero.getBoundingClientRect();
    this.dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    this.scrollY = window.scrollY;
    this.viewHeight = window.innerHeight;
    // As wide as the window, so snow isn't cut off at the content column
    this.width = document.documentElement.clientWidth;
    this.height = Math.round(box.height);
    this.pageX = 0;
    this.pageY = box.top + this.scrollY;
    heroCanvas.style.left = `${-box.left}px`;
    this.size(heroCanvas, this.width, this.height);

    const before = new Map(this.surfaces.map(s => [s.key, s]));
    this.surfaces = measureHero(hero, { x: 0, y: box.top });
    this.surfaces.forEach(s => (still ? this.settleFully(s) : carryOver(before.get(s.key), s)));
    this.flakes.forEach(f => { f.passed = null; });

    if (fab && fabCanvas) {
      const rect = fab.getBoundingClientRect();
      this.fabX = rect.left - FAB_ROOM.side;
      this.fabY = rect.top - FAB_ROOM.top;
      this.fabWidth = Math.ceil(rect.width) + FAB_ROOM.side * 2;
      this.fabHeight = Math.ceil(rect.height) + FAB_ROOM.top + FAB_ROOM.bottom;
      fabCanvas.style.left = `${-FAB_ROOM.side - fab.clientLeft}px`;
      fabCanvas.style.top = `${-FAB_ROOM.top - fab.clientTop}px`;
      this.size(fabCanvas, this.fabWidth, this.fabHeight);
      const previous = this.fabSurface;
      this.fabSurface = measureFab(fab, { x: this.fabX, y: this.fabY });
      if (this.fabSurface) {
        if (still) this.settleFully(this.fabSurface);
        else carryOver(previous ?? undefined, this.fabSurface);
      }
    }

    this.onScroll();
    if (still) this.draw();
    else {
      this.fill();
      this.run();
    }
  };

  private size(canvas: HTMLCanvasElement, width: number, height: number) {
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    const w = Math.round(width * this.dpr);
    const h = Math.round(height * this.dpr);
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
  }

  /** The FAB's pile fades as the hero scrolls away */
  private onScroll = () => {
    this.scrollY = window.scrollY;
    const { fabCanvas } = this.options;
    if (!fabCanvas) return;
    const heroLeft = this.pageY + this.height - this.scrollY;
    fabCanvas.style.opacity = String(Math.max(0, Math.min(1, heroLeft / (this.viewHeight * 0.4))));
  };

  // ---------- Flakes ----------

  /** Matches the number of flakes to the screen. New ones wait above the hero, so the scene starts empty */
  private fill() {
    const wanted = Math.round((this.width < 768 ? FLAKES_MOBILE : FLAKES_DESKTOP) * this.density);
    this.flakes.length = Math.min(this.flakes.length, wanted);
    while (this.flakes.length < wanted) {
      const at = this.flakes.length / wanted;
      // Interleaved, so dropping flakes later thins every layer
      const pick = (at * 7.31 + Math.random() * 0.1) % 1;
      const layer = pick < LAYERS[0].share ? LAYERS[0] : pick < LAYERS[0].share + LAYERS[1].share ? LAYERS[1] : LAYERS[2];
      const flake: Flake = { layer, x: 0, y: 0, r: 0, speed: 0, sway: 0, swayRate: 0, phase: 0, pushX: 0, pushY: 0, passed: null };
      this.recycle(flake);
      flake.y = -Math.random() * this.height * (flake.speed / 60);
      this.flakes.push(flake);
    }
  }

  private recycle(f: Flake) {
    const size = Math.random();
    f.r = f.layer.radius[0] + size * (f.layer.radius[1] - f.layer.radius[0]);
    f.speed = f.layer.speed[0] + (size * 0.6 + Math.random() * 0.4) * (f.layer.speed[1] - f.layer.speed[0]);
    f.sway = between(SWAY);
    f.swayRate = 0.5 + Math.random() * 0.9;
    f.phase = Math.random() * Math.PI * 2;
    f.x = Math.random() * (this.width + 80) - 40;
    f.y = -f.r - Math.random() * 40;
    f.pushX = f.pushY = 0;
    f.passed = null;
  }

  private blow(dt: number) {
    const t = this.time;
    let wind = WIND * (0.6 * Math.sin(t * 0.13) + 0.4 * Math.sin(t * 0.31 + 2));
    this.nextGust -= dt;
    if (this.nextGust <= 0 && this.gustAt < 0) {
      this.gustAt = 0;
      this.gustSide = Math.random() < 0.5 ? -1 : 1;
    }
    if (this.gustAt >= 0) {
      this.gustAt += dt;
      if (this.gustAt >= GUST_LENGTH) {
        this.gustAt = -1;
        this.nextGust = between(GUST_EVERY);
      } else {
        wind += this.gustSide * GUST * Math.sin((Math.PI * this.gustAt) / GUST_LENGTH) ** 2;
      }
    }
    this.wind = wind;
  }

  private movePointer({ pointerType, clientX: x, clientY: y, timeStamp: at }: PointerEvent) {
    if (pointerType !== 'mouse') return;
    const from = this.pointer;
    const gap = from ? (at - from.at) / 1000 : 0;
    const limit = (v: number) => Math.max(-900, Math.min(900, v));
    const fresh = from && gap > 0 && gap < 0.12;
    const vx = fresh ? limit((x - from.x) / gap) : 0;
    const vy = fresh ? limit((y - from.y) / gap) : 0;
    this.pointer = { x, y, vx, vy, at };
    if (!from || !this.frame) return;
    // Everything it swept past since the last event, so a fast flick doesn't skip any
    for (const s of this.surfaces) this.brush(s, from.x - this.pageX, x - this.pageX, y + this.scrollY - this.pageY, vx);
    if (this.fabSurface) this.brush(this.fabSurface, from.x - this.fabX, x - this.fabX, y - this.fabY, vx);
  }

  /** Sweeps snow off the columns the pointer passed, in the direction it was moving */
  private brush(s: Surface, fromX: number, toX: number, y: number, vx: number) {
    if (y < s.top - s.max - BRUSH_RADIUS || y > s.bottom) return;
    const low = Math.min(fromX, toX) - BRUSH_RADIUS;
    const high = Math.max(fromX, toX) + BRUSH_RADIUS;
    const start = Math.max(0, Math.floor((low - s.left) / s.column));
    const end = Math.min(s.snow.length - 1, Math.floor((high - s.left) / s.column));
    for (let i = start; i <= end; i++) {
      const height = s.snow[i];
      if (height < 0.3 || y < s.base[i] - height - BRUSH_RADIUS || y > s.base[i] + BRUSH_RADIUS) continue;
      if (Math.random() < Math.min(0.45, height * 0.12)) {
        this.shed(s, s.left + (i + 0.5) * s.column, s.base[i] - height * Math.random(), vx * 0.12, 1.3 + Math.random() * Math.min(3, height * 0.4));
      }
      s.snow[i] = height * 0.35;
    }
  }

  private moveFlakes(dt: number) {
    if (this.pointer) {
      // It may have stopped since its last event
      this.pointer.vx *= Math.exp(-dt * 8);
      this.pointer.vy *= Math.exp(-dt * 8);
    }
    const mouseX = this.pointer ? this.pointer.x - this.pageX : -9999;
    const mouseY = this.pointer ? this.pointer.y + this.scrollY - this.pageY : -9999;
    const fade = Math.exp(-dt * 2.2);
    for (const f of this.flakes) {
      if (f.y > this.height) {
        if (!this.melting) this.recycle(f);
        continue;
      }
      const dx = f.x - mouseX;
      const dy = f.y - mouseY;
      const distance = Math.hypot(dx, dy);
      if (distance < POINTER_RADIUS && distance > 0) {
        const near = (1 - distance / POINTER_RADIUS) * f.layer.wind;
        const push = near * POINTER_PUSH * 3 * dt;
        const wake = near * POINTER_WAKE * 12 * dt;
        f.pushX += (dx / distance) * push + this.pointer!.vx * wake;
        f.pushY += (dy / distance) * push * 0.5 + this.pointer!.vy * wake;
      }
      f.pushX *= fade;
      f.pushY *= fade;
      const fromY = f.y;
      f.x += (this.wind * f.layer.wind + Math.sin(this.time * f.swayRate + f.phase) * f.sway + f.pushX) * dt;
      f.y += Math.max(-f.speed, f.speed + f.pushY) * dt;
      if (f.x < -40) f.x += this.width + 80;
      else if (f.x > this.width + 40) f.x -= this.width + 80;
      if (f.layer.lands && !this.melting && this.land(f, fromY)) this.recycle(f);
    }
  }

  /** Whether the flake met a surface on its way from fromY to where it is now */
  private land(f: Flake, fromY: number) {
    for (const s of this.surfaces) if (this.hits(s, f, f.x, fromY, f.y)) return true;
    const s = this.fabSurface;
    if (!s || this.chatOpen) return false;
    // The FAB stays put in the window while the hero moves under it
    const dx = this.pageX - this.fabX;
    const dy = this.pageY - this.scrollY - this.fabY;
    return this.hits(s, f, f.x + dx, fromY + dy, f.y + dy);
  }

  private hits(s: Surface, f: Flake, x: number, fromY: number, toY: number) {
    if (x < s.left || x >= s.right || toY < s.top - s.max || f.passed === s) return false;
    const i = Math.min(s.base.length - 1, Math.floor((x - s.left) / s.column));
    const base = s.base[i];
    // Everything the flake passed through this frame, down to the solid edge
    if (Number.isNaN(base) || fromY > base || toY < base - s.snow[i]) return false;
    if (Math.random() > PILES[s.pile].catches) {
      f.passed = s;
      return false;
    }
    this.add(s, i, f.r);
    return true;
  }

  private add(s: Surface, at: number, r: number) {
    const { spread, volume } = PILES[s.pile];
    const amount = (Math.PI * r * r * PILE_RATE * volume) / s.column;
    let total = 0;
    for (let d = -spread; d <= spread; d++) total += 1 - (d / (spread + 1)) ** 2;
    for (let d = -spread; d <= spread; d++) {
      const i = at + d;
      if (i < 0 || i >= s.snow.length || Number.isNaN(s.base[i])) continue;
      const room = Math.max(0, 1 - s.snow[i] / s.cap[i]);
      s.snow[i] = Math.min(s.cap[i], s.snow[i] + (amount * room * (1 - (d / (spread + 1)) ** 2)) / total);
    }
  }

  // ---------- Piles ----------

  /** Moves snow downhill wherever it is too steep to hold, and off open edges */
  private settle(s: Surface, forward: boolean) {
    const { base, snow } = s;
    const n = snow.length;
    const first = base.findIndex(y => !Number.isNaN(y));
    let end = n - 1;
    while (end > first && Number.isNaN(base[end])) end--;
    let lostLeft = 0;
    let lostRight = 0;
    for (let step = 0; step <= n; step++) {
      // The pair of columns a, a + 1; -1 and n are the open ends
      const a = (forward ? step : n - step) - 1;
      const b = a + 1;
      const hasA = a >= 0 && !Number.isNaN(base[a]);
      const hasB = b < n && !Number.isNaN(base[b]);
      if (!hasA && !hasB) continue;
      if (hasA && hasB && Math.abs(base[a] - base[b]) <= LEDGE) {
        const drop = base[b] - snow[b] - (base[a] - snow[a]);
        const excess = Math.abs(drop) - SLOPE * s.column;
        // A little always evens out, which keeps the outline smooth
        const [high, low] = drop > 0 ? [a, b] : [b, a];
        const even = Math.max(0, snow[high] - snow[low]) * 0.04;
        const moved = Math.min(snow[high], Math.max(excess * 0.4, even));
        if (moved > 0) { snow[high] -= moved; snow[low] += moved; }
      } else {
        const aIsHigher = hasA && (!hasB || base[a] < base[b]);
        const high = aIsHigher ? a : b;
        const extra = (snow[high] - EDGE_HEIGHT) * 0.4;
        if (extra <= 0) continue;
        snow[high] -= extra;
        if (b === first) lostLeft += extra;
        if (a === end) lostRight += extra;
      }
    }
    if (isText(s)) return;
    // Snow pushed past an end falls as a new flake, about as often as there is a flake's worth
    if (Math.random() < lostLeft * 0.12) this.shed(s, s.left - 1, base[first], -8);
    if (Math.random() < lostRight * 0.12) this.shed(s, s.right + 1, base[end], 8);
  }

  /** A finished pile in one go, for the still scene */
  private settleFully(s: Surface) {
    for (let i = 0; i < s.snow.length; i++) if (!Number.isNaN(s.base[i])) s.snow[i] = s.cap[i] * 0.8;
    const clumps = this.clumps;
    this.clumps = [];
    for (let i = 0; i < 80; i++) this.settle(s, i % 2 === 0);
    this.clumps = clumps;
  }

  private shed(s: Surface, x: number, y: number, vx: number, r = 1.2 + Math.random() * 1.2) {
    const clump = this.clumps.find(c => !c.live);
    if (!clump) return;
    clump.live = true;
    clump.onFab = s === this.fabSurface;
    clump.x = x;
    clump.y = y;
    clump.vx = vx + (Math.random() - 0.5) * 16;
    clump.vy = Math.random() * 60 - 45; // some puffs up before it falls
    clump.r = r;
    clump.age = 0;
  }

  /** Knocks part of a pile loose, or all of it */
  private drop(s: Surface, share: number) {
    for (let i = 0; i < s.snow.length; i++) {
      const height = s.snow[i];
      if (!height) continue;
      if (Math.random() < Math.min(0.6, height * share * 0.32)) {
        this.shed(s, s.left + (i + 0.5) * s.column, s.base[i] - height * Math.random(), 0, 1.6 + Math.random() * Math.min(3.6, 1.2 + height * 0.4));
      }
      s.snow[i] = height * (1 - share * (share < 1 ? 0.6 + Math.random() * 0.8 : 1));
    }
  }

  private moveClumps(dt: number) {
    for (const c of this.clumps) {
      if (!c.live) continue;
      c.age += dt;
      c.vy += GRAVITY * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      if (c.age > DROP_FADE) c.live = false;
    }
  }

  // ---------- The loop ----------

  private tick = (now: number) => {
    this.frame = requestAnimationFrame(this.tick);
    const elapsed = this.last ? now - this.last : 16;
    this.last = now;
    const dt = Math.min(elapsed / 1000, 0.05);
    this.watchSpeed(elapsed);
    this.time += dt;
    this.blow(dt);
    this.moveFlakes(dt);
    this.moveClumps(dt);

    this.sinceTick += dt;
    if (this.sinceTick >= TICK) {
      const keep = this.melting ? Math.exp(-this.sinceTick * 5) : 1 - MELT_RATE * this.sinceTick;
      this.sinceTick = 0;
      const forward = Math.random() < 0.5;
      for (const s of this.surfaces) this.age(s, keep, forward);
      if (this.fabSurface) this.age(this.fabSurface, keep, forward);
    }

    this.draw();
    if (this.melting) {
      this.melting -= dt;
      if (this.melting <= 0) {
        this.melting = 0.001; // stays melted until React takes the canvases away
        this.finishMelt();
      }
    }
  };

  private age(s: Surface, keep: number, forward: boolean) {
    for (let i = 0; i < s.snow.length; i++) s.snow[i] *= keep;
    this.settle(s, forward);
    this.settle(s, !forward);
  }

  /** If frames stay slow, fall back to fewer flakes */
  private watchSpeed(elapsed: number) {
    if (elapsed > 250) return;
    this.frameTotal += elapsed;
    if (++this.frames < 90) return;
    if (this.frameTotal / this.frames > SLOW_FRAME && this.density > MIN_FLAKES) {
      this.density = Math.max(MIN_FLAKES, this.density * 0.8);
      this.fill();
    }
    this.frames = this.frameTotal = 0;
  }

  // ---------- Drawing ----------

  private draw() {
    const { ctx, fabCtx, width, height, dpr } = this;
    const strength = this.melting ? this.melting / MELT_AWAY : 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    if (!this.options.still) {
      // The far layer goes behind the photo and filled buttons
      this.drawFlakes(ctx, true, strength);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'destination-out';
      for (const s of this.surfaces) {
        if (!s.opaque) continue;
        ctx.beginPath();
        ctx.roundRect(s.left, s.top, s.right - s.left, s.bottom - s.top, s.radius);
        ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.globalAlpha = 1;
    for (const s of this.surfaces) this.drawPile(ctx, s);
    if (!this.options.still) {
      this.drawFlakes(ctx, false, strength);
      this.drawClumps(ctx, false, strength);
    }

    if (!fabCtx) return;
    fabCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fabCtx.globalAlpha = 1;
    fabCtx.clearRect(0, 0, this.fabWidth, this.fabHeight);
    if (this.fabSurface) this.drawPile(fabCtx, this.fabSurface);
    this.drawClumps(fabCtx, true, strength);
  }

  private stamp(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, alpha: number) {
    const size = r * 1.35;
    ctx.globalAlpha = alpha;
    ctx.drawImage(this.sprite, x - size, y - size, size * 2, size * 2);
  }

  private drawFlakes(ctx: CanvasRenderingContext2D, far: boolean, strength: number) {
    for (const f of this.flakes) {
      if (f.layer.lands === far || f.y < -f.r || f.y > this.height) continue;
      this.stamp(ctx, f.x, f.y, f.r, f.layer.alpha * strength * Math.min(1, (this.height - f.y) / BOTTOM_FADE));
    }
  }

  private drawClumps(ctx: CanvasRenderingContext2D, onFab: boolean, strength: number) {
    for (const c of this.clumps) {
      if (c.live && c.onFab === onFab) this.stamp(ctx, c.x, c.y, c.r, strength * Math.min(1, 2 * (1 - c.age / DROP_FADE)));
    }
  }

  private drawPile(ctx: CanvasRenderingContext2D, s: Surface) {
    const n = s.snow.length;
    const text = isText(s);
    if (text) ctx.fillStyle = COLORS.text;
    else {
      const fill = ctx.createLinearGradient(0, s.top - s.max * 0.9, 0, s.top + 1);
      fill.addColorStop(0, COLORS.pileTop);
      fill.addColorStop(0.55, COLORS.pileMiddle);
      fill.addColorStop(1, COLORS.pileBase);
      ctx.fillStyle = fill;
    }
    // One shape per unbroken stretch of snow
    let start = -1;
    for (let i = 0; i <= n; i++) {
      const covered = i < n && s.snow[i] > 0.12; // gaps hold no snow
      if (start >= 0 && (!covered || Math.abs(s.base[i] - s.base[i - 1]) > LEDGE)) {
        this.drawStretch(ctx, s, start, i - 1, text);
        start = -1;
      }
      if (covered && start < 0) start = i;
    }
  }

  private drawStretch(ctx: CanvasRenderingContext2D, s: Surface, from: number, to: number, text: boolean) {
    const { base, snow, left, column } = s;
    const x = (i: number) => left + (i + 0.5) * column;
    // Tucked just under the edge, so no gap shows between snow and surface
    const tuck = text ? 0.3 : 0.6;
    const start = x(from) - column / 2;
    const end = x(to) + column / 2;
    const outline = () => {
      ctx.moveTo(start, base[from] + tuck);
      for (let i = from; i < to; i++) {
        const y = base[i] - snow[i];
        ctx.quadraticCurveTo(x(i), y, (x(i) + x(i + 1)) / 2, (y + base[i + 1] - snow[i + 1]) / 2);
      }
      ctx.quadraticCurveTo(x(to), base[to] - snow[to], end, base[to] + tuck);
    };
    if (!text) {
      ctx.beginPath();
      ctx.moveTo(start, base[from] + 1.5);
      for (let i = from; i <= to; i++) ctx.lineTo(x(i), base[i] + 1.5);
      ctx.strokeStyle = COLORS.shadow;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.beginPath();
    outline();
    for (let i = to; i >= from; i--) ctx.lineTo(x(i), base[i] + tuck);
    ctx.fill();
    if (!text) {
      ctx.beginPath();
      outline();
      ctx.strokeStyle = COLORS.highlight;
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
  }
}
