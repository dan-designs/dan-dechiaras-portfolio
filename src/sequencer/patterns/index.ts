import type { Bank, Lane, OpenTrig, Pattern, Section, Trig } from './types';
import infolines from './infolines';
import aiRevenueManagement from './ai-revenue-management';
import globalScaleEngine from './global-scale-engine';
import expeditionGuideAi from './expedition-guide-ai';
import designSystemAudit from './design-system-audit';
import integrationMarketplace from './integration-marketplace';
import bulkUtilityMetering from './bulk-utility-metering';
import calibratedTrust from './calibrated-trust';
import readingYourOwnNervousSystem from './reading-your-own-nervous-system';
import askAi from './ask-ai';

export type { Bank, Chain, GatedTrig, Lane, OpenTrig, Pattern, Section, Trig } from './types';

export const STEPS = 16;
export const LANE_ORDER: Lane[] = ['product', 'design', 'engineering'];
export const LANE_LABEL: Record<Lane, string> = { product: 'Product', design: 'Design', engineering: 'Engineering' };
export const SECTION_ORDER: Section[] = ['problem', 'bet', 'build', 'result'];
export const SECTION_LABEL: Record<Section, string> = { problem: 'Problem', bet: 'Bet', build: 'Build', result: 'Result' };
export const BANK_LABEL: Record<Bank, string> = { campspot: 'Campspot', infolines: 'Infolines', perceptronics: 'Perceptronics', site: 'This site', lab: 'Lab', 'tight-knit': 'Tight Knit' };

/** Steps 1 to 4 are the Problem, 5 to 8 the Bet, 9 to 12 the Build, 13 to 16 the Result */
export const sectionOf = (step: number): Section => SECTION_ORDER[Math.floor((step - 1) / 4)];
export const stepsOf = (section: Section): number[] => {
  const first = SECTION_ORDER.indexOf(section) * 4 + 1;
  return [first, first + 1, first + 2, first + 3];
};

export const trigAt = (pattern: Pattern, step: number, lane: Lane): Trig | undefined =>
  pattern.trigs.find(t => t.step === step && t.lane === lane);

/** A crossover is any step with beats on two or more lanes. Computed, never stored */
export function crossovers(pattern: Pattern): Map<number, Lane[]> {
  const byStep = new Map<number, Lane[]>();
  for (const t of pattern.trigs) byStep.set(t.step, [...(byStep.get(t.step) ?? []), t.lane]);
  for (const [step, lanes] of byStep) if (lanes.length < 2) byStep.delete(step);
  for (const lanes of byStep.values()) lanes.sort((a, b) => LANE_ORDER.indexOf(a) - LANE_ORDER.indexOf(b));
  return byStep;
}

/** Beats in reading order: by step, then Product, Design, Engineering */
export const inOrder = (pattern: Pattern): Trig[] =>
  [...pattern.trigs].sort((a, b) => a.step - b.step || LANE_ORDER.indexOf(a.lane) - LANE_ORDER.indexOf(b.lane));

/** A beat whose detail is public (not gated) */
export const isOpen = (t: Trig): t is OpenTrig => t.gated !== true;

/** Every user-facing string on a beat, for the checks below and for search */
const textOf = (t: Trig): string[] =>
  isOpen(t) ? [t.title, t.what, t.why, t.tradeoff, t.evidence, t.lock?.note].filter((s): s is string => !!s) : [t.title];

/**
 * Fails the build on a malformed pattern, the way CASE_STUDIES does: steps in
 * range, one beat per lane per step, unique ids, locks set by another lane, and
 * the copy rules (no em dashes, the name spelled right, no placeholder text).
 */
function check(p: Pattern) {
  const fail = (msg: string) => { throw new Error(`Pattern "${p.slug}": ${msg}`); };
  const ids = new Set<string>();
  const cells = new Set<string>();
  for (const t of p.trigs) {
    if (!Number.isInteger(t.step) || t.step < 1 || t.step > STEPS) fail(`beat "${t.id}" has step ${t.step}`);
    if (ids.has(t.id)) fail(`duplicate id "${t.id}"`);
    ids.add(t.id);
    const cell = `${t.step}:${t.lane}`;
    if (cells.has(cell)) fail(`two beats on ${t.lane} at step ${t.step}`);
    cells.add(cell);
    if (isOpen(t) && t.lock && t.lock.by === t.lane) fail(`beat "${t.id}" is locked by its own lane`);
  }
  for (const s of [p.title, p.summary, p.outcome, ...p.trigs.flatMap(textOf)]) {
    if (s.includes('\u2014')) fail(`em dash in "${s.slice(0, 60)}"`);
    if (/DeChiara/.test(s)) fail('name misspelled as DeChiara');
    if (/\bTODO\b/i.test(s)) fail(`placeholder text in "${s.slice(0, 60)}"; gaps belong in TODO(dan) comments`);
  }
}

export const PATTERNS: Pattern[] = [
  infolines, aiRevenueManagement,
  // Drafted from the published case studies; Dan's review is pending
  globalScaleEngine, expeditionGuideAi, designSystemAudit, integrationMarketplace, bulkUtilityMetering,
  calibratedTrust, readingYourOwnNervousSystem, askAi,
];
PATTERNS.forEach(check);

export const patternBySlug = (slug: string): Pattern | undefined => PATTERNS.find(p => p.slug === slug);
