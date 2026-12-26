---
name: lighthouse
description: Run a Lighthouse audit, update the stored scores, and update the footer report date.
disable-model-invocation: true
---

# Lighthouse audit

Work on a branch, never `main`. Do not modify accessibility code while doing this.

## 1. Find where the scores live

Locate the file that stores the Lighthouse scores and the footer component that renders them (and the report date). Do not assume paths; search the code (for example for "Lighthouse", "LighthouseFooter", "LighthouseGauge", "performance", "bestPractices"). Note the current values, the report date, and the exact format used, including the agentic browsing score.

## 2. Run Lighthouse against production

Audit `https://www.dandesigns.io` for **desktop and mobile**, covering performance, accessibility, best practices, and SEO. Use the Lighthouse CLI (`npx lighthouse <url> --output=json --quiet --chrome-flags="--headless"`, adding `--preset=desktop` for desktop). Audit the same pages the stored scores describe. Performance varies between runs: run each form factor three times and use the median, and say that you did.

## 3. Agentic browsing

Check the agentic browsing criteria the site already tracks (find how the existing score is defined before measuring) and report that score in the same format currently used.

## 4. Update the stored scores

Write the new scores and set the report date to today in the format the file already uses. Run `npm run build` and confirm the footer renders the new values.

## 5. Report every change

List every score that changed as `category (form factor): old -> new`. List unchanged scores separately, in one line.

## 6. Regressions first

If any category dropped below its previous value, the first line of the output must say so plainly, for example `REGRESSION: mobile performance dropped from 98 to 91`, one line per drop. Do not bury a drop in a summary.
