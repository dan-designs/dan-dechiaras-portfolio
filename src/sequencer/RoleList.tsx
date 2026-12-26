import { Link, caseStudyPath } from '../router';
import { PROJECTS, ROLES, projectBySlug, type SeqProject } from './data';
import { AiMark } from './shared';
import { ROLE_TYPE_LABEL } from '../content/resume';

function ProjectLinks({ projects, label }: { projects: SeqProject[]; label: string }) {
  return (
    <ul className="seq-role-projects" aria-label={label}>
      {projects.map(p => <li key={p.slug}><Link href={caseStudyPath(p.slug)}>{p.study.title}</Link>{p.study.ai && <AiMark />}</li>)}
    </ul>
  );
}

/** The whole career in text, newest first: everything the Roles lane shows, without the grid */
export function RoleList() {
  const placed = new Set(ROLES.flatMap(r => r.projects));
  const loose = PROJECTS.filter(p => !placed.has(p.slug));
  return (
    <ol className="seq-plain">
      {ROLES.map(role => (
        <li key={role.id} className="seq-panel seq-plain-item seq-role-item">
          <p className="seq-eyebrow">{role.period}</p>
          <div className="seq-plain-main">
            <h3 className="seq-display seq-plain-title">{role.role}</h3>
            <p className="seq-role-company">{role.company}{role.ai && <AiMark />}</p>
            {role.type && <span className="seq-status">{ROLE_TYPE_LABEL[role.type]}</span>}
            {role.summary && <p className="seq-plain-text">{role.summary}</p>}
            {role.outcome && <p className="seq-plain-text">{role.outcome}</p>}
            {role.projects.length > 0 && <ProjectLinks projects={role.projects.map(slug => projectBySlug(slug)!)} label={`Projects: ${role.role}, ${role.company}`} />}
          </div>
        </li>
      ))}
      {loose.length > 0 && (
        <li className="seq-panel seq-plain-item seq-role-item">
          <p className="seq-eyebrow">Not tied to a role</p>
          <div className="seq-plain-main"><ProjectLinks projects={loose} label="Projects not tied to a role" /></div>
        </li>
      )}
    </ol>
  );
}
