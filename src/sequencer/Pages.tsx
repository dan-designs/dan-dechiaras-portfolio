import { Download } from 'lucide-react';
import { Link, caseStudyPath, pagePath } from '../router';
import { askAI } from '../ask/askEvents';
import { AIDAN_ENABLED, AIDAN_ENTRY, AIDAN_PATH, AIDAN_TAGLINE } from '../aidan/config';
import { OptimizedImage } from '../App';
import { AskPage } from '../pages/Ask';
import { EntryBody, byMonth, RABBIT_HOLE_INTRO } from '../pages/RabbitHole';
import { SKILLS, TEACHING, RESUME_SUMMARY, groupByCompany } from '../pages/Resume';
import { HIGHLIGHTS, RESUME_PDF } from '../content/resume';
import { RABBIT_HOLE_ENTRIES } from '../content/rabbit-hole';
import { formatPostDate } from '../content/blog';
import { padNumber, YEARS } from './data';
import { Waveform } from './Blog';
import { Wire, XrayNotes } from './shared';
import { jobPlace } from '../places';

const NEW_TAB = <span className="sr-only"> (opens in a new tab)</span>;

const JACKS = [
  { label: 'Email', detail: 'danpdech@gmail.com', href: 'mailto:danpdech@gmail.com' },
  { label: 'Phone', detail: '804.513.1200', href: 'tel:8045131200' },
  { label: 'LinkedIn', detail: 'Professional network', href: 'https://linkedin.com/in/dan-dechiara-b6131566', external: true },
  { label: 'GitHub', detail: 'dan-designs', href: 'https://github.com/dan-designs', external: true },
  { label: 'Resume', detail: 'Download the PDF', href: RESUME_PDF, download: 'Dan-Dechiara-Resume-2026.pdf' },
];

/** Connect: a patch bay. Every jack is a plain link, so any assistive tech or mail app can take it from here */
export function SeqConnect() {
  return (
    <div className="seq-connect">
      <XrayNotes notes={[
        { title: 'Frictionless Access', description: 'Forms can be accessibility barriers. Providing direct links to email and phone ensures users can communicate using their preferred, accessible tools.' },
        { title: 'Interactive Focus & Contrast', description: 'Focus states use a high-contrast 2px outline with an offset, in the same signal color the instrument uses for active and selected.' },
      ]} />
      <header data-place="head" className="seq-panel seq-page-head">
        <div>
          <p className="seq-eyebrow">F4 · Connect</p>
          <h1 className="seq-display seq-h1 seq-h1-sm" tabIndex={-1}>Patch bay</h1>
        </div>
        <div className="seq-connect-id">
          <OptimizedImage src="https://res.cloudinary.com/datad8tms/image/upload/v1773070543/Circle_usgtys.png" alt="" className="seq-connect-avatar" referrerPolicy="no-referrer" width={56} height={56} />
          <p><strong className="seq-display">Dan Dechiara</strong><span>Richmond, VA · plug into any output</span></p>
        </div>
      </header>
      <section data-place="links" aria-label="Outputs" className="seq-panel seq-panel-deep seq-bay">
        <Wire>ul · a[href] · no forms</Wire>
        <ul>
          {JACKS.map((jack, i) => (
            <li key={jack.label}>
              <a
                href={jack.href}
                className="seq-jack"
                {...(jack.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                {...(jack.download ? { download: jack.download } : {})}
              >
                <span className="seq-jack-socket" aria-hidden="true"><span /></span>
                <span className="seq-eyebrow" aria-hidden="true">Out {padNumber(i + 1)}</span>
                <span className="seq-display seq-jack-label">{jack.label}{jack.download && <Download size={16} aria-hidden="true" />}</span>
                <span className="seq-jack-detail">{jack.detail}</span>
                {jack.external && NEW_TAB}
              </a>
            </li>
          ))}
          <li>
            <button type="button" className="seq-jack" onClick={() => askAI({ question: 'Give me a short overview of Dan and the roles he is looking for.', label: 'Give me a short overview of Dan' })}>
              <span className="seq-jack-socket is-signal" aria-hidden="true"><span /></span>
              <span className="seq-eyebrow" aria-hidden="true">Talkback</span>
              <span className="seq-display seq-jack-label">Ask AI</span>
              <span className="seq-jack-detail">Answers from this site, with sources</span>
            </button>
          </li>
          {AIDAN_ENABLED && (
            <li>
              <Link href={AIDAN_PATH} className="seq-jack">
                <span className="seq-jack-socket is-signal" aria-hidden="true"><span /></span>
                <span className="seq-eyebrow" aria-hidden="true">Alpha</span>
                <span className="seq-display seq-jack-label">{AIDAN_ENTRY}</span>
                <span className="seq-jack-detail">{AIDAN_TAGLINE}</span>
              </Link>
            </li>
          )}
        </ul>
      </section>
    </div>
  );
}

/** Resume: the setlist. Same facts as /resume in Classic and the PDF */
export function SeqResume() {
  const groups = groupByCompany();
  return (
    <article className="seq-resume">
      <header data-place="head" className="seq-panel seq-page-head seq-resume-head">
        <div>
          <p className="seq-eyebrow">Pad D · Just the resume</p>
          <h1 className="seq-display seq-h1 seq-h1-sm" tabIndex={-1}>Dan Dechiara</h1>
          <p className="seq-lede">{RESUME_SUMMARY[0]}</p>
          <p>{RESUME_SUMMARY[1]}</p>
        </div>
        <div className="seq-resume-actions">
          <a href={RESUME_PDF} download="Dan-Dechiara-Resume-2026.pdf" className="seq-btn seq-btn-solid"><Download size={14} aria-hidden="true" /> Download the PDF</a>
          <ul className="seq-resume-links">
            <li><a href="mailto:danpdech@gmail.com">danpdech@gmail.com</a></li>
            <li><a href="https://www.linkedin.com/in/dan-dechiara-b6131566/" target="_blank" rel="noopener noreferrer">LinkedIn{NEW_TAB}</a></li>
            <li><a href="https://github.com/dan-designs" target="_blank" rel="noopener noreferrer">GitHub{NEW_TAB}</a></li>
          </ul>
        </div>
      </header>

      <section aria-labelledby="seq-setlist-h" className="seq-panel seq-panel-deep seq-setlist">
        <h2 id="seq-setlist-h" className="seq-eyebrow">Setlist · Experience, newest first</h2>
        <ol>
          {groups.map((group, i) => (
            <li key={group.company} data-place={jobPlace(i)} className="seq-set">
              <span className="seq-set-n" aria-hidden="true">{padNumber(groups.length - i)}</span>
              <div className="seq-set-main">
                <h3 className="seq-display seq-set-co">{group.company}</h3>
                <ul className="seq-set-roles">
                  {group.roles.map(r => (
                    <li key={r.period}><span>{r.role}</span><span className="seq-set-when">{r.period}</span></li>
                  ))}
                </ul>
                {HIGHLIGHTS[group.company] && (
                  <ul className="seq-set-highlights">
                    {HIGHLIGHTS[group.company].map(h => (
                      <li key={h.text}>
                        {h.text}
                        {h.caseStudy && <> <Link href={caseStudyPath(h.caseStudy)}>Case study<span className="sr-only">: {h.text.split(/[.:]/)[0]}</span></Link></>}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <div className="seq-resume-lower">
        <section data-place="teaching" aria-labelledby="seq-teach-h" className="seq-panel">
          <h2 id="seq-teach-h" className="seq-eyebrow">Teaching and mentorship</h2>
          <ul className="seq-bullets">{TEACHING.map(line => <li key={line}>{line}</li>)}</ul>
        </section>
        <section data-place="skills" aria-labelledby="seq-skills-h" className="seq-panel">
          <h2 id="seq-skills-h" className="seq-eyebrow">Skills</h2>
          <div className="seq-skills">
            {SKILLS.map(s => (
              <div key={s.group}>
                <h3 className="seq-display seq-skills-h">{s.group}</h3>
                <ul>{s.items.map(item => <li key={item}>{item}</li>)}</ul>
              </div>
            ))}
          </div>
        </section>
        <section data-place="education" aria-labelledby="seq-edu-h" className="seq-panel">
          <h2 id="seq-edu-h" className="seq-eyebrow">Education</h2>
          <p>James Madison University, graduated May 2013</p>
        </section>
      </div>
    </article>
  );
}

/** The Rabbit Hole: the hidden track at the end of the tape */
export function SeqRabbitHole() {
  const [latest, ...past] = RABBIT_HOLE_ENTRIES;
  const backlog = RABBIT_HOLE_ENTRIES.filter(entry => entry.test && !entry.live).length;
  return (
    <div className="seq-rabbit-page">
      <header data-place="head" className="seq-panel seq-page-head">
        <div>
          <p className="seq-eyebrow seq-signal-2">You followed the white rabbit · Hidden track</p>
          <h1 className="seq-display seq-h1 seq-h1-sm" tabIndex={-1}>The Rabbit Hole</h1>
          <p>{RABBIT_HOLE_INTRO}</p>
        </div>
        <p className="seq-legend">{RABBIT_HOLE_ENTRIES.length} {RABBIT_HOLE_ENTRIES.length === 1 ? 'entry' : 'entries'}, {backlog} in the backlog</p>
      </header>

      {latest && (
        <article id={latest.slug} data-place="latest" aria-labelledby={`seq-rabbit-${latest.slug}`} className="seq-panel seq-rabbit-latest">
          <div className="seq-deck" aria-hidden="true">
            <span className="seq-deck-counter">B-1</span>
            <Waveform seed={latest.slug} bars={64} />
          </div>
          <p className="seq-eyebrow">Now playing · {latest.kind} · <time dateTime={latest.date}>{formatPostDate(latest.date)}</time></p>
          <h2 id={`seq-rabbit-${latest.slug}`} className="seq-display seq-post-h1">{latest.title}</h2>
          <p className="seq-lede">{latest.description}</p>
          <div className="seq-prose"><EntryBody entry={latest} /></div>
        </article>
      )}

      {past.length > 0 && (
        <section data-place="library" aria-labelledby="seq-rabbit-library" className="seq-panel seq-panel-deep seq-rabbit-library">
          <h2 id="seq-rabbit-library" className="seq-eyebrow">The library · everything that came before</h2>
          {byMonth(past).map(([month, entries]) => (
            <div key={month}>
              <h3 className="seq-rabbit-month">{month}</h3>
              <ul>
                {entries.map(entry => (
                  <li key={entry.slug} id={entry.slug}>
                    <details className="seq-details">
                      <summary>
                        <time dateTime={entry.date}>{formatPostDate(entry.date)}</time>
                        <span className="seq-details-title">{entry.title}</span>
                        <span className="seq-eyebrow">{entry.kind}</span>
                        <span className="seq-details-plus" aria-hidden="true">+</span>
                      </summary>
                      <div className="seq-prose">
                        <p className="seq-lede">{entry.description}</p>
                        <EntryBody entry={entry} />
                      </div>
                    </details>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}

/** 404: a dead channel */
export function SeqNotFound() {
  return (
    <div data-place="head" className="seq-panel seq-panel-deep seq-404">
      <div className="seq-404-grid" aria-hidden="true">
        {YEARS.slice(0, 12).map(year => <span key={year} />)}
      </div>
      <p className="seq-eyebrow seq-signal-2">Error 404 · No signal on this channel</p>
      <h1 className="seq-display seq-h1" tabIndex={-1}>Page not found</h1>
      <p>That page doesn't exist or has moved. The rest of the sequence is still playing.</p>
      <div className="seq-404-actions">
        <Link href={pagePath('welcome')} className="seq-btn seq-btn-solid">Back to Home ▸</Link>
        <Link href={pagePath('work')} className="seq-btn seq-btn-outline">Pattern bank ▸</Link>
      </div>
    </div>
  );
}

/** /ask: the assistant on its own page, framed as the talkback channel */
export function SeqAsk() {
  return (
    <div className="seq-panel seq-talkback">
      <p className="seq-eyebrow seq-talkback-k"><span className="seq-led" aria-hidden="true" /> Talkback · open channel</p>
      <AskPage />
    </div>
  );
}
