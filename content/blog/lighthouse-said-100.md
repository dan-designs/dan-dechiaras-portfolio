---
title: "Lighthouse gave my site 100 on accessibility. A hands-on audit found eleven failures."
date: "2026-11-30"
description: "I audited my own portfolio, including the part of it that demonstrates accessibility practice. It did not go well, and that turned out to be the useful part."
metaDescription: "I audited my own portfolio, including the part that demonstrates accessibility practice. It did not go well, and that turned out to be useful."
author: "Dan Dechiara"
tags: "Accessibility, Auditing, Portfolio"
image: "https://images.unsplash.com/photo-1761901364448-98d25941332e"
imageAlt: "A lighthouse on a rocky coast at night, its beam cutting across a dark blue sky."
imageCredit: "Evgeni Tcherkasski"
imageCreditUrl: "https://unsplash.com/photos/lighthouse-shining-light-on-a-rocky-coast-at-night-WuHZXhs_4ZQ"
---

My portfolio has an accessibility dashboard built into it. You toggle it on and
it annotates the page: semantic structure here, focus management there, reading
order, contrast ratios. It exists because accessibility is part of how I work
and I wanted to show it rather than claim it.

One of its summary tiles read **100% Keyboard Nav**.

That was false. The Work dropdown in the desktop navigation only opened on
mouse hover. With a keyboard, you could not open it at all, and the project
links inside it could not receive focus. WCAG 2.1.1, failed, on the site that
was busy telling you about keyboard navigation.

Lighthouse scored the page 100 on accessibility. It still does. Automated tools
check what can be checked automatically, which is real but partial. A proper
pass with axe plus actual keypresses, on every page, at both widths, with the
dashboard on and off, found eleven issues. Four of them were WCAG failures that
no automated score was ever going to surface.

The other ones worth naming:

**No reduced-motion support at all.** Zero `prefers-reduced-motion` rules in the
built CSS. Spring animations, a title rotator cycling every three seconds
forever, pulsing dots, and an autoplaying video, all running regardless of what
the visitor asked their operating system for. The site has an annotation
labeled "Accessible Animation." It was describing something that did not exist.

**The skip link was hidden behind the header.** It focused correctly on Tab. The
sticky header shared its z-index and came later in the DOM, so it covered the
link completely. Sighted keyboard users never saw it.

**Every deep link 404'd.** The app updated the address bar as you navigated, but
there was no rewrite rule, so loading /about or /work directly, refreshing, or
sharing a link landed on Vercel's NOT_FOUND page. Anyone I had sent a case
study link to had hit a 404.

**An 8.1 MB video,** autoplaying on loop with no pause control, accounting for
roughly 90% of the homepage's total weight and most of the reason mobile
performance sat at 74 with a 6.1 second LCP.

## Why it was like that

I built this version of the site in a hurry, in a workflow where I generated
code in Google AI Studio, downloaded a zip, and manually overwrote files in my
repo. That loop has no review step. Nothing ever showed me a diff, so nothing
ever made me look.

The clearest evidence: for several months, the meta description on this site
described me as a designer working in **bioinformatics**. I have never worked in
bioinformatics. It was placeholder text from a generated build that nobody,
including me, ever read.

## What changed today

I moved the whole thing to Claude Code, which edits files in place in the repo
instead of handing me a zip. Branch, change, read the diff, preview deploy,
merge. The review step is now structural rather than optional.

First commit on the new workflow deleted 2,789 lines: eleven one-off codemod
scripts left over from the old generate-and-patch loop, and six dependencies
the site never imported, including a SQLite driver and a web server in what is
a completely static site.

Then I had it audit the thing properly, which is where the eleven findings came
from.

## Fixed today

The video is now an optimized MP4 with a poster, no autoplay under reduced
motion, and a pause control. Reduced motion is honored throughout. The skip link
sits above the header. The Work dropdown opens on focus. Headings are in order
and the About page has an h1 again. Page changes announce themselves and move
focus. Focus returns to its trigger when the mobile sheet closes.

And the Lighthouse numbers in the footer, which had been typed in by hand with a
report date of March 20, are generated from a real audit now. A typed-in score
is a claim. A measured one is evidence.

Then the structural work: case studies moved out of the 2,800-line component
into one file each, prerendering so every URL serves actual HTML instead of an
empty shell, per-page metadata, Open Graph tags, a sitemap. On the performance
side, responsive image sizing, fonts no longer chained behind the stylesheet,
Google Translate loaded only when someone picks another language, and a 120 KB
animation library that was powering exactly two animations, trimmed by 34 KB.
Mobile page weight went from 770 to 393 KiB and JavaScript from 259 to 131.

One thing I hadn't planned for. Lighthouse scores an Agentic Browsing
category, and mine was 2/4, because llms.txt and the ARD manifest were both
being served the HTML page instead of their contents. A site built by someone
who works on AI tooling, illegible to AI agents. Same shape as the keyboard
navigation problem: a claim nobody had tested.

## Coming next

Six case studies, rewritten one at a time, starting with the design system
that keeps a component library in sync across Figma, GitHub, and Claude.

## The part I keep thinking about

I design systems meant to tell people how much to trust automated output. That
has been the throughline of my work since 2016, when it meant helping cyber
operators calibrate against an algorithm's recommendation.

And I shipped a page that asserted 100% keyboard navigation while a menu sat
there unreachable by keyboard.

The lesson is not that automated tools are bad. Lighthouse told the truth about
what it measures. The lesson is that a number displayed confidently enough
stops getting questioned, including by the person who typed it in. Which is the
entire problem I have spent a decade designing against, arriving on my own site,
in my own words, about my own work.

Generate the numbers. Don't type them.
