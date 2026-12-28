// The route-and-anchor map between Classic and the Lab. For every route it
// lists the places both modes have, in reading order. Each mode marks the
// matching element with data-place="<key>", and scripts/prerender.mjs fails the
// build if either mode is missing one, so switching always has somewhere to land.
//
// Inside a place, an element marked data-place-flow holds the same blocks in
// both modes (the same paragraphs in the same order). There a switch lands on
// the same block, at the same spot in the window.
import { CASE_STUDIES } from './content/case-studies';
import { BLOG_POSTS } from './content/blog';
import { RABBIT_HOLE_ENTRIES } from './content/rabbit-hole';
import { groupByCompany } from './pages/Resume';
import { parseRoute, type Page } from './router';
import { bootPending } from './mode';

export const projectPlace = (slug: string) => `project-${slug}`;
export const postPlace = (slug: string) => `post-${slug}`;
export const jobPlace = (index: number) => `job-${index + 1}`;
export const sectionPlace = (index: number) => `section-${index + 1}`;

const PROJECT_PLACES = CASE_STUDIES.map(c => projectPlace(c.slug));

/** Every place on a route, in reading order */
export function placesFor(pathname: string): string[] {
  const { page, projectId, postSlug } = parseRoute(pathname);
  // One full-screen page for both modes, with no footer and nothing to switch between
  if (page === 'aidan') return [];
  return [...pagePlaces(), 'footer'];

  function pagePlaces(): string[] {
    switch (page as Exclude<Page, 'aidan'>) {
      //                      Classic                              Lab (Sequencer)
      case 'welcome': return [
        'hero',            // portrait and introduction            step grid, readout and guide
        'ethos',           // One problem, 13+ years               the same, as a panel
        ...PROJECT_PLACES, // Latest Projects cards                plain list under the grid
      ];
      case 'about': return [
        'story',           // My Story                             Liner notes
        'teaching',        // Teaching                             Teaching
        'ai-workflow',     // AI Workflow                          AI Workflow
        'proficiencies',   // Proficiencies                        Proficiencies
        'experience',      // Experience, Campspot for scale       Rack, Campspot for scale
        'outside',         // Outside of Work                      Outside of Work
      ];
      case 'work': {
        if (projectId === null) return ['head', ...PROJECT_PLACES]; // title and cards; pattern bank and plain list
        const study = CASE_STUDIES.find(c => c.id === projectId)!;
        return [
          'head',                                                   // title and media; title, grid or arrangement
          ...(study.content ?? []).map((_, i) => sectionPlace(i)),  // the write-up, section by section, in both
          ...(study.arc ? ['arc'] : []),                            // Story arc links
        ];
      }
      case 'blog': return postSlug ? ['head', 'body'] : ['head', ...BLOG_POSTS.map(p => postPlace(p.slug))];
      case 'connect': return ['head', 'links'];
      case 'ask': return ['head', 'how'];
      case 'rabbit-hole': return ['head', ...(RABBIT_HOLE_ENTRIES.length ? ['latest'] : []), ...(RABBIT_HOLE_ENTRIES.length > 1 ? ['library'] : [])];
      case 'resume': return ['head', ...groupByCompany().map((_, i) => jobPlace(i)), 'teaching', 'skills', 'education'];
      case 'not-found': return ['head'];
    }
  }
}

export interface Place {
  /** null: the top of the page */
  key: string | null;
  /** Where the place's top edge sat in the window */
  top: number;
  /** The block being read, when the place has a flow */
  block?: { index: number; of: number; fraction: number };
}

const find = (key: string) => document.querySelector<HTMLElement>(`[data-place="${CSS.escape(key)}"]`);

/** The height a sticky site header covers */
function headerHeight(): number {
  const header = document.querySelector<HTMLElement>('[data-site-header]');
  return header && getComputedStyle(header).position === 'sticky' ? header.offsetHeight : 0;
}

/** What the visitor is reading crosses this line, clear of anything pinned to the top */
const readingLine = () => window.innerHeight * 0.35;

/** The blocks of a flow, looking through single wrappers to the first element with real siblings */
function blocksOf(place: HTMLElement): HTMLElement[] {
  let flow = place.matches('[data-place-flow]') ? place : place.querySelector<HTMLElement>('[data-place-flow]');
  while (flow && flow.children.length === 1 && flow.firstElementChild!.children.length > 0) flow = flow.firstElementChild as HTMLElement;
  return flow ? ([...flow.children] as HTMLElement[]) : [];
}

/** Where the visitor is now, in terms both modes share */
export function capturePlace(pathname: string): Place {
  if (window.scrollY < 8) return { key: null, top: 0 };
  const line = readingLine();
  const found = placesFor(pathname).map(key => ({ key, el: find(key) })).filter((p): p is { key: string; el: HTMLElement } => !!p.el);
  const boxes = found.map(p => ({ ...p, box: p.el.getBoundingClientRect() })).filter(p => p.box.height > 0);
  // The first place across the line, or the nearest one above it (columns end at different heights)
  const here = boxes.find(p => p.box.top <= line && p.box.bottom > line)
    ?? boxes.filter(p => p.box.top <= line).sort((a, b) => b.box.bottom - a.box.bottom)[0];
  if (!here) return { key: null, top: 0 };
  const place: Place = { key: here.key, top: here.box.top };
  const blocks = blocksOf(here.el);
  for (let index = blocks.length - 1; index >= 0; index--) {
    const box = blocks[index].getBoundingClientRect();
    if (box.top <= line) {
      place.block = { index, of: blocks.length, fraction: Math.min(1, (line - box.top) / Math.max(1, box.height)) };
      break;
    }
  }
  return place;
}

/** Scrolls the matching place to where the old mode had it */
function goToPlace(pathname: string, place: Place) {
  if (place.key === null) { window.scrollTo({ top: 0, behavior: 'instant' }); return; }
  let el = find(place.key);
  if (!el) {
    // Not on the page yet (the blog index loads older posts as you scroll): the nearest place before it
    const order = placesFor(pathname);
    for (let i = order.indexOf(place.key) - 1; i >= 0 && !el; i--) el = find(order[i]);
  }
  if (!el) return;
  const blocks = blocksOf(el);
  let delta: number;
  if (place.block && blocks.length === place.block.of) {
    const box = blocks[place.block.index].getBoundingClientRect();
    delta = box.top + place.block.fraction * box.height - readingLine();
  } else {
    // Same section, different layout: show its start, clear of the header
    const clear = headerHeight() + Math.max(16, parseFloat(getComputedStyle(el).scrollMarginTop) || 0);
    delta = el.getBoundingClientRect().top - Math.max(clear, Math.min(place.top, readingLine()));
  }
  window.scrollTo({ top: window.scrollY + delta, behavior: 'instant' });
}

/** Restores a place after a switch, and holds it while fonts and media settle, until the visitor moves */
export function restorePlace(pathname: string, place: Place) {
  holdWhileSettling(() => goToPlace(pathname, place));
}

/** Scrolls now, and again whenever the page changes height, until it settles or the visitor takes over */
export function holdWhileSettling(go: () => void) {
  go();
  const observer = new ResizeObserver(go);
  observer.observe(document.body);
  const inputs = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
  const stop = () => {
    if (bootPending()) return; // skipping the boot isn't moving around the page
    finish();
  };
  const finish = () => {
    observer.disconnect();
    clearTimeout(timer);
    inputs.forEach(type => window.removeEventListener(type, stop, true));
  };
  const timer = setTimeout(finish, 1200);
  inputs.forEach(type => window.addEventListener(type, stop, { passive: true, capture: true }));
}
