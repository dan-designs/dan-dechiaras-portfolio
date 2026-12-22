import { Download } from 'lucide-react';
import { Link, caseStudyPath } from '../router';
import { jobPlace } from '../places';
import { EXPERIENCE, HIGHLIGHTS, RESUME_PDF, ROLE_TYPE_LABEL, type ExperienceEntry } from '../content/resume';

const COLUMN = 'max-w-3xl mx-auto w-full';
const LINK = 'text-accent underline underline-offset-2 hover:text-accent-dark rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';

export const SKILLS: { group: string; items: string[] }[] = [
  { group: 'Design', items: ['0-to-1 product design', 'Design systems (tokens and governance)', 'Decision support and trust in automation', 'Accessibility (WCAG 2.1 AA, Section 508)', 'User research and testing', 'UX architecture and flows'] },
  { group: 'AI and engineering', items: ['Claude, Claude Code, MCP', 'Multi-agent workflows and evals', 'React, TypeScript, Vite', 'Tailwind CSS, Sass', 'Storybook, GitHub, Vercel, CodeRabbit'] },
  { group: 'Product', items: ['Figma, FigJam, Miro', 'Jira, Confluence, Dovetail, Maze', 'Pendo, Mixpanel, Amplitude, Looker', 'Cross-functional leadership'] },
];

/** The resume's opening lines, shared with the Lab's resume */
export const RESUME_SUMMARY = [
  'Staff Product Designer focused on B2B SaaS, design systems, and agentic AI infrastructure. Currently at Campspot.',
  '13+ years across B2B SaaS platforms, consumer marketplaces, and defense research. I make complicated systems legible enough to act on, and I write production React and TypeScript.',
];

export const TEACHING = [
  'Co-founded DAAS, a structured cross-functional mentorship program for designers coming out of bootcamps: twelve cohorts of three, thirty-six people, twelve shipped projects. Every participant landed their first job in the field.',
  'Mentored thirty to forty designers over the years and hired two juniors who outgrew the role they were hired into.',
];

/** Roles grouped under their company, in order of each company's most recent role */
export function groupByCompany() {
  const groups: { company: string; roles: ExperienceEntry[] }[] = [];
  for (const job of EXPERIENCE) {
    const group = groups.find(g => g.company === job.company);
    if (group) group.roles.push(job);
    else groups.push({ company: job.company, roles: [job] });
  }
  return groups;
}

/** The resume as real, indexable HTML: the same facts as the PDF and the About page */
export function ResumePage() {
  const groups = groupByCompany();
  return (
    <article className={`${COLUMN} py-8 md:py-12 space-y-12`}>
      <header data-place="head" className="space-y-4 border-b border-line pb-8">
        <h1 className="heading-2 text-ink" tabIndex={-1}>Dan Dechiara</h1>
        <p className="body-lg text-body">
          {RESUME_SUMMARY[0]}
        </p>
        <p className="text-body">
          {RESUME_SUMMARY[1]}
        </p>
        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-mono text-muted">
          <li><a href="mailto:danpdech@gmail.com" className={LINK}>danpdech@gmail.com</a></li>
          <li><a href="https://www.linkedin.com/in/dan-dechiara-b6131566/" target="_blank" rel="noopener noreferrer" className={LINK}>LinkedIn<span className="sr-only"> (opens in a new tab)</span></a></li>
          <li><a href="https://github.com/dan-designs" target="_blank" rel="noopener noreferrer" className={LINK}>GitHub<span className="sr-only"> (opens in a new tab)</span></a></li>
        </ul>
        <a href={RESUME_PDF} download="Dan-Dechiara-Resume-2026.pdf" className="inline-flex items-center gap-2 border-2 border-accent px-4 py-2 text-sm font-semibold text-ink hover:bg-accent/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
          <Download size={16} aria-hidden="true" />
          Download the PDF
        </a>
      </header>

      <section aria-labelledby="resume-experience" className="space-y-10">
        <h2 id="resume-experience" className="heading-4 text-ink">Experience</h2>
        {groups.map((group, i) => (
          <div key={group.company} data-place={jobPlace(i)} className="space-y-3">
            <h3 className="heading-5 text-ink">{group.company}</h3>
            <ul className="space-y-1">
              {group.roles.map(r => (
                <li key={r.period} className="flex flex-wrap justify-between gap-x-4 text-body">
                  <span>{r.role}</span>{' '}
                  <span className="label-base text-muted">{r.period}{r.type && ` · ${ROLE_TYPE_LABEL[r.type]}`}</span>
                  {r.outcome && <p className="w-full body-sm">{r.outcome}</p>}
                </li>
              ))}
            </ul>
            {HIGHLIGHTS[group.company] && (
              <ul className="list-disc pl-5 space-y-2 text-body body-sm">
                {HIGHLIGHTS[group.company].map(h => (
                  <li key={h.text}>
                    {h.text}
                    {h.caseStudy && <> <Link href={caseStudyPath(h.caseStudy)} className={LINK}>Case study<span className="sr-only">: {h.text.split(/[.:]/)[0]}</span></Link></>}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </section>

      <section data-place="teaching" aria-labelledby="resume-teaching" className="space-y-3">
        <h2 id="resume-teaching" className="heading-4 text-ink">Teaching and mentorship</h2>
        <ul className="list-disc pl-5 space-y-2 text-body body-sm">
          {TEACHING.map(line => <li key={line}>{line}</li>)}
        </ul>
      </section>

      <section data-place="skills" aria-labelledby="resume-skills" className="space-y-6">
        <h2 id="resume-skills" className="heading-4 text-ink">Skills</h2>
        <div className="grid gap-6 sm:grid-cols-3">
          {SKILLS.map(s => (
            <div key={s.group}>
              <h3 className="label-base text-muted mb-2">{s.group}</h3>
              <ul className="space-y-1 text-body body-sm">
                {s.items.flatMap(item => [<li key={item}>{item}</li>, ' '])}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section data-place="education" aria-labelledby="resume-education" className="space-y-2">
        <h2 id="resume-education" className="heading-4 text-ink">Education</h2>
        <p className="text-body">James Madison University, graduated May 2013</p>
      </section>
    </article>
  );
}
