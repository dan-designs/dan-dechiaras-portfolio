import { Link, caseStudyPath } from '../router';
import { projectPlace } from '../places';
import { CategoryMark } from '../components/CategoryMark';
import { CATEGORIES } from '../content/categories';
import { inFilter, type WorkFilter } from '../workFilter';
import { PROJECTS, padNumber } from './data';
import { AiMark } from './shared';

/** Every project written out in full: the same facts as Classic's cards, readable without touching the grid */
export function ProjectList({ filter = 'all' }: { filter?: WorkFilter }) {
  return (
    <ol className="seq-plain">
      {PROJECTS.filter(p => inFilter(p.study, filter)).map(({ study, slug, number, metric, metricLabel }) => (
        <li key={slug} data-place={projectPlace(slug)} className="seq-panel seq-plain-item">
          <span className="seq-plain-n" aria-hidden="true">{padNumber(number)}</span>
          <div className="seq-plain-main">
            {study.arc && <p className="seq-eyebrow">{study.arc.name}</p>}
            <h3 className="seq-display seq-plain-title"><Link href={caseStudyPath(slug)}>{study.title}</Link></h3>
            <p className="seq-eyebrow">{study.metric} · {study.timeframe} · {study.status}{study.ai && <AiMark />}</p>
            <p className="seq-plain-text">{study.summary}</p>
            <ul className="seq-cats" aria-label={`Categories: ${study.title}`}>
              {CATEGORIES.filter(c => study.categories.includes(c.id)).map(c => <li key={c.id}><CategoryMark id={c.id} />{c.name}</li>)}
            </ul>
            <ul className="seq-tags" aria-label={`Tags: ${study.title}`}>
              {study.tags.map(tag => <li key={tag}>{tag}</li>)}
            </ul>
          </div>
          <p className="seq-plain-metric"><strong className="seq-display">{metric}</strong><span>{metricLabel}</span></p>
        </li>
      ))}
    </ol>
  );
}
