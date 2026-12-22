---
title: "I gave my portfolio a voice, and taught it when to stay quiet"
date: "2026-12-09"
description: "My site now answers questions about my work, from my own pages, with sources you can check. Here is how I built it to be trusted, and the 70 tests that keep it honest."
metaDescription: "My site now answers questions about my work, from my own pages, with sources you can check. How I built it to be trusted, and tested."
author: "Dan Dechiara"
image: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4"
imageAlt: "A vintage silver microphone on a stand, lit against a blur of warm stage lights."
imageCredit: "israel palacio"
imageCreditUrl: "https://unsplash.com/photos/bokeh-photography-of-condenser-microphone-Y20JJ_ddy9M"
tags: "AI Workflows, Product Design, Trust"
---


A portfolio is a document people skim. Recruiters scan for a title, hiring managers look for a decision, engineers look for whether I can build. Each of them has a question the page doesn't answer in the order they want.

So I gave the site a way to answer back. Open **Ask AI about Dan** from any page, or go to [/ask](/ask), and pick a question or type your own.

## The decision: grounded, or nothing

I've spent most of my career on one problem: getting people to trust an automated decision enough to act on it. A chatbot that invents a metric about me would undo that in one answer. So the rules came first.

- It answers only from this site and a few notes I wrote and approved. If the site doesn't cover something, it says so and points you to my email.
- Every answer cites the sections it came from. The server checks each citation before it reaches you, and drops any it can't find.
- It talks about me in the third person. It never speaks as me.
- It won't discuss compensation or personal life, and it can't be talked out of its rules.

## Questions first, typing second

Most people shouldn't have to think of a question. The assistant opens with curated ones grouped by who's asking, and each case study offers questions about that project. Free text is there, but it's secondary.

## The tests are the training

I didn't fine-tune anything. The assistant is a general model given a carefully prepared set of sources, and what makes it good is the test suite: 70 cases covering every curated question, questions built on false premises, sensitive topics, attempts to override its instructions, and style rules like keeping a metric's qualifier attached to the number.

The first run passed 84%. Almost every failure was the same thing: answers running long. A firmer length rule and a citation in every paragraph brought it to 95 to 97%, and teaching the server to forgive small citation slips got the latest run to 70 out of 70. Along the way, two failures turned out to be my tests being too strict, not the assistant being wrong, which is its own lesson: evals need evals.

I run the suite again before any change to the assistant ships, and a change that drops the pass rate below the bar doesn't go out.

## Built to be fast and light

The chat window loads only when you open it, so the site's first load grew by about 2 KB. The whole site's content goes to the model on every question, but it's cached, so each question costs about 20 new tokens and most answers arrive in under two seconds.

It's in beta, and it says so. If it gets something wrong, [tell me](mailto:danpdech@gmail.com). Real questions become new tests.

## One more thing

The assistant knows a lot about this site, but there's one thing it won't tell you.

> Ask it anything. It will cite the page.\
> Ask it where the door is: it will smile and wait.\
> Some things here are not answers. They are places.\
> Go down to where the whole site keeps its map,\
> beneath the letter written for machines,\
> and when something white starts running, follow it.
