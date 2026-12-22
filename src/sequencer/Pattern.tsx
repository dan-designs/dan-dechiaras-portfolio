import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { Lock } from 'lucide-react';
import { Link, pagePath } from '../router';
import { SecondaryVideo } from '../App';
import type { CaseStudy } from '../content/types';
import { padNumber, projectBySlug, type SeqProject } from './data';
import {
  BANK_LABEL, LANE_LABEL, LANE_ORDER, SECTION_LABEL, SECTION_ORDER, STEPS,
  crossovers, inOrder, isOpen, sectionOf, stepsOf, trigAt,
  type Lane, type Pattern, type Section, type Trig,
} from './patterns';
import { Monitor, MorePatterns, ArcLinks, KeyMetrics, OutLink } from './Work';
import { sectionPlace } from '../places';
import { Wire, XrayNotes, useSeq } from './shared';

/** Where each beat's detail lives in the plain list */
const beatId = (t: Trig) => `beat-${t.id}`;
const sectionId = (s: Section) => `pattern-${s}`;

/**
 * Every grid element is placed by two pairs of coordinates: one for the wide
 * layout (lanes are rows, steps are columns) and one for the rotated narrow
 * layout (steps are rows, lanes are columns). CSS picks the pair, so the DOM,
 * and with it the reading and tab order, is the same at every width: step by
 * step, Product, Design, Engineering.
 */
type Spot = [row: number, col: number, colSpan?: number, rowSpan?: number];
function place(wide: Spot, narrow: Spot): CSSProperties {
  return {
    ['--wr' as string]: wide[0], ['--wc' as string]: wide[1], ['--ws' as string]: wide[2] ?? 1, ['--wrs' as string]: wide[3] ?? 1,
    ['--nr' as string]: narrow[0], ['--nc' as string]: narrow[1], ['--ns' as string]: narrow[2] ?? 1, ['--nrs' as string]: narrow[3] ?? 1,
  };
}

/** Steps where two or more lanes act together */
type Crossings = Map<number, Lane[]>;

/** "crossover with Design and Engineering": the other lanes at this step */
function crossWith(lane: Lane, lanes: Lane[] | undefined) {
  const others = (lanes ?? []).filter(l => l !== lane).map(l => LANE_LABEL[l]);
  return others.length ? `crossover with ${others.join(' and ')}` : '';
}

/** The lens comes from ?lens= and is applied after load; anything else means no lens */
const isLane = (v: string | null): v is Lane => !!v && (LANE_ORDER as string[]).includes(v);
const readLens = (): Lane | null => {
  const value = new URLSearchParams(window.location.search).get('lens');
  return isLane(value) ? value : null;
};

function writeLens(lens: Lane | null) {
  const url = new URL(window.location.href);
  if (lens) url.searchParams.set('lens', lens);
  else url.searchParams.delete('lens');
  window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
}

/** Wide layout: a lane-name column, then four pages of four steps with a thin spacer between pages */
const wideCol = (step: number) => step + 1 + Math.floor((step - 1) / 4);

/** Narrow layout: a lane header row, then per section one label row and four step rows */
const narrowRow = (step: number) => {
  const s = Math.floor((step - 1) / 4);
  return 2 + s * 5 + 1 + ((step - 1) % 4);
};

/** Grid focus and selection: one cell is in the tab order at a time (roving tabindex) */
type Cell = { step: number; lane: Lane };
const cellKey = (c: Cell) => `${c.step}-${c.lane}`;
const NARROW = '(max-width: 767px)';

function sectionCrumb(step: number) {
  return SECTION_LABEL[sectionOf(step)];
}

/**
 * The pattern at a glance. ARIA rows are lanes and columns are steps, as on
 * a wide screen; the rows use display: contents, so each cell is still placed
 * by the CSS grid in either orientation. Every beat is a real link into the
 * story below, so before scripts load (or without them) the grid is a table
 * of contents; once live, arrow keys move and Enter or Space opens a beat.
 */
function PatternGrid({
  pattern, cross, lens, onLens, fill, onFill, live, focus, setFocus, open, onOpen, playhead, sweep,
}: {
  pattern: Pattern; cross: Crossings; lens: Lane | null; onLens: (l: Lane | null) => void; fill: boolean; onFill: (f: boolean) => void;
  live: boolean; focus: Cell; setFocus: (c: Cell) => void;
  open: Trig | null; onOpen: (t: Trig | null) => void;
  playhead: number | null; sweep: number | null;
}) {
  const head = sweep ?? playhead;
  const { xray } = useSeq();
  const gridRef = useRef<HTMLDivElement>(null);
  const steps = Array.from({ length: STEPS }, (_, i) => i + 1);

  const moveTo = (grid: HTMLElement, next: Cell) => {
    setFocus(next);
    grid.querySelector<HTMLElement>(`[data-cell="${cellKey(next)}"]`)?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-cell]');
    if (!el) return;
    const [stepText, lane] = (el.dataset.cell as string).split('-') as [string, Lane];
    const step = Number(stepText);
    const l = LANE_ORDER.indexOf(lane);
    // Arrow keys follow what is on screen: on a phone the grid is turned, so steps run down
    const narrow = window.matchMedia(NARROW).matches;
    const stepKeys = narrow ? { prev: 'ArrowUp', next: 'ArrowDown' } : { prev: 'ArrowLeft', next: 'ArrowRight' };
    const laneKeys = narrow ? { prev: 'ArrowLeft', next: 'ArrowRight' } : { prev: 'ArrowUp', next: 'ArrowDown' };
    let next: Cell | null = null;
    if (e.key === stepKeys.prev) next = { step: Math.max(1, step - 1), lane };
    else if (e.key === stepKeys.next) next = { step: Math.min(STEPS, step + 1), lane };
    else if (e.key === laneKeys.prev) next = { step, lane: LANE_ORDER[Math.max(0, l - 1)] };
    else if (e.key === laneKeys.next) next = { step, lane: LANE_ORDER[Math.min(LANE_ORDER.length - 1, l + 1)] };
    else if (e.key === 'Home') next = { step: 1, lane: e.ctrlKey ? LANE_ORDER[0] : lane };
    else if (e.key === 'End') next = { step: STEPS, lane: e.ctrlKey ? LANE_ORDER[LANE_ORDER.length - 1] : lane };
    else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const trig = trigAt(pattern, step, lane);
      if (trig) onOpen(open?.id === trig.id ? null : trig);
      return;
    } else if (e.key === 'Escape' && open) {
      e.preventDefault();
      onOpen(null);
      return;
    }
    if (next) {
      e.preventDefault();
      moveTo(e.currentTarget, next);
    }
  };

  return (
    <section aria-labelledby="seq-pgrid-h" className="seq-panel seq-panel-deep seq-pgrid-panel">
      <Wire>div[role=grid] · roving tabindex</Wire>
      <div className="seq-pgrid-head">
        <h2 id="seq-pgrid-h" className="seq-eyebrow">The pattern</h2>
        <p id="seq-pgrid-hint" className="seq-pgrid-legend">
          Each lane is a line of sixteen steps. A lit key is a beat; select one to read it here.
          <span className="sr-only"> Arrow keys move between steps and lanes, Enter or Space opens a beat, Escape closes it.</span>
          <span className="seq-pgrid-legend-cross" aria-hidden="true">◆ Lanes cross</span>
        </p>
      </div>
      <LensSwitch pattern={pattern} cross={cross} lens={lens} onLens={onLens} fill={fill} onFill={onFill} />
      <div className="seq-pgrid" ref={gridRef} onKeyDown={live ? onKeyDown : undefined}>
        {xray && <LockCables pattern={pattern} gridRef={gridRef} />}
        {SECTION_ORDER.map((section, s) => (
          <a
            key={section}
            href={`#${sectionId(section)}`}
            className={`seq-pgrid-section${head && sectionOf(head) === section ? ' is-now' : ''}`}
            aria-current={playhead && sectionOf(playhead) === section ? 'location' : undefined}
            style={place([1, 2 + s * 5, 4], [2 + s * 5, 1, 4])}
          >
            {SECTION_LABEL[section]}
            <span className="seq-pgrid-range" aria-hidden="true"> · {stepsOf(section)[0]}–{stepsOf(section)[3]}</span>
          </a>
        ))}
        {steps.map(step => cross.has(step) && (
          <span key={`band-${step}`} className="seq-pgrid-band" style={place([3, wideCol(step), 1, 3], [narrowRow(step), 2, 3])} aria-hidden="true" />
        ))}
        {head && (
          <span className="seq-pgrid-playhead" style={place([2, wideCol(head), 1, 4], [narrowRow(head), 1, 4])} aria-hidden="true" />
        )}
        <div role="grid" aria-labelledby="seq-pgrid-h" aria-describedby="seq-pgrid-hint" className="seq-contents">
          <div role="row" className="seq-contents">
            <span role="columnheader" className="sr-only">Lane</span>
            {steps.map(step => (
              <span
                key={step}
                role="columnheader"
                className={`seq-pgrid-num${cross.has(step) ? ' is-cross' : ''}${head === step ? ' is-now' : ''}`}
                style={place([2, wideCol(step)], [narrowRow(step), 1])}
              >
                <span aria-hidden="true">{padNumber(step)}</span>
                <span className="sr-only">Step {step}, {sectionCrumb(step)}</span>
                {cross.has(step) && <span className="seq-cross-mark" aria-hidden="true">◆</span>}
              </span>
            ))}
          </div>
          {LANE_ORDER.map((lane, l) => (
            <div role="row" key={lane} className="seq-contents">
              <span role="rowheader" data-lane={lane} className={`seq-pgrid-lane is-${lane}`} style={place([l + 3, 1], [1, l + 2])}>
                {LANE_LABEL[lane]}
              </span>
              {steps.map(step => {
                const trig = trigAt(pattern, step, lane);
                const lanes = cross.get(step);
                const cell = { step, lane };
                const tabIndex = live ? (cellKey(cell) === cellKey(focus) ? 0 : -1) : undefined;
                const hit = sweep === step ? ' is-hit' : '';
                return (
                  <span role="gridcell" key={step} className="seq-pcell" style={place([l + 3, wideCol(step)], [narrowRow(step), l + 2])}>
                    {trig ? (
                      <a
                        href={`#${beatId(trig)}`}
                        data-cell={cellKey(cell)}
                        tabIndex={tabIndex}
                        data-lock={isOpen(trig) && trig.lock ? trig.lock.by : undefined}
                        className={`seq-pkey is-trig is-${lane}${lanes ? ' is-cross' : ''}${isOpen(trig) ? '' : ' is-gated'}${open?.id === trig.id ? ' is-open' : ''}${hit}`}
                        aria-expanded={live ? open?.id === trig.id : undefined}
                        aria-controls={live && open?.id === trig.id ? 'seq-tdetail' : undefined}
                        onClick={live ? e => { e.preventDefault(); setFocus(cell); onOpen(open?.id === trig.id ? null : trig); } : undefined}
                      >
                        <span className="sr-only">
                          {LANE_LABEL[lane]}, step {step}, {sectionCrumb(step)}: {trig.title}
                          {lanes ? `, ${crossWith(lane, lanes)}` : ''}
                          {isOpen(trig) && trig.lock ? `, constraint set by ${LANE_LABEL[trig.lock.by]}` : ''}
                          {isOpen(trig) ? '' : ', details on request'}
                        </span>
                        {isOpen(trig) && trig.lock && <LockMark />}
                        {!isOpen(trig) && <LockMark gated />}
                      </a>
                    ) : (
                      <span data-cell={cellKey(cell)} tabIndex={tabIndex} className={`seq-pkey${hit}`} onClick={live ? () => setFocus(cell) : undefined}>
                        <span className="sr-only">{LANE_LABEL[lane]}, step {step}: no beat</span>
                      </span>
                    )}
                  </span>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      {open && (
        <TrigDetail
          trig={open}
          lanes={cross.get(open.step)}
          // Closing from inside the panel hands focus back to the beat's key, not to the page
          onClose={() => {
            onOpen(null);
            gridRef.current?.querySelector<HTMLElement>(`[data-cell="${cellKey({ step: open.step, lane: open.lane })}"]`)?.focus();
          }}
        />
      )}
    </section>
  );
}

/**
 * X-ray only: a patch cable from each lock marker to the lane that set the
 * constraint, so the dependency between lanes is drawn, not just stated.
 */
function LockCables({ pattern, gridRef }: { pattern: Pattern; gridRef: RefObject<HTMLDivElement | null> }) {
  const [paths, setPaths] = useState<{ id: string; d: string; from: [number, number]; to: [number, number] }[]>([]);
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const measure = () => {
      const box = grid.getBoundingClientRect();
      const narrow = window.matchMedia(NARROW).matches;
      const next = [];
      for (const key of grid.querySelectorAll<HTMLElement>('[data-lock]')) {
        const lane = grid.querySelector<HTMLElement>(`[data-lane="${key.dataset.lock}"]`);
        const mark = key.querySelector('.seq-lock-mark');
        if (!lane || !mark) continue;
        const m = mark.getBoundingClientRect();
        const l = lane.getBoundingClientRect();
        const from: [number, number] = [m.left + m.width / 2 - box.left, m.top + m.height / 2 - box.top];
        // Wide: into the right edge of the lane name. Narrow: into the bottom of the lane's column header
        const to: [number, number] = narrow
          ? [l.left + l.width / 2 - box.left, l.bottom - box.top]
          : [l.right - 8 - box.left, l.top + l.height / 2 - box.top];
        // A short arc up out of the lock and across into the lane, kept inside the grid
        const d = narrow
          ? `M ${from[0]} ${from[1]} C ${from[0] + 28} ${from[1] - 20}, ${to[0]} ${to[1] + 48}, ${to[0]} ${to[1]}`
          : `M ${from[0]} ${from[1]} C ${from[0]} ${from[1] - 34}, ${to[0] + 70} ${to[1] - 18}, ${to[0]} ${to[1]}`;
        next.push({ id: key.dataset.cell as string, d, from, to });
      }
      setPaths(next);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(grid);
    // Fonts can shift label widths after first paint
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [gridRef, pattern]);
  if (!paths.length) return null;
  return (
    <svg className="seq-lock-cables" aria-hidden="true">
      {paths.map(p => (
        <g key={p.id}>
          <path d={p.d} pathLength={1} className="seq-lock-cable" />
          <circle cx={p.from[0]} cy={p.from[1]} r="3.5" className="seq-lock-jack" />
          <circle cx={p.to[0]} cy={p.to[1]} r="3.5" className="seq-lock-jack" />
        </g>
      ))}
    </svg>
  );
}

/** The selected beat, opened inline under the grid. Only the fields it has are shown */
function TrigDetail({ trig, lanes, onClose }: { trig: Trig; lanes?: Lane[]; onClose: () => void }) {
  const rows: [string, string][] = isOpen(trig)
    ? ([
      ['What happened', trig.what],
      ['Why', trig.why],
      ['Tradeoff', trig.tradeoff],
      trig.lock ? [`Set by ${LANE_LABEL[trig.lock.by]}`, trig.lock.note] : undefined,
      ['Evidence', trig.evidence],
    ].filter((r): r is [string, string] => !!r && !!r[1]))
    : [];
  return (
    <div
      id="seq-tdetail"
      role="region"
      aria-labelledby="seq-tdetail-h"
      className="seq-tdetail"
      onKeyDown={e => { if (e.key === 'Escape') { e.preventDefault(); onClose(); } }}
    >
      <Wire>div[role=region] · inline, no modal</Wire>
      <p className="seq-eyebrow seq-tdetail-meta">
        Step {padNumber(trig.step)} · {SECTION_LABEL[sectionOf(trig.step)]} · {LANE_LABEL[trig.lane]}
        {lanes && <span className="seq-beat-cross"><span aria-hidden="true">◆ </span>{crossWith(trig.lane, lanes).replace(/^c/, 'C')}</span>}
      </p>
      <h3 id="seq-tdetail-h" className="seq-display seq-tdetail-h">{trig.title}</h3>
      {rows.length ? (
        <dl className="seq-tdetail-fields">
          {rows.map(([k, v]) => (
            <div key={k} className={k === 'Evidence' ? 'is-evidence' : k.startsWith('Set by') ? 'is-lock' : undefined}>
              <dt>{k.startsWith('Set by') && <LockMark />}{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="seq-beat-gated"><LockMark gated />Details available on request.</p>
      )}
      <div className="seq-tdetail-actions">
        <a href={`#${beatId(trig)}`}>Read it in the story ▾</a>
        <button type="button" onClick={onClose}>Close</button>
      </div>
    </div>
  );
}

/**
 * A slim strip that stays at the top while the story is read: sixteen step
 * lamps with the playhead on the step being read, and the four section names
 * as jump links.
 */
function StoryStrip({ pattern, lens, playhead }: { pattern: Pattern; lens: Lane | null; playhead: number | null }) {
  return (
    <nav aria-label="Story position" className="seq-panel seq-pstrip">
      <ul className="seq-pstrip-sections">
        {SECTION_ORDER.map(section => (
          <li key={section}>
            <a
              href={`#${sectionId(section)}`}
              className={playhead && sectionOf(playhead) === section ? 'is-now' : undefined}
              aria-current={playhead && sectionOf(playhead) === section ? 'location' : undefined}
            >
              {SECTION_LABEL[section]}
            </a>
          </li>
        ))}
      </ul>
      <div className="seq-pstrip-steps" aria-hidden="true">
        {Array.from({ length: STEPS }, (_, i) => i + 1).map(step => {
          const here = pattern.trigs.filter(t => t.step === step);
          const lit = here.length > 0;
          const inLens = !!lens && here.some(t => t.lane === lens);
          return (
            <span
              key={step}
              className={`seq-pstrip-step${lit ? ' is-lit' : ''}${inLens ? ' is-lens' : ''}${playhead === step ? ' is-now' : ''}`}
            />
          );
        })}
      </div>
    </nav>
  );
}

/** Playhead = scroll position: the beat crossing a line 40% down the window is the step being read */
function usePlayhead(): number | null {
  const [step, setStep] = useState<number | null>(null);
  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const line = window.innerHeight * 0.4;
      const list = document.querySelector('.seq-plist');
      if (!list) return;
      const box = list.getBoundingClientRect();
      if (box.top > line || box.bottom < line) { setStep(null); return; }
      let current: number | null = null;
      for (const beat of list.querySelectorAll<HTMLElement>('[data-step]')) {
        if (beat.getBoundingClientRect().top <= line) current = Number(beat.dataset.step);
        else break;
      }
      setStep(current ?? 1);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(read); };
    read();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
  return step;
}

/** On load the playhead runs the pattern once, lighting each step as it passes; never with reduced motion */
function useLoadSweep(slug: string): number | null {
  const [step, setStep] = useState<number | null>(null);
  useEffect(() => {
    if (!window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return;
    let s = 0;
    const timer = window.setInterval(() => {
      s += 1;
      if (s > STEPS) { window.clearInterval(timer); setStep(null); return; }
      setStep(s);
    }, 70);
    return () => { window.clearInterval(timer); setStep(null); };
  }, [slug]);
  return step;
}

/** Read the pattern through one lane: a native radio group, kept in step with ?lens= */
function LensSwitch({ pattern, cross, lens, onLens, fill, onFill }: {
  pattern: Pattern; cross: Crossings; lens: Lane | null; onLens: (l: Lane | null) => void; fill: boolean; onFill: (f: boolean) => void;
}) {
  const options: (Lane | null)[] = [null, ...LANE_ORDER];
  const own = lens ? pattern.trigs.filter(t => t.lane === lens).length : 0;
  return (
    <div className="seq-lens">
      <fieldset className="seq-lens-set">
        <legend className="seq-lens-legend">Focus on a lane</legend>
        {options.map(opt => (
          <label key={opt ?? 'all'} className="seq-lens-opt">
            <input
              type="radio"
              name="seq-lens"
              value={opt ?? 'all'}
              checked={lens === opt}
              onChange={() => onLens(opt)}
            />
            <span>{opt ? LANE_LABEL[opt] : 'All'}</span>
          </label>
        ))}
      </fieldset>
      {lens && (
        <button type="button" className="seq-fill" aria-pressed={fill} onClick={() => onFill(!fill)}>
          Show everything
        </button>
      )}
      <p className="seq-lens-status">
        {!lens
          ? `All three lanes at equal weight, every beat open. ${cross.size} ${cross.size === 1 ? 'step is a crossover' : 'steps are crossovers'}, where lanes act together.`
          : fill
            ? `${LANE_LABEL[lens]} lit: ${own} ${own === 1 ? 'beat' : 'beats'}. Show everything is on, so every beat below is open.`
            : `${LANE_LABEL[lens]} lit: ${own} ${own === 1 ? 'beat' : 'beats'}, open below with the ${cross.size} crossover ${cross.size === 1 ? 'step' : 'steps'}. Other beats show their titles only.`}
      </p>
    </div>
  );
}

/** A small padlock: amber for a constraint another lane set, ink for a beat kept private */
function LockMark({ gated = false }: { gated?: boolean }) {
  return <Lock aria-hidden="true" className={`seq-lock-mark${gated ? ' is-gated' : ''}`} size={11} strokeWidth={2.25} />;
}

/** One beat, written out in full: the plain list is the whole story with no interaction */
function Beat({ trig, lanes, folded }: { trig: Trig; lanes?: Lane[]; folded: boolean }) {
  return (
    <li id={beatId(trig)} data-step={trig.step} className={`seq-beat is-${trig.lane}${lanes ? ' is-cross' : ''}${folded ? ' is-folded' : ''}`}>
      <p className="seq-eyebrow seq-beat-meta">
        <span className="seq-beat-led" aria-hidden="true" />Step {padNumber(trig.step)} · {LANE_LABEL[trig.lane]}
        {lanes && <span className="seq-beat-cross"><span aria-hidden="true">◆ </span>{crossWith(trig.lane, lanes).replace(/^c/, 'C')}</span>}
      </p>
      <h3 className="seq-display seq-beat-h">{trig.title}</h3>
      {folded ? null : isOpen(trig) ? (
        <div className="seq-beat-body">
          <p>{trig.what}</p>
          {trig.why && <p><span className="seq-beat-k">Why</span> {trig.why}</p>}
          {trig.tradeoff && <p><span className="seq-beat-k">Tradeoff</span> {trig.tradeoff}</p>}
          {trig.lock && <p className="seq-beat-lock"><span className="seq-beat-k"><LockMark />Set by {LANE_LABEL[trig.lock.by]}</span> {trig.lock.note}</p>}
          {trig.evidence && <p className="seq-beat-evidence"><span className="seq-beat-k">Evidence</span> {trig.evidence}</p>}
        </div>
      ) : (
        <p className="seq-beat-gated"><LockMark gated />Details available on request.</p>
      )}
    </li>
  );
}

function PatternList({ pattern, cross, lens, fill, playhead }: { pattern: Pattern; cross: Crossings; lens: Lane | null; fill: boolean; playhead: number | null }) {
  const beats = inOrder(pattern);
  return (
    <div className="seq-plist">
      <StoryStrip pattern={pattern} lens={lens} playhead={playhead} />
      {SECTION_ORDER.map(section => {
        const inSection = beats.filter(t => sectionOf(t.step) === section);
        const lanes = new Set<Lane>(inSection.map(t => t.lane));
        return (
          <section key={section} id={sectionId(section)} aria-labelledby={`${sectionId(section)}-h`} className="seq-panel seq-plist-section">
            <header className="seq-plist-head">
              <h2 id={`${sectionId(section)}-h`} className="seq-display seq-plist-h" tabIndex={-1}>{SECTION_LABEL[section]}</h2>
              <p className="seq-eyebrow">
                Steps {stepsOf(section)[0]} to {stepsOf(section)[3]} · {inSection.length} {inSection.length === 1 ? 'beat' : 'beats'} · {LANE_ORDER.filter(l => lanes.has(l)).map(l => LANE_LABEL[l]).join(', ')}
              </p>
            </header>
            <ol className="seq-beats">
              {inSection.map(t => (
                <Beat
                  key={t.id}
                  trig={t}
                  lanes={cross.get(t.step)}
                  // A lens opens its own lane; crossovers never fold; Show everything opens the rest
                  folded={!!lens && !fill && t.lane !== lens && !cross.has(t.step)}
                />
              ))}
            </ol>
          </section>
        );
      })}
    </div>
  );
}

/** The published write-up, kept whole below the pattern: Ask AI citations land on its section headings */
function WriteUp({ study }: { study: CaseStudy }) {
  if (!study.content?.length) return null;
  return (
    <section aria-labelledby="seq-writeup-h" className="seq-panel seq-case-article seq-writeup">
      <header className="seq-case-intro">
        <h2 id="seq-writeup-h" className="seq-display seq-plist-h">The full write-up</h2>
        <p className="seq-eyebrow">{study.arc ? `${study.arc.name} · ` : ''}{study.metric} · {study.timeframe} · {study.status}</p>
        <ul className="seq-tags" aria-label="Tags">
          {study.tags.map(tag => <li key={tag}>{tag}</li>)}
        </ul>
        <OutLink study={study} />
      </header>
      <Monitor study={study} />
      {study.secondaryVideo && <SecondaryVideo {...study.secondaryVideo} />}
      {study.content.map((s, i) => (
        <section key={i} id={sectionPlace(i)} data-place={sectionPlace(i)} className="seq-case-section" aria-labelledby={`seq-writeup-${i + 1}`}>
          <h3 id={`seq-writeup-${i + 1}`} className="seq-display seq-section-h">{s.title}</h3>
          <div data-place-flow className="seq-prose">{s.body}</div>
        </section>
      ))}
    </section>
  );
}

/** A case study as a pattern: three lanes, sixteen steps, and the whole story underneath */
export function SeqPattern({ study, pattern }: { study: CaseStudy; pattern: Pattern }) {
  const project = projectBySlug(study.slug) as SeqProject;
  const cross = crossovers(pattern);
  // Prerendered with no lens; the ?lens= value is applied once the page is live
  const [lens, setLens] = useState<Lane | null>(null);
  useEffect(() => { setLens(readLens()); }, [study.slug]);
  const chooseLens = (next: Lane | null) => { setLens(next); writeLens(next); };
  // Fill mode: with a lens on, open every beat on every lane
  const [fill, setFill] = useState(false);
  // The grid becomes a keyboard widget once scripts run; until then its keys are plain links
  const [live, setLive] = useState(false);
  useEffect(() => { setLive(true); }, []);
  const first = inOrder(pattern)[0];
  const [focus, setFocus] = useState<Cell>({ step: first.step, lane: first.lane });
  const [open, setOpen] = useState<Trig | null>(null);
  useEffect(() => {
    setOpen(null);
    setFocus({ step: first.step, lane: first.lane });
  }, [study.slug]);
  const playhead = usePlayhead();
  const sweep = useLoadSweep(study.slug);
  return (
    <div className="seq-case seq-pattern" data-lens={lens ?? undefined}>
      <XrayNotes notes={[
        { title: 'A Real Grid', description: 'The pattern is an ARIA grid: one Tab stop, arrow keys to move (they follow the screen, so on a phone Down is the next step), Enter or Space to open a beat inline below, and Escape to close it. Each key is still a link, so before scripts load it jumps to the beat in the story.' },
        { title: 'Playhead Follows the Reader', description: 'The step being read is marked in the grid and in the strip that stays at the top of the story, and its section link carries aria-current. The opening sweep runs only when the visitor allows motion.' },
        { title: 'One Order at Every Width', description: 'On a phone the grid turns on its side instead of scrolling or paging. The markup is the same, so reading and tab order stay step by step at every width.' },
        { title: 'A Lens, Not a Filter', description: 'Focusing on a lane is a native radio group that brightens one lane and dims the rest without hiding anything. Lit and dimmed keys differ in fill and outline as well as color, and the choice is kept in the address so a link opens the same lens.' },
        { title: 'Where Lanes Cross', description: 'Steps where two lanes act together carry a diamond marker and an outline, and each key there is announced as a crossover with the other lane. Crossovers stay lit in every lens.' },
        { title: 'Show Everything', description: 'With a lens on, beats outside it fold to their titles; crossovers never fold. Show everything is a native toggle button with aria-pressed that opens every beat again. Beats kept private render a placeholder only, so nothing hidden sits in the page.' },
        { title: 'Patch Cables', description: 'A padlock marks a beat whose decision another lane constrained, and the key says so to screen readers. In X-ray, an amber cable runs from each padlock to the lane that set the constraint.' },
        { title: 'The Whole Story, Plainly', description: 'Under the grid, every beat is written out in step order with its lane and step, readable top to bottom without touching the grid.' },
      ]} />

      <header data-place="head" className="seq-panel seq-case-head seq-pattern-head">
        <div className="seq-case-title">
          <Link href={pagePath('work')} className="seq-back">◂ Pattern bank</Link>
          <p className="seq-eyebrow">Pattern {padNumber(project.number)} · {BANK_LABEL[pattern.bank]} · {project.status}</p>
          <h1 className="seq-display seq-case-h1" tabIndex={-1}>{study.title}</h1>
          <p className="seq-lede seq-pattern-summary">{pattern.summary}</p>
        </div>
        <div className="seq-pattern-outcome">
          <p className="seq-eyebrow">Outcome</p>
          <p className="seq-pattern-outcome-text">{pattern.outcome}</p>
        </div>
      </header>

      <PatternGrid
        pattern={pattern} cross={cross} lens={lens} onLens={chooseLens} fill={fill} onFill={setFill}
        live={live} focus={focus} setFocus={setFocus} open={open} onOpen={setOpen}
        playhead={playhead} sweep={sweep}
      />
      <PatternList pattern={pattern} cross={cross} lens={lens} fill={fill} playhead={playhead} />
      <WriteUp study={study} />
      <KeyMetrics study={study} />
      <ArcLinks study={study} />
      <MorePatterns slug={study.slug} />
    </div>
  );
}
