import type { CaseStudy } from '../types';
import askAi from './ask-ai';
import infolines from './infolines';
import globalScaleEngine from './global-scale-engine';
import expeditionGuideAi from './expedition-guide-ai';
import designSystemAudit from './design-system-audit';
import aiRevenueManagement from './ai-revenue-management';
import integrationMarketplace from './integration-marketplace';
import bulkUtilityMetering from './bulk-utility-metering';
import calibratedTrust from './calibrated-trust';
import readingYourOwnNervousSystem from './reading-your-own-nervous-system';

/**
 * Case studies in display order. Every list on the site (home previews, Work
 * grid, nav dropdowns, footer site map) renders from this array, so adding a
 * case study means adding one file here and one entry below.
 *
 * The site is sized for up to MAX_CASE_STUDIES. Only published case studies
 * belong in this list; there are no placeholder entries.
 */
export const MAX_CASE_STUDIES = 10;

export const CASE_STUDIES: CaseStudy[] = [
  globalScaleEngine,
  expeditionGuideAi,
  designSystemAudit,
  aiRevenueManagement,
  calibratedTrust,
  readingYourOwnNervousSystem,
  infolines,
  askAi,
  bulkUtilityMetering,
  integrationMarketplace,
];

if (CASE_STUDIES.length > MAX_CASE_STUDIES) {
  throw new Error(`CASE_STUDIES has ${CASE_STUDIES.length} entries; the site is sized for ${MAX_CASE_STUDIES}.`);
}

/** Cards are laid out for a summary this long */
const MAX_SUMMARY = 110;
for (const { slug, summary } of CASE_STUDIES) {
  if (summary.length > MAX_SUMMARY) throw new Error(`The summary of "${slug}" is ${summary.length} characters; the limit is ${MAX_SUMMARY}.`);
}
