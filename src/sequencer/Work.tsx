import { useEffect, useRef, useState } from 'react';
import { Link, caseStudyPath, pagePath } from '../router';
import { askAI } from '../ask/askEvents';
import { OptimizedImage, SecondaryVideo, VideoToggle, useProjectVideo } from '../App';
import { FULL_WIDTH_IMAGE_SIZES } from '../images';
import type { CaseStudy } from '../content/types';
import { PROJECTS, LANES, laneFor, meterLevel, padNumber, projectBySlug, sectionName, type SeqProject } from './data';
import { HeadlineFigure, Wire, XrayNotes } from './shared';
import { MetricStatusTag } from '../components/Metric';
import { metricNote } from '../content/metrics';
import { ProjectList } from './ProjectList';
import { PatternPreview } from './PatternPreview';
import { CategoryMark } from '../components/CategoryMark';
import { CATEGORIES } from '../content/categories';
import { filterCount, filterStatus, inFilter, setWorkFilter, useWorkFilter, type WorkFilter } from '../workFilter';
import { sectionPlace } from '../places';

const SLOTS = 12;

const FILTERS: { id: WorkFilter; name: string }[] = [{ id: 'all', name: 'All' }, ...CATEGORIES];

/** A vertical LED meter, purely visual: the value and its label are always written out beside it */
export function Meter({ level, leds = 16, dim = false }: { level: number; leds?: number; dim?: boolean }) {
  const lit = Math.round(level * leds);
  return (
    <span className="seq-meter" aria-hidden="true">
      {Array.from({ length: leds }, (_, i) => {
        const n = leds - i; // top LED first
        const on = n <= lit;
        const hot = on && !dim && n > leds - 2;
        return <span key={i} className={hot ? 'is-hot' : on ? (dim ? 'is-dim' : 'is-on') : undefined} />;
      })}
    </span>
  );
}

/** Work: every case study as a pad in a bank; the channel strip reads out the selected one */
export function SeqWork() {
  const [selected, setSelected] = useState(PROJECTS[2]?.slug ?? PROJECTS[0].slug);
  const filter = useWorkFilter();
  const strip = useRef<HTMLElement>(null);
  const project = projectBySlug(selected) ?? PROJECTS[0];
  const filterName = CATEGORIES.find(c => c.id === filter)?.name;

  const choose = (slug: string) => {
    setSelected(slug);
    // On a phone the strip sits below the bank, so bring it into view
    if (window.matchMedia('(max-width: 1023px)').matches) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      strip.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }
  };

  return (
    <>
    <div className="seq-work" data-place="head">
      <XrayNotes notes={[
        { title: 'Pads Report State', description: 'Pads and filters are buttons with aria-pressed, so screen readers hear which pattern is loaded and which filter is on.' },
        { title: 'EN 301 549 Contrast', description: 'Pads outside the filter go dark but keep their place, and their text keeps at least 4.5:1 contrast. Every category has a shape as well as a color.' },
      ]} />

      <section aria-labelledby="seq-bank-h" className="seq-panel seq-panel-deep seq-bank">
        <Wire>section · ol · aria-pressed</Wire>
        <div className="seq-bank-head">
          <h1 id="seq-bank-h" className="seq-display seq-h1 seq-h1-sm" tabIndex={-1}>Pattern bank</h1>
          <p className="seq-legend">{PROJECTS.length} patterns · in the order they built on each other</p>
        </div>
        <div className="seq-filter-bar">
          <p id="seq-filter-h" className="seq-eyebrow">Filter by</p>
          <div className="seq-filters" role="group" aria-labelledby="seq-filter-h">
            {FILTERS.map(f => (
              <button key={f.id} type="button" data-cat={f.id === 'all' ? undefined : f.id} aria-pressed={filter === f.id} onClick={() => setWorkFilter(f.id)}>
                {f.id !== 'all' && <CategoryMark id={f.id} />}{f.name} <span className="seq-filter-n">{filterCount(f.id)}<span className="sr-only"> projects</span></span>
              </button>
            ))}
          </div>
          <p role="status" className="seq-eyebrow seq-filter-count">{filterStatus(filter)}</p>
        </div>
        <ol className="seq-bank-pads" data-cat={filter === 'all' ? undefined : filter}>
          {Array.from({ length: SLOTS }, (_, i) => {
            const p = PROJECTS[i];
            if (!p) {
              return (
                <li key={`empty-${i}`} aria-hidden="true" className="seq-bank-empty">
                  <span>{padNumber(i + 1)}</span>
                  <span>Empty slot</span>
                </li>
              );
            }
            const match = inFilter(p.study, filter);
            const isSelected = p.slug === selected;
            return (
              <li key={p.slug}>
                <button type="button" className={`seq-bank-pad${match ? '' : ' is-out'}`} aria-pressed={isSelected} aria-describedby={`pad-${p.slug}-d`} onClick={() => choose(p.slug)}>
                  <span className="seq-bank-pad-top">
                    <span aria-hidden="true">{padNumber(p.number)}</span>
                    <span className="seq-led-sq" aria-hidden="true" />
                  </span>
                  <span className="seq-bank-pad-title">{p.study.title}<span className="sr-only">, </span></span>
                  <PatternPreview study={p.study} />
                  <span id={`pad-${p.slug}-d`} aria-hidden="true" className="seq-bank-pad-sum">{p.study.summary}</span>
                  <span className="seq-bank-pad-cats" aria-hidden="true">
                    {CATEGORIES.filter(c => p.study.categories.includes(c.id)).map(c => <span key={c.id} className={c.id === filter ? 'is-on' : undefined}><CategoryMark id={c.id} />{c.short}</span>)}
                  </span>
                  <span className="seq-bank-pad-status">{p.status}{!match && <span className="sr-only">, not in {filterName}</span>}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </section>

      <aside ref={strip} aria-label="Channel strip" className="seq-panel seq-strip">
        <Wire>aside · aria-live</Wire>
        <div aria-live="polite" className="seq-strip-live">
          <p className="seq-eyebrow">Channel {padNumber(project.number)} · {project.status}</p>
          <h2 className="seq-display seq-strip-title">{project.study.title}</h2>
          <p className="seq-strip-line">{project.study.summary}</p>
          <div className="seq-strip-meter">
            <Meter level={meterLevel(project.headline.value).level || 0.8} dim={!meterLevel(project.headline.value).percent} />
            <HeadlineFigure metric={project.headline} />
          </div>
          <ul className="seq-tags" aria-label="Tags">
            {project.study.tags.map(tag => <li key={tag}>{tag}</li>)}
          </ul>
        </div>
        <Link href={caseStudyPath(project.slug)} className="seq-btn seq-btn-solid seq-strip-cta">
          Play this pattern<span className="sr-only">: open the {project.study.title} case study</span> ▸
        </Link>
      </aside>
    </div>

    <section aria-labelledby="seq-plain-h" className="seq-plain-section">
      <h2 id="seq-plain-h" className="seq-display seq-note-h">{filter === 'all' ? 'Every pattern' : `${filterCount(filter)} of ${PROJECTS.length} patterns`}, written out</h2>
      <ProjectList filter={filter} />
    </section>
    </>
  );
}

/** The case study's picture: a chart, a video, or an image, exactly as Classic shows it */
export function Monitor({ study }: { study: CaseStudy }) {
  const video = useProjectVideo(study.videoUrl);
  if (study.heroVisual) return <div className="seq-monitor seq-monitor-chart">{study.heroVisual}</div>;
  if (study.videoUrl) {
    return (
      <div className="seq-monitor">
        <video
          ref={video.ref}
          poster={video.poster}
          preload="none"
          loop
          muted
          playsInline
          aria-label={study.ariaLabel}
          aria-describedby={study.ariaDescribedBy ? `${study.ariaDescribedBy}-hero` : undefined}
          onPlay={video.onPlay}
          onPause={video.onPause}
        >
          <source src={video.sourceUrl('webm')} type="video/webm" />
          <source src={video.sourceUrl('mp4')} type="video/mp4" />
        </video>
        <VideoToggle isPlaying={video.isPlaying} onToggle={video.toggle} className="bottom-3 right-3" />
        {study.ariaDescription && <p id={`${study.ariaDescribedBy}-hero`} className="sr-only">{study.ariaDescription}</p>}
      </div>
    );
  }
  if (study.imageUrl) {
    return (
      <div className="seq-monitor">
        <OptimizedImage
          src={study.imageUrl}
          alt={study.altText || `${study.title} hero`}
          referrerPolicy="no-referrer"
          aria-label={study.ariaLabel}
          aria-describedby={study.ariaDescribedBy ? `${study.ariaDescribedBy}-hero` : undefined}
          priority={true}
          width={1200}
          height={514}
          sizes={FULL_WIDTH_IMAGE_SIZES}
        />
        {study.ariaDescription && <p id={`${study.ariaDescribedBy}-hero`} className="sr-only">{study.ariaDescription}</p>}
      </div>
    );
  }
  return null;
}

/** Reads the current section aloud with the browser's own speech, only when asked */
function useNarration() {
  const [supported, setSupported] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  useEffect(() => {
    setSupported('speechSynthesis' in window);
    return () => { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); };
  }, []);
  const stop = () => { window.speechSynthesis?.cancel(); setSpeaking(false); };
  const speak = (text: string) => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };
  return { supported, speaking, speak, stop };
}

/** A case study as an arrangement: sections are clips on four lanes, and the playhead follows your reading */
export function SeqCase({ study }: { study: CaseStudy }) {
  const project = projectBySlug(study.slug) as SeqProject;
  const sections = study.content ?? [
    { title: 'The problem', body: <p>{study.problem}</p> },
    ...(study.process ? [{ title: 'The process', body: <p>{study.process}</p> }] : []),
    ...(study.solution ? [{ title: 'The solution', body: <p>{study.solution}</p> }] : []),
  ];
  const total = sections.length;
  const [current, setCurrent] = useState(0);
  const [progress, setProgress] = useState(0);
  const narration = useNarration();

  // The playhead follows the reader: the section crossing the upper third of the screen is the one now playing
  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const line = window.innerHeight * 0.35;
      let index = 0;
      let within = 0;
      for (let i = 0; i < total; i++) {
        const el = document.getElementById(`section-${i + 1}`);
        if (!el) continue;
        const box = el.getBoundingClientRect();
        if (box.top <= line) {
          index = i;
          within = Math.max(0, Math.min(1, (line - box.top) / Math.max(1, box.height)));
        }
      }
      setCurrent(index);
      setProgress(within);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(measure); };
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [total, study.slug]);

  // A new case study starts from the top, silent
  useEffect(() => { narration.stop(); setCurrent(0); setProgress(0); }, [study.slug]);

  const jump = (i: number) => {
    const target = Math.max(0, Math.min(total - 1, i));
    narration.stop();
    const el = document.getElementById(`section-${target + 1}`);
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    el.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
  };

  const toggleNarration = () => {
    if (narration.speaking) return narration.stop();
    const el = document.getElementById(`section-${current + 1}`);
    if (el) narration.speak(el.innerText);
  };

  const bars = total * 2;
  const playhead = ((current + progress) / total) * 100;
  const section = sections[current];

  return (
    <div className="seq-case">
      <XrayNotes notes={[
        { title: 'Clips Are Links', description: 'Each clip in the arrangement is a link to its section, so the arrangement works as a table of contents with or without JavaScript.' },
        { title: 'Narration on Request', description: 'The play button reads the current section aloud with the browser\u2019s own speech. Nothing plays until pressed, and the same button stops it.' },
        { title: 'Data Visualization', description: 'Mixer meters are hidden from screen readers; each value is written out with its label and qualifier right beside it.' },
      ]} />

      <header data-place="head" className="seq-panel seq-case-head">
        <div className="seq-case-title">
          <Link href={pagePath('work')} className="seq-back">◂ Pattern bank</Link>
          <p className="seq-eyebrow">Pattern {padNumber(project.number)} · {project.status}</p>
          <h1 className="seq-display seq-case-h1" tabIndex={-1}>{study.title}</h1>
        </div>
        <div className="seq-transport seq-case-transport" role="group" aria-label="Section transport">
          <button type="button" onClick={() => jump(current - 1)} disabled={current === 0} aria-label="Previous section">◂◂</button>
          <button
            type="button"
            className="is-play"
            onClick={toggleNarration}
            disabled={!narration.supported}
            aria-label={narration.speaking ? 'Stop reading aloud' : 'Read this section aloud'}
            title={narration.supported ? undefined : 'Reading aloud is not available in this browser'}
          >
            {narration.speaking ? '■' : '▶'}
          </button>
          <button type="button" onClick={() => jump(current + 1)} disabled={current === total - 1} aria-label="Next section">▸▸</button>
          <span className="seq-eyebrow seq-case-count">Section {current + 1} / {total}</span>
        </div>
      </header>

      <nav aria-label="Arrangement: jump to a section" className="seq-panel seq-panel-deep seq-arrangement">
        <Wire>nav · a[href="#section"]</Wire>
        <div className="seq-arr-scroll">
          <div className="seq-arr" style={{ ['--bars' as string]: bars }}>
            <div className="seq-arr-row seq-arr-bars" aria-hidden="true">
              <span />
              {Array.from({ length: bars }, (_, i) => <span key={i}>{padNumber(i + 1)}</span>)}
            </div>
            {LANES.map(lane => {
              const clips = sections.map((s, i) => ({ s, i })).filter(({ s, i }) => laneFor(s.title, i, total) === lane);
              return (
                <div className="seq-arr-row seq-arr-lane" key={lane}>
                  <span className="seq-arr-name" aria-hidden="true">{lane}</span>
                  {clips.map(({ s, i }) => (
                    <a
                      key={i}
                      href={`#section-${i + 1}`}
                      className={`seq-clip${i === current ? ' is-now' : i < current ? ' is-done' : ''}`}
                      aria-current={i === current ? 'step' : undefined}
                      onClick={e => { e.preventDefault(); jump(i); }}
                      style={{ gridColumn: `${i * 2 + 2} / span 2` }}
                    >
                      <span className="sr-only">{lane}: </span>{i + 1}. {sectionName(s.title)}
                    </a>
                  ))}
                </div>
              );
            })}
            <span className="seq-arr-playhead" aria-hidden="true" style={{ ['--playhead' as string]: `${playhead}%` }} />
          </div>
        </div>
      </nav>

      <div className="seq-case-body">
        <article className="seq-panel seq-case-article" aria-labelledby="seq-case-intro">
          <div className="seq-case-intro">
            <p className="seq-eyebrow">{study.arc ? `${study.arc.name} · ` : ''}{study.metric} · {study.timeframe} · {study.status}</p>
            <p id="seq-case-intro" className="seq-lede">{study.problem}</p>
            <ul className="seq-tags" aria-label="Tags">
              {study.tags.map(tag => <li key={tag}>{tag}</li>)}
            </ul>
          </div>
          <Monitor study={study} />
          {study.secondaryVideo && <SecondaryVideo {...study.secondaryVideo} />}
          {sections.map((s, i) => (
            <section key={i} id={`section-${i + 1}`} data-place={sectionPlace(i)} className={`seq-case-section${i === current ? ' is-now' : ''}`} aria-labelledby={`section-${i + 1}-h`}>
              <p className="seq-eyebrow seq-lane-tag" aria-hidden="true">
                {laneFor(s.title, i, total)}{i === current ? ' · Now playing' : ''}
              </p>
              <h2 id={`section-${i + 1}-h`} className="seq-display seq-section-h" tabIndex={-1}>
                <span className="seq-section-n">{padNumber(i + 1)}.</span> {sectionName(s.title)}
              </h2>
              <div data-place-flow className="seq-prose">{s.body}</div>
            </section>
          ))}
        </article>

        <div className="seq-case-rail">
          <KeyMetrics study={study} />

          <aside aria-label="Guide cue notes" className="seq-panel seq-cues">
            <p className="seq-eyebrow" aria-hidden="true">Guide · Cue notes</p>
            <ol>
              {project.cues.filter(c => c.section < total).map((cue, n) => {
                const active = cue.section === current;
                return (
                  <li key={n} className={active ? 'is-active' : undefined}>
                    <a href={`#section-${cue.section + 1}`} onClick={e => { e.preventDefault(); jump(cue.section); }} className="seq-cue-k">
                      <span aria-hidden="true">{active ? '◆' : '◇'}</span> Cue {n + 1} · Bar {cue.section * 2 + 1}<span className="sr-only">, section {cue.section + 1}</span>
                    </a>
                    <p>{cue.text}</p>
                  </li>
                );
              })}
            </ol>
            <button
              type="button"
              className="seq-more"
              onClick={() => askAI({
                question: `In the ${study.title} case study, tell me more about "${sectionName(section.title)}".`,
                label: `Tell me more about "${sectionName(section.title)}"`,
              })}
            >
              Ask about this bar ▸
            </button>
            <OutLink study={study} />
          </aside>
        </div>
      </div>

      <ArcLinks study={study} />
      <MorePatterns slug={study.slug} />
    </div>
  );
}

/** The case study's key metrics as mixer channels: every value is written out with its label and qualifier */
export function KeyMetrics({ study }: { study: CaseStudy }) {
  const metrics = study.metrics ?? (study.cardMetric ? [study.cardMetric] : []);
  if (!metrics.length) return null;
  return (
    <section aria-labelledby="seq-mixer-h" className="seq-panel seq-panel-deep seq-mixer">
      <h2 id="seq-mixer-h" className="seq-eyebrow">Mixer · Key metrics</h2>
      <ul className="seq-mixer-channels">
        {metrics.map(m => {
          const { level, percent } = meterLevel(m.value);
          return (
            <li key={m.label}>
              <Meter level={level} leds={20} dim={!percent} />
              <span className="seq-display seq-mixer-value" data-status={m.status}>{m.value}</span>{' '}
              <MetricStatusTag status={m.status} className="seq-status" />{' '}
              <span className="seq-mixer-label">{m.label}</span>{' '}
              {m.detail && <span className="seq-mixer-desc">{m.detail}</span>}{' '}
              {metricNote(m) && <span className="seq-mixer-desc">{metricNote(m)}</span>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Where the case study leads outside the site */
export function OutLink({ study }: { study: CaseStudy }) {
  if (!study.figmaLink) return null;
  return (
    <a href={study.figmaLink} target="_blank" rel="noopener noreferrer" className="seq-btn seq-btn-outline">
      {study.figmaLink.includes('figma.com') ? 'Request case study' : 'Visit website'} ↗<span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

/** Every case study in the same story arc, in site order, with this one marked */
export function ArcLinks({ study }: { study: CaseStudy }) {
  if (!study.arc) return null;
  const parts = PROJECTS.filter(p => p.study.arc?.name === study.arc?.name);
  return (
    <nav data-place="arc" aria-labelledby="seq-arc-h" className="seq-panel seq-arc">
      <p className="seq-eyebrow">Story arc · {parts.length} case studies</p>
      <h2 id="seq-arc-h" className="seq-display seq-note-h">{study.arc.name}</h2>
      <ol>
        {parts.map(p => (
          <li key={p.slug}>
            {p.slug === study.slug
              ? <span aria-current="page" className="is-here"><span className="seq-eyebrow">You are here</span>{p.study.title}</span>
              : <Link href={caseStudyPath(p.slug)}><span className="seq-eyebrow">Case study</span>{p.study.title}</Link>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Previous and next case studies, in bank order */
export function MorePatterns({ slug }: { slug: string }) {
  const index = PROJECTS.findIndex(p => p.slug === slug);
  const prev = PROJECTS[index - 1];
  const next = PROJECTS[index + 1];
  return (
    <nav aria-label="More patterns" className="seq-case-next">
      {prev ? (
        <Link href={caseStudyPath(prev.slug)} className="seq-panel seq-next-link">
          <span className="seq-eyebrow">◂ Pattern {padNumber(prev.number)}</span>
          <span className="seq-display">{prev.study.title}</span>
        </Link>
      ) : <span />}
      {next ? (
        <Link href={caseStudyPath(next.slug)} className="seq-panel seq-next-link is-next">
          <span className="seq-eyebrow">Pattern {padNumber(next.number)} ▸</span>
          <span className="seq-display">{next.study.title}</span>
        </Link>
      ) : <span />}
    </nav>
  );
}
