import type { CSSProperties } from 'react';
import { Link, pagePath } from '../router';
import { SecondaryVideo } from '../App';
import type { CaseStudy } from '../content/types';
import { padNumber, projectBySlug, type SeqProject } from './data';
import {
  BANK_LABEL, LANE_LABEL, LANE_ORDER, SECTION_LABEL, SECTION_ORDER, STEPS,
  inOrder, isOpen, sectionOf, stepsOf, trigAt,
  type Lane, type Pattern, type Section, type Trig,
} from './patterns';
import { Monitor, MorePatterns } from './Work';
import { Wire, XrayNotes } from './shared';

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
function place(wide: [number, number, number?], narrow: [number, number, number?]): CSSProperties {
  return {
    ['--wr' as string]: wide[0], ['--wc' as string]: wide[1], ['--ws' as string]: wide[2] ?? 1,
    ['--nr' as string]: narrow[0], ['--nc' as string]: narrow[1], ['--ns' as string]: narrow[2] ?? 1,
  };
}

/** Wide layout: a lane-name column, then four pages of four steps with a thin spacer between pages */
const wideCol = (step: number) => step + 1 + Math.floor((step - 1) / 4);

/** Narrow layout: a lane header row, then per section one label row and four step rows */
const narrowRow = (step: number) => {
  const s = Math.floor((step - 1) / 4);
  return 2 + s * 5 + 1 + ((step - 1) % 4);
};

/** The pattern at a glance: a beat is a lit key that links to its place in the story below */
function PatternGrid({ pattern }: { pattern: Pattern }) {
  return (
    <nav aria-labelledby="seq-pgrid-h" className="seq-panel seq-panel-deep seq-pgrid-panel">
      <Wire>nav · a[href="#beat"]</Wire>
      <div className="seq-pgrid-head">
        <h2 id="seq-pgrid-h" className="seq-eyebrow">The pattern · jump to a beat</h2>
        <p className="seq-pgrid-legend" aria-hidden="true">
          Rows are lanes, columns are steps. A lit key is a beat.
        </p>
      </div>
      <div className="seq-pgrid">
        {LANE_ORDER.map((lane, l) => (
          <span key={lane} className="seq-pgrid-lane" style={place([l + 3, 1], [1, l + 2])} aria-hidden="true">
            {LANE_LABEL[lane]}
          </span>
        ))}
        {SECTION_ORDER.map((section, s) => (
          <a
            key={section}
            href={`#${sectionId(section)}`}
            className="seq-pgrid-section"
            style={place([1, 2 + s * 5, 4], [2 + s * 5, 1, 4])}
          >
            {SECTION_LABEL[section]}
            <span className="seq-pgrid-range" aria-hidden="true"> · {stepsOf(section)[0]}–{stepsOf(section)[3]}</span>
          </a>
        ))}
        {Array.from({ length: STEPS }, (_, i) => i + 1).map(step => (
          <StepColumn key={step} pattern={pattern} step={step} />
        ))}
      </div>
    </nav>
  );
}

function StepColumn({ pattern, step }: { pattern: Pattern; step: number }) {
  return (
    <>
      <span className="seq-pgrid-num" style={place([2, wideCol(step)], [narrowRow(step), 1])} aria-hidden="true">
        {padNumber(step)}
      </span>
      {LANE_ORDER.map((lane, l) => {
        const trig = trigAt(pattern, step, lane);
        const style = place([l + 3, wideCol(step)], [narrowRow(step), l + 2]);
        if (!trig) return <span key={lane} className="seq-pkey" style={style} aria-hidden="true" />;
        return (
          <a key={lane} href={`#${beatId(trig)}`} className="seq-pkey is-trig" style={style}>
            <span className="sr-only">{LANE_LABEL[lane]}, step {step}, {SECTION_LABEL[sectionOf(step)]}: {trig.title}</span>
          </a>
        );
      })}
    </>
  );
}

/** One beat, written out in full: the plain list is the whole story with no interaction */
function Beat({ trig }: { trig: Trig }) {
  return (
    <li id={beatId(trig)} className={`seq-beat is-${trig.lane}`}>
      <p className="seq-eyebrow seq-beat-meta">
        Step {padNumber(trig.step)} · {LANE_LABEL[trig.lane]}
      </p>
      <h3 className="seq-display seq-beat-h">{trig.title}</h3>
      {isOpen(trig) ? (
        <div className="seq-beat-body">
          <p>{trig.what}</p>
          {trig.why && <p><span className="seq-beat-k">Why</span> {trig.why}</p>}
          {trig.tradeoff && <p><span className="seq-beat-k">Tradeoff</span> {trig.tradeoff}</p>}
          {trig.lock && <p><span className="seq-beat-k">Set by {LANE_LABEL[trig.lock.by]}</span> {trig.lock.note}</p>}
          {trig.evidence && <p className="seq-beat-evidence"><span className="seq-beat-k">Evidence</span> {trig.evidence}</p>}
        </div>
      ) : (
        <p className="seq-beat-gated">Details available on request.</p>
      )}
    </li>
  );
}

function PatternList({ pattern }: { pattern: Pattern }) {
  const beats = inOrder(pattern);
  return (
    <div className="seq-plist">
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
              {inSection.map(t => <Beat key={t.id} trig={t} />)}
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
        <p className="seq-eyebrow">{study.arc ? `${study.arc.name} · ` : ''}{study.timeframe} · {study.status}</p>
        <ul className="seq-tags" aria-label="Tags">
          {study.tags.map(tag => <li key={tag}>{tag}</li>)}
        </ul>
      </header>
      <Monitor study={study} />
      {study.secondaryVideo && <SecondaryVideo {...study.secondaryVideo} />}
      {study.content.map((s, i) => (
        <section key={i} className="seq-case-section" aria-labelledby={`seq-writeup-${i + 1}`}>
          <h3 id={`seq-writeup-${i + 1}`} className="seq-display seq-section-h">{s.title}</h3>
          <div className="seq-prose">{s.body}</div>
        </section>
      ))}
    </section>
  );
}

/** A case study as a pattern: three lanes, sixteen steps, and the whole story underneath */
export function SeqPattern({ study, pattern }: { study: CaseStudy; pattern: Pattern }) {
  const project = projectBySlug(study.slug) as SeqProject;
  return (
    <div className="seq-case seq-pattern">
      <XrayNotes notes={[
        { title: 'Keys Are Links', description: 'Each lit key links to its beat in the story below, and each section label to its part, so the grid works as a table of contents with or without JavaScript.' },
        { title: 'One Order at Every Width', description: 'On a phone the grid turns on its side instead of scrolling or paging. The markup is the same, so reading and tab order stay step by step at every width.' },
        { title: 'The Whole Story, Plainly', description: 'Under the grid, every beat is written out in step order with its lane and step, readable top to bottom without touching the grid.' },
      ]} />

      <header className="seq-panel seq-case-head seq-pattern-head">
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

      <PatternGrid pattern={pattern} />
      <PatternList pattern={pattern} />
      <WriteUp study={study} />
      <MorePatterns slug={study.slug} />
    </div>
  );
}
