---
name: lighthouse
description: Run a Lighthouse audit, update the stored scores, and update the footer report date.
disable-model-invocation: true
---

# Lighthouse audit

Work on a branch, never `main`. Do not modify accessibility code while doing this.

## 1. Note the current scores

Read `src/data/lighthouse.json`. It holds separate scores for Classic and the Lab, each with mobile, desktop, Agentic Browsing (passed / total), and the report date. The footer and the A11Y X-Ray read them from there.

## 2. Run the audit

`npm run audit` tests the live site, so it scores what is published, not this branch. It runs Lighthouse three times for each view and device (12 runs, one at a time), takes the median of each score, and rewrites `src/data/lighthouse.json`, dates included. Never edit that file by hand. Leave the machine idle while it runs, because other work lowers the performance scores.

## 3. Check the result

Run `npm run build`, then confirm the footer shows the new scores and date in both views (`?mode=classic`, `?mode=lab`).

## 4. Report every change

List every score that changed as `view, category (device): old -> new`. List unchanged scores separately, in one line.

## 5. Regressions first

If any category dropped below its previous value, the first line of the output must say so plainly, for example `REGRESSION: mobile performance dropped from 98 to 91`, one line per drop. Do not bury a drop in a summary.
