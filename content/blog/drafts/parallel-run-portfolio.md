---
# DRAFT, not published: everything in content/blog/drafts is dev-server only.
# Lines starting with # never reach the page.
#
# Title options:
#   1. The parallel run portfolio
#   2. I gave my portfolio a second interface
#   3. Somewhere to try things
#
# One-sentence description:
#   My portfolio now runs two interfaces over the same work, so I can experiment in one while the other keeps doing its job.
#
# To publish: settle every TODO(dan), set the date, and move this file up
# into content/blog. The build fails if a published post still has a TODO.
title: "The parallel run portfolio"
date: "2026-12-22"
description: "My portfolio now runs two interfaces over the same work, so I can experiment in one while the other keeps doing its job."
author: "Dan Dechiara"
tags: "Portfolio, Interaction Design, Accessibility"
---

There's a small switch at the top of this page. One side says Classic, the
other says Lab. Flip it and the site turns into a step sequencer, with the same
words and the same projects.

I wanted somewhere to explore stranger interface ideas, and my own site is the
obvious place. It's also the site I send to people who are deciding
whether to talk to me, so I needed a way to do it without making their job
harder.

## Why now

Portfolios are starting to look the same. AI tools make it easy to get to a
clean, competent page, and a lot of them end up being roughly the same page. I
wanted mine to show how I think and build as well as what I've shipped.

`TODO(dan): a specific moment when this clicked, such as a portfolio you saw or a comment someone made about yours.`

I could have redesigned the whole site around something more personal. The
trouble is that a portfolio has a job. A recruiter on a deadline has a few
minutes and wants to know what I did, where, and how it went. If they have to
figure out my clever navigation first, I've spent their time on me.

So I kept the site that works and built a second one beside it.

## Running both

Teams do this when they replace a system people depend on. The old one keeps
running while the new one handles the same data, and you compare them before you
trust the new one with anything. It's called a parallel run.

Mine differs in one way: I don't plan to retire the old one. Classic is the
site you'd expect, with a nav, cards and case studies. The Lab is where I get to
try things that might not work, and it's labeled beta because some of them
won't.

The rule I set is that both show the same content. If a fact is in Classic, it
has to be in the Lab. That sounded easy until I checked, and the Lab was missing
most of my About page, the metrics on several case studies and the language
picker. All of that is in there now.

The rule is also what frees me up to explore. When an idea in the Lab falls
flat, nobody loses access to anything, and I can throw it out and try another.

## The switch took the most work

Getting in and out of the Lab mattered more to me than anything inside it. If
that part feels careless, the rest doesn't get a chance.

If you've never been here, you get Classic. You only end up in the Lab by
choosing it, or by following a link that says so. After that the site remembers
your choice.

The switch sits in the header on every page because it changes the whole site,
the way a light and dark setting would. I built three versions to compare. One
turned my logo into a power button, but it read as on or off and never told you
that the other side was called Classic. Another was a tab on the edge of the
window, and it covered text on a phone. The one I kept is a plain two-position
hardware switch with both names always showing.

`TODO(dan): your own reason for picking the hardware switch, if it's different from this.`

Switching also keeps your place. If you're halfway down a case study, you land
in the same section on the other side. That broke in a way I didn't expect. With
a keyboard, just moving focus to the switch made the page jump by about 400
pixels, so you'd lose your spot before you'd switched anything. It worked fine
with a mouse, which is how a bug like that survives.

Going into the Lab plays a short boot sequence. My logo lights up from the top
and a playhead runs across a row of steps. It lasts just over a second, any key
or click skips it, and it plays when you enter instead of on every page. If your
system asks for reduced motion, you don't see it at all.

## What's in the Lab

I play live on an Elektron Syntakt, a drum machine and synth built around a row
of sixteen steps. You can look at it and see what's about to happen, which is a
quality I'd like more software to have.

`TODO(dan): something specific about playing the Syntakt live that shaped how you think about interfaces.`

The Lab's home page borrows that. My whole career runs left to right, from 2010
to now. The jobs sit along the top like clips in a music program, starting with
my photo, and the projects are lit steps underneath. Press a job and the work I
did there lights up. One button lights everything to do with AI, or with
trusting it.

The Work page is a bank of patterns. Filter it and the projects that match
change color, while the rest go dark and stay where they are, the way a muted
track does.

Open a project and it plays as a pattern too, with separate lanes for product,
design and engineering. Real projects overlap like that. A decision in one lane
sets a limit in another, and a written case study tends to flatten it into a
tidy order. The grid also shows what I left out. Some of the empty steps are
there because the written version never says what happened at that point.

I'm still finding out whether the grid makes a project easier to follow or just
more interesting to look at. The full write-up sits underneath either way.

## Both have to be accessible

This part isn't an experiment. Both sides are built to be used with a keyboard,
both respect reduced motion, and everything on a grid is also written out below
it for anyone who'd rather read than decode it. The filter colors each come with
a shape, so you don't need to tell the colors apart. I've
[shipped accessibility claims I hadn't tested](/blog/lighthouse-said-100) on
this site before, so I'm careful about how I say this.

`TODO(dan): once you've tried both modes with a screen reader, say what you found. It hasn't been done yet.`

## How it's built

I design it and make the decisions, and I build it with Claude Code. It writes
the code and runs the checks, including the one that caught the jumping page. I
review each stage before it moves on to the next.

`TODO(dan): confirm that split sounds right to you.`

## What's next

The plan is for the Lab to change every week. Right now there's one version, the
sequencer, so I have some work to do before that's true. I'm also working on how
it moves. I want every animation to come from something the hardware does, and
to help you see where you are.

I'm still adjusting the switch too. If you flip it and get lost, I'd like to
[hear about it](/connect).
