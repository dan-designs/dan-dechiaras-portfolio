// Runs a real Lighthouse audit (mobile and desktop) against the live site and
// writes the results the footer gauges and A11Y X-Ray tiles read at build time.
//
// Usage: npm run audit [-- https://some-preview-url.vercel.app]
// Then commit src/data/lighthouse.json.

import { execFileSync } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const LIGHTHOUSE_CLI = require.resolve('lighthouse/cli/index.js');
const TARGET_URL = process.argv[2] || 'https://www.dandesigns.io/';
const OUT = new URL('../src/data/lighthouse.json', import.meta.url);
const CATEGORIES = ['performance', 'accessibility', 'best-practices', 'seo'];
const AGENTIC = 'agentic-browsing';

function runLighthouse(formFactor) {
  const args = [
    LIGHTHOUSE_CLI,
    TARGET_URL,
    '--output=json',
    '--output-path=stdout',
    '--quiet',
    `--only-categories=${[...CATEGORIES, AGENTIC].join(',')}`,
    '--chrome-flags=--headless=new',
  ];
  if (formFactor === 'desktop') args.push('--preset=desktop');
  console.log(`Running Lighthouse (${formFactor}) on ${TARGET_URL}`);
  const stdout = execFileSync(process.execPath, args, { maxBuffer: 256 * 1024 * 1024 });
  return JSON.parse(stdout.toString());
}

function scores(lhr) {
  return Object.fromEntries(
    CATEGORIES.map((id) => [id, Math.round(lhr.categories[id].score * 100)])
  );
}

// Agentic Browsing is reported as passed/total scored audits (Lighthouse treats >= 0.9 as passing)
function agenticBrowsing(lhr) {
  const scored = lhr.categories[AGENTIC].auditRefs
    .filter((ref) => ref.weight > 0)
    .map((ref) => lhr.audits[ref.id])
    .filter((audit) => audit.score !== null && !['notApplicable', 'manual', 'informative', 'error'].includes(audit.scoreDisplayMode));
  return { passed: scored.filter((audit) => audit.score >= 0.9).length, total: scored.length };
}

function accessibilityChecks(lhr) {
  const refs = lhr.categories.accessibility.auditRefs;
  const scored = refs
    .map((ref) => lhr.audits[ref.id])
    .filter((audit) => audit.scoreDisplayMode === 'binary' || audit.scoreDisplayMode === 'numeric');
  const audit = (id) => lhr.audits[id]?.score === 1;
  return {
    passed: scored.filter((a) => a.score === 1).length,
    total: scored.length,
    colorContrast: audit('color-contrast'),
    headingOrder: audit('heading-order'),
  };
}

const mobile = runLighthouse('mobile');
const desktop = runLighthouse('desktop');

const result = {
  url: TARGET_URL,
  fetchTime: mobile.fetchTime,
  lighthouseVersion: mobile.lighthouseVersion,
  mobile: scores(mobile),
  desktop: scores(desktop),
  accessibilityChecks: accessibilityChecks(mobile),
  agenticBrowsing: { mobile: agenticBrowsing(mobile), desktop: agenticBrowsing(desktop) },
};

mkdirSync(new URL('.', OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result, null, 2));
