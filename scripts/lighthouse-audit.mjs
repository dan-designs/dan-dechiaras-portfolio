// Runs real Lighthouse audits (mobile and desktop, Classic and Lab) against the
// live site and writes the results the footer gauges and A11Y X-Ray tiles read at
// build time. Each view shows its own scores. Performance varies between runs, so
// every score is the median of three; runs go one at a time so they don't compete.
//
// Usage: npm run audit [-- https://some-preview-url.vercel.app] [-- --from=<dir>]
// --from reads saved reports (classic-mobile-1.json, ...) instead of running new ones.
// Then commit src/data/lighthouse.json.

import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const LIGHTHOUSE_CLI = require.resolve('lighthouse/cli/index.js');
const ARGS = process.argv.slice(2);
const FROM = ARGS.find((arg) => arg.startsWith('--from='))?.slice('--from='.length);
const TARGET_URL = ARGS.find((arg) => !arg.startsWith('--')) || 'https://www.dandesigns.io/';
const OUT = new URL('../src/data/lighthouse.json', import.meta.url);
const CATEGORIES = ['performance', 'accessibility', 'best-practices', 'seo'];
const AGENTIC = 'agentic-browsing';
const RUNS = 3;

function viewUrl(view) {
  const url = new URL(TARGET_URL);
  if (view === 'lab') url.searchParams.set('mode', 'lab');
  return url.href;
}

function runLighthouse(view, formFactor, run) {
  if (FROM) return JSON.parse(readFileSync(`${FROM}/${view}-${formFactor}-${run}.json`, 'utf8'));
  const args = [
    LIGHTHOUSE_CLI,
    viewUrl(view),
    '--output=json',
    '--output-path=stdout',
    '--quiet',
    `--only-categories=${[...CATEGORIES, AGENTIC].join(',')}`,
    '--chrome-flags=--headless=new',
  ];
  if (formFactor === 'desktop') args.push('--preset=desktop');
  console.log(`Running Lighthouse (${view}, ${formFactor}, run ${run} of ${RUNS})`);
  const stdout = execFileSync(process.execPath, args, { maxBuffer: 256 * 1024 * 1024 });
  return JSON.parse(stdout.toString());
}

/** Three runs. Scores are medians per category; the detailed checks come from the median performance run */
function audit(view, formFactor) {
  const runs = Array.from({ length: RUNS }, (_, i) => runLighthouse(view, formFactor, i + 1));
  const failed = runs.find((lhr) => lhr.runtimeError?.code);
  if (failed) throw new Error(`${view} ${formFactor}: ${failed.runtimeError.message}`);
  const middle = (id) => [...runs].sort((a, b) => a.categories[id].score - b.categories[id].score)[Math.floor(RUNS / 2)];
  return {
    lhr: middle('performance'),
    scores: Object.fromEntries(CATEGORIES.map((id) => [id, Math.round(middle(id).categories[id].score * 100)])),
  };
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
  const passes = (id) => lhr.audits[id]?.score === 1;
  return {
    passed: scored.filter((a) => a.score === 1).length,
    total: scored.length,
    colorContrast: passes('color-contrast'),
    headingOrder: passes('heading-order'),
  };
}

function report(view) {
  const mobile = audit(view, 'mobile');
  const desktop = audit(view, 'desktop');
  return {
    url: viewUrl(view),
    fetchTime: mobile.lhr.fetchTime,
    lighthouseVersion: mobile.lhr.lighthouseVersion,
    mobile: mobile.scores,
    desktop: desktop.scores,
    accessibilityChecks: accessibilityChecks(mobile.lhr),
    agenticBrowsing: { mobile: agenticBrowsing(mobile.lhr), desktop: agenticBrowsing(desktop.lhr) },
  };
}

const result = { classic: report('classic'), lab: report('lab') };

mkdirSync(new URL('.', OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result, null, 2));
