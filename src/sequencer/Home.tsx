import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, blogPostPath, caseStudyPath, pagePath } from '../router';
import { askAI } from '../ask/askEvents';
import { FIRST_YEAR, YEARS, TRACKS, PATTERNS, PROJECTS, ROLES, trackLanes, projectBySlug, type Pattern } from './data';
import { AiMark, HeadlineFigure, Wire, XrayNotes } from './shared';
import { ROLE_TYPE_LABEL } from '../content/resume';
import { OptimizedImage } from '../App';
import { HERO_PORTRAIT } from '../images';
import { RoleList } from './RoleList';
import { ProjectList } from './ProjectList';
import { BLOG_POSTS } from '../content/blog';
import { ETHOS, ETHOS_TITLE, HOME_BODY, HOME_CLOSING, HOME_STATEMENT, PRINCIPLES, PROJECTS_INTRO } from '../content/home';

const STEP_MS = 5000;
const AI_PROJECTS = PROJECTS.filter(p => p.study.ai).length;
const AI_ROLES = ROLES.filter(r => r.ai).length;

/** The guide's free-text box: questions go to Ask AI, the site's assistant */
export function AskTheGuide({ id, placeholder }: { id: string; placeholder: string }) {
  const [question, setQuestion] = useState('');
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const q = question.trim();
    if (!q) return;
    askAI({ question: q, label: q });
    setQuestion('');
  };
  return (
    <form className="seq-ask" onSubmit={submit} role="search" aria-label="Ask about the work">
      <label htmlFor={id} className="sr-only">Ask anything about Dan's work. Ask AI answers from this site, with sources.</label>
      <input id={id} type="text" value={question} onChange={e => setQuestion(e.target.value)} placeholder={placeholder} autoComplete="off" />
      <button type="submit" aria-label="Ask">▶</button>
    </form>
  );
}

/** Home: thirteen-plus years as a step grid. Tracks are what the work was about, steps are years, a lit step is a project */
export function SeqHome() {
  const [selected, setSelected] = useState('design-system-audit');
  /** A role clip, when one is selected instead of a project */
  const [roleId, setRoleId] = useState<string | null>(null);
  const [aiOn, setAiOn] = useState(false);
  const [pattern, setPattern] = useState<Pattern | null>(null);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  const project = projectBySlug(selected) ?? PROJECTS[0];
  const role = ROLES.find(r => r.id === roleId) ?? null;
  const span = role ?? project;
  const pathSlugs = pattern?.steps.map(s => s.slug) ?? [];

  const goTo = (p: Pattern, i: number) => {
    setStep(i);
    setRoleId(null);
    setSelected(p.steps[i].slug);
  };
  const load = (p: Pattern) => {
    setPattern(p);
    setAiOn(false);
    setPlaying(false);
    goTo(p, 0);
  };

  // Play steps through the pattern on a slow clock and stops at the last step; pause is always one press away
  useEffect(() => {
    if (!playing || !pattern) return;
    if (step >= pattern.steps.length - 1) { setPlaying(false); return; }
    const timer = setTimeout(() => goTo(pattern, step + 1), STEP_MS);
    return () => clearTimeout(timer);
  }, [playing, pattern, step]);

  const chooseRole = (id: string) => {
    setPlaying(false);
    setRoleId(id);
  };
  // One highlight at a time: a pattern's path and the AI steps would compete for the same lights
  const toggleAi = () => {
    if (!aiOn) { setPlaying(false); setPattern(null); }
    setAiOn(!aiOn);
  };

  const choose = (slug: string) => {
    setRoleId(null);
    setSelected(slug);
    if (pattern) {
      const i = pattern.steps.findIndex(s => s.slug === slug);
      if (i >= 0) setStep(i);
    }
  };

  // Where the grid scrolls sideways, keep the selection in view, starting with the recent years
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = scroller.current;
    const note = box?.querySelector<HTMLElement>('.seq-grid [aria-pressed="true"]');
    if (!box || !note || box.scrollWidth <= box.clientWidth) return;
    const pinned = box.querySelector<HTMLElement>('.seq-track-name')?.offsetWidth ?? 0;
    const at = note.getBoundingClientRect().left - box.getBoundingClientRect().left + box.scrollLeft;
    const left = at - pinned - 12;
    const right = at + note.offsetWidth - box.clientWidth + 12;
    if (box.scrollLeft > left) box.scrollLeft = left;
    else if (box.scrollLeft < right) box.scrollLeft = right;
  }, [selected, roleId]);

  const columnOf = (year: number) => year - FIRST_YEAR + 2;

  return (
    <>
    <div className="seq-home" data-place="hero">
      <XrayNotes notes={[
        { title: 'Step Grid Semantics', description: 'Each role clip and each lit step is one native button named with its title and dates, and it reports aria-pressed when selected. Empty steps are drawn in CSS and hidden from screen readers.' },
        { title: 'Live Readout', description: 'The readout and the guide are polite live regions: choosing a step or a pattern announces the project without moving focus.' },
        { title: 'Pausable Playback', description: 'Play only runs when pressed, stops at the last step, and pauses with one press. The playhead holds still under reduced motion.' },
      ]} />

      <section aria-labelledby="seq-home-h" className="seq-panel seq-panel-deep seq-sequence">
        <Wire>section · aria-labelledby</Wire>
        <div className="seq-sequence-head">
          <h1 id="seq-home-h" className="seq-display seq-h1" tabIndex={-1}>13+ years of work,<br /> as a sequence</h1>
          <p className="seq-legend">
            Clips: roles · Steps: projects<br />
            Tracks: what the work was about<br />
            Press either one to read it
          </p>
        </div>

        <div className="seq-grid-bar">
          <p className="seq-eyebrow">Timeline · {FIRST_YEAR} to now</p>
          <p className="seq-ai-count" role="status">{aiOn ? `${AI_PROJECTS} projects, ${AI_ROLES} roles` : ''}</p>
          <button type="button" className="seq-ai-toggle" aria-pressed={aiOn} onClick={toggleAi}>
            <span className="seq-ai-shape" aria-hidden="true" />AI and trust
          </button>
        </div>

        <div className="seq-grid-scroll" ref={scroller}>
          <div className="seq-grid" role="group" aria-label="Roles and projects by year" data-ai={aiOn || undefined} style={{ ['--years' as string]: YEARS.length }}>
            <div className="seq-roles" role="group" aria-labelledby="seq-roles-h">
              <figure className="seq-operator-cell">
                <OptimizedImage
                  src={HERO_PORTRAIT.src}
                  alt="Dan Dechiara, smiling, outdoors among large grey boulders in a black hoodie and a tan and orange cap."
                  width={150}
                  height={150}
                  sizes="150px"
                  priority
                  referrerPolicy="no-referrer"
                />
                <figcaption id="seq-roles-h">Roles</figcaption>
              </figure>
              <div className="seq-years" aria-hidden="true">
                {YEARS.map(year => (
                  <span key={year} className={year >= span.from && year <= span.to ? 'is-on' : undefined}>
                    &rsquo;{String(year).slice(2)}
                  </span>
                ))}
              </div>
              <div className="seq-clips">
                <div className="seq-clip-cells" aria-hidden="true">{YEARS.map(year => <span key={year} />)}</div>
                {/* Oldest first, so Tab moves left to right with time */}
                {[...ROLES].reverse().map(r => (
                  <button
                    key={r.id}
                    type="button"
                    className={`seq-role-clip${r.ai ? ' is-ai' : ''}${!role && r.projects.includes(selected) ? ' is-context' : ''}`}
                    aria-pressed={r.id === roleId}
                    aria-label={`${r.ai ? 'AI: ' : ''}${r.name}, ${r.role}, ${r.company === r.name ? '' : `${r.company}, `}${r.period.replace(' - ', ' to ')}`}
                    onClick={() => chooseRole(r.id)}
                    style={{ ['--start' as string]: r.start, ['--length' as string]: r.length, ['--lane' as string]: r.lane }}
                  >
                    {/* First, as in the label: narrow clips hide the title, and what shows must still match what is announced */}
                    {r.ai && <AiMark silent />}{' '}
                    <span className="seq-role-name">{r.name}</span>{' '}
                    <span className="seq-role-title">{r.role}</span>
                  </button>
                ))}
              </div>
            </div>

            {TRACKS.map(track => {
              const { notes, lanes } = trackLanes(track.id);
              return (
                <div
                  key={track.id}
                  role="group"
                  aria-labelledby={`seq-track-${track.id}`}
                  className="seq-grid-row seq-track"
                  style={{ gridTemplateRows: `repeat(${lanes}, minmax(0, 1fr))` }}
                >
                  <span id={`seq-track-${track.id}`} className="seq-track-name">{track.name}</span>
                  {YEARS.map(year => <span key={year} className="seq-cell" aria-hidden="true" style={{ gridColumn: columnOf(year) }} />)}
                  {notes.map(({ project: p, lane }) => {
                    const length = p.to - p.from + 1;
                    const isSelected = !role && p.slug === selected;
                    const inRole = !!role?.projects.includes(p.slug);
                    const pathIndex = pathSlugs.indexOf(p.slug);
                    const inPath = pathIndex >= 0;
                    const label = `${p.study.title}, ${p.years}${inPath && pattern ? `, pattern ${pattern.key} step ${pathIndex + 1}` : ''}${p.study.ai ? ', AI work' : ''}`;
                    return (
                      <button
                        key={p.slug}
                        type="button"
                        className={`seq-note${inPath ? ' is-path' : ''}${inRole ? ' is-role' : ''}${p.study.ai ? ' is-ai' : ''}`}
                        aria-pressed={isSelected}
                        aria-label={label}
                        onClick={() => choose(p.slug)}
                        style={{ gridColumn: `${columnOf(p.from)} / span ${length}`, gridRow: lane + 1, gridTemplateColumns: `repeat(${length}, minmax(0, 1fr))` }}
                      >
                        {Array.from({ length }, (_, i) => (
                          <span key={i} className="seq-note-step" aria-hidden="true">
                            {i === 0 && inPath ? <span className="seq-note-num">{pathIndex + 1}</span> : null}
                            {i === length - 1 && p.study.ai ? <AiMark /> : null}
                          </span>
                        ))}
                      </button>
                    );
                  })}
                </div>
              );
            })}

            <div className="seq-grid-row seq-playhead" aria-hidden="true">
              <span />
              <span className="seq-playhead-bar" style={{ gridColumn: `${columnOf(span.from)} / span ${span.to - span.from + 1}` }} />
            </div>
          </div>
        </div>
      </section>

      <aside aria-label="Readout and guide" className="seq-side">
        <div className="seq-readout" aria-live={pattern ? 'off' : 'polite'}>
          <Wire>aria-live · polite</Wire>
          {role ? (
            <>
              <p className="seq-eyebrow">Role · {role.period}</p>
              <h2 className="seq-display seq-readout-title">{role.role}</h2>
              <p className="seq-readout-company">{role.company}{role.ai && <AiMark />}</p>
              {role.type && <p><span className="seq-status">{ROLE_TYPE_LABEL[role.type]}</span></p>}
              {role.summary && <p className="seq-readout-line">{role.summary}</p>}
              {role.outcome && <p className="seq-readout-line">{role.outcome}</p>}
              {role.projects.length > 0 && (
                <ul className="seq-role-projects" aria-label="Projects in this role">
                  {role.projects.map(slug => <li key={slug}><Link href={caseStudyPath(slug)}>{projectBySlug(slug)!.study.title}</Link></li>)}
                </ul>
              )}
            </>
          ) : (
            <>
          <p className="seq-eyebrow">Readout · {project.years}</p>
          <h2 className="seq-display seq-readout-title">{project.study.title}</h2>
          <p className="seq-readout-line">{project.study.summary}</p>
          <HeadlineFigure metric={project.headline} className="seq-readout-metric" />
          <Link href={caseStudyPath(project.slug)} className="seq-btn seq-btn-outline">
            Open case study<span className="sr-only">: {project.study.title}</span> ▸
          </Link>
            </>
          )}
        </div>

        <div className="seq-panel seq-guide">
          <h2 className="seq-eyebrow" id="seq-guide-h">Guide · Load a pattern</h2>
          <div className="seq-pads" role="group" aria-labelledby="seq-guide-h">
            {PATTERNS.map(p => (
              <button key={p.key} type="button" className="seq-pad" aria-pressed={pattern?.key === p.key} onClick={() => load(p)}>
                <span className="seq-pad-k" aria-hidden="true">{p.key}</span>
                <span className="seq-pad-label"><span className="sr-only">Pattern {p.key}: </span>{p.label}</span>
              </button>
            ))}
            <Link href={pagePath('resume')} className="seq-pad">
              <span className="seq-pad-k" aria-hidden="true">D</span>
              <span className="seq-pad-label">Just the resume</span>
            </Link>
          </div>

          {pattern ? (
            <div className="seq-transport-block">
              <div className="seq-stepper">
                <span className="seq-eyebrow">Step {step + 1} of {pattern.steps.length}</span>
                <span className="seq-step-leds" aria-hidden="true">
                  {pattern.steps.map((_, i) => <span key={i} className={i === step ? 'is-on' : i < step ? 'is-done' : undefined} />)}
                </span>
              </div>
              <p className="seq-narration" aria-live="polite">
                <span className="sr-only">{project.study.title}. </span>{pattern.steps[step].say}
              </p>
              <div className="seq-transport">
                <button type="button" onClick={() => goTo(pattern, step - 1)} disabled={step === 0} aria-label="Previous step">◂◂</button>
                <button type="button" className="is-play" onClick={() => setPlaying(!playing)} aria-label={playing ? 'Pause pattern' : 'Play pattern'} disabled={!playing && step === pattern.steps.length - 1}>
                  {playing ? '❚❚' : '▶'}
                </button>
                <button type="button" onClick={() => goTo(pattern, step + 1)} disabled={step === pattern.steps.length - 1} aria-label="Next step">▸▸</button>
              </div>
              <button type="button" className="seq-more" onClick={() => askAI({ question: `What should I know about Dan's ${pattern.topic}?`, label: `Tell me more: ${pattern.label.toLowerCase()}` })}>
                Want more? Ask about {pattern.label.toLowerCase()} ▸
              </button>
            </div>
          ) : (
            <p className="seq-hint">A pattern lights a path across the grid. The guide talks you through it, one step at a time.</p>
          )}

          <AskTheGuide id="seq-home-ask" placeholder="or ask anything about the work" />
        </div>
      </aside>
    </div>

    <div className="seq-home-notes">
      <section aria-labelledby="seq-intro-h" className="seq-panel seq-note-panel">
        <h2 id="seq-intro-h" className="seq-display seq-note-h">Hey, I'm Dan!</h2>
        <div className="seq-prose">{[HOME_STATEMENT, HOME_BODY, HOME_CLOSING].map(line => <p key={line}>{line}</p>)}</div>
        <Link href={blogPostPath(BLOG_POSTS[0].slug)} className="seq-btn seq-btn-outline">Read latest blog post ▸</Link>
      </section>

      <section aria-labelledby="seq-ethos-h" data-place="ethos" className="seq-panel seq-note-panel">
        <h2 id="seq-ethos-h" className="seq-display seq-note-h">{ETHOS_TITLE}</h2>
        <div className="seq-prose">{ETHOS.map(line => <p key={line}>{line}</p>)}</div>
        <ul className="seq-principles">
          {PRINCIPLES.map(p => (
            <li key={p.title}>
              <h3 className="seq-display seq-principle-h">{p.title}</h3>
              <p>{p.description}</p>
            </li>
          ))}
        </ul>
        <p className="seq-note-links">
          <a href="https://www.deque.com/en-301-549-compliance/" target="_blank" rel="noopener noreferrer">EN 301 549 guide<span className="sr-only"> (opens in a new tab)</span> ↗</a>
          <a href="https://www.w3.org/WAI/WCAG22/quickref/" target="_blank" rel="noopener noreferrer">WCAG 2.2 reference<span className="sr-only"> (opens in a new tab)</span> ↗</a>
        </p>
      </section>
    </div>

    <section aria-labelledby="seq-roles-list-h" className="seq-plain-section">
      <div className="seq-pin"><h2 id="seq-roles-list-h" className="seq-display seq-note-h">Every role, written out</h2></div>
      <RoleList />
    </section>

    <section aria-labelledby="seq-plain-h" className="seq-plain-section">
      <div className="seq-pin"><h2 id="seq-plain-h" className="seq-display seq-note-h">Every step, written out</h2></div>
      <p className="seq-legend seq-plain-intro">{PROJECTS_INTRO}</p>
      <ProjectList />
    </section>
    </>
  );
}
