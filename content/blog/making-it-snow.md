---
title: "I made it snow on my portfolio"
date: "2026-12-26"
description: "Claude's holiday theme made me want snow on my own site. I wanted to find out how fast a small moment of joy can be built now, and whether that changes when it's worth building one."
metaDescription: "Claude's holiday theme made me want snow on my own site, so I tested how fast a small moment of joy can be built now."
author: "Dan Dechiara"
image: "/images/blog/making-it-snow.jpg"
imageWidth: "1280"
imageHeight: "720"
imageAlt: "The dark home page of this site: a string of colored Christmas bulbs hangs under the header, another frames Dan's photo, and snow falls across the page."
tags: "AI Workflows, Interaction Design, Accessibility"
---

It's snowing on [my home page](/). It lands on my photo, the buttons and the
tops of the letters, and it piles up while you read. Hover over a button and
some of it falls off.

The idea came from Claude. Its app has a holiday theme with snow that settles on
the interface, and I liked it enough to want it here. I also wanted to know how
fast something like this can be built now.

## About fifteen minutes

I started with a written brief: what the snow should land on, how high it could
pile, what happens when you click, and how to turn the whole thing off. I gave
it to Claude Code. Eight minutes after I saved the brief, snow was falling in a
browser. Seven minutes later it was tuned.

Claude Code's first pass had problems, and it found some of them itself by
checking screenshots. Snow on the body text was bridging the gaps between
letters, and it read like a strikethrough. On a phone, my photo caught nearly
every flake and left the buttons below it bare. Both were fixed in those seven
minutes.

What it missed, I noticed by using it: the snow barely reacted to the mouse. Now hovering
shakes a button off, and your pointer sweeps snow from whatever it passes. I
asked for Christmas lights in the same message. They were up in under ten
minutes, with a set of patterns borrowed from the controller on a real string.

## The case against snow

None of this helps anyone decide whether to hire me. On a product team, it would
be competing with work that does have a number attached. It takes design time,
development time and testing, and it has to come down in January.

That's a fair argument, and it's why moments like this usually lose. They're
easy to cut because nobody can say what they were worth.

But I remember them. Someone who drops in this week gets something they won't
see in March, and it tells them a person is home. I can't put a metric on that,
and I'd rather say so than invent one.

What changed is the cost. When a moment of joy takes a sprint, it has to beat
everything else in the sprint. When it takes part of an afternoon, the question
gets smaller: is it good, and does it get in anyone's way?

## Staying out of the way

Quick to build is no excuse for careless, so staying out of the way was part of
the work from the start.

- Snow and lights each have a switch in Settings, and the site remembers your
  choice.
- If your system asks for reduced motion, the snow starts off and the lights
  hold still.
- The lights twinkle to start. The arrows under my photo change the pattern, and
  Steady stops the motion.
- Links, buttons and text selection all work through the snow.
- Both load after the page does, so nobody waits on a snowflake.

Each one also comes out by changing a single line, and goes back up the same way
next year.

## Go shake something

The snow is on the [home page](/) in Classic. Give it a minute to pile up, then
run your mouse along the top of my photo. The lights have five patterns, and
Settings has a warm white option if colored bulbs aren't your thing.
