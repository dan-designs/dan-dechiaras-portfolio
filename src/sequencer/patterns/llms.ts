// The plain-list version of each pattern for /llms.txt: every beat in step
// order with its lane, so an agent reads the same story the list view shows.
// Server-only (imported from entry-server), so pattern data stays out of the
// page-view bundle.

import { caseStudyPath } from '../../router';
import { SITE_URL } from '../../seo';
import { CASE_STUDIES } from '../../content/case-studies';
import { LANE_LABEL, PATTERNS, SECTION_LABEL, SECTION_ORDER, crossovers, inOrder, isOpen, sectionOf } from './index';
import type { Lane, Trig } from './types';

function beatLine(t: Trig, lanes: Lane[] | undefined): string {
  const others = (lanes ?? []).filter(l => l !== t.lane).map(l => LANE_LABEL[l]);
  const head = `  - Step ${t.step}, ${LANE_LABEL[t.lane]}${others.length ? ` (with ${others.join(' and ')})` : ''}: ${t.title}.`;
  if (!isOpen(t)) return `${head} Details available on request.`;
  return [
    head,
    t.what,
    t.why && `Why: ${t.why}`,
    t.tradeoff && `Tradeoff: ${t.tradeoff}`,
    t.lock && `Set by ${LANE_LABEL[t.lock.by]}: ${t.lock.note}`,
    t.evidence && `Evidence: ${t.evidence}`,
  ].filter(Boolean).join(' ');
}

export function renderPatternsLlms(): string {
  const lines = [
    '## Case studies as patterns',
    '',
    'Some case studies are also told as patterns: one story in three lanes (Product, Design, Engineering) across four sections (Problem, Bet, Build, Result). Steps where lanes act together are marked "with".',
    '',
  ];
  for (const pattern of PATTERNS) {
    const study = CASE_STUDIES.find(c => c.slug === pattern.slug);
    if (!study) continue;
    // Every beat traces to a section of the published case study, named in full or by the start of its title
    const stray = pattern.trigs.find(t => !study.content?.some(s => s.title.startsWith(t.source)));
    if (stray) throw new Error(`Pattern "${pattern.slug}": beat "${stray.id}" cites "${stray.source}", which is not a section of the case study`);
    const cross = crossovers(pattern);
    const beats = inOrder(pattern);
    lines.push(`### [${study.title}](${SITE_URL}${caseStudyPath(pattern.slug)})`, '', pattern.summary, `Outcome: ${pattern.outcome}`, '');
    for (const section of SECTION_ORDER) {
      lines.push(`- ${SECTION_LABEL[section]}`);
      for (const t of beats.filter(b => sectionOf(b.step) === section)) lines.push(beatLine(t, cross.get(t.step)));
    }
    lines.push('');
  }
  return lines.join('\n');
}
