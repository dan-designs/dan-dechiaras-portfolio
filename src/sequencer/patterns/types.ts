/**
 * A case study as a pattern: three lanes (Product, Design, Engineering) across
 * sixteen steps in four sections (Problem, Bet, Build, Result). The structure
 * borrows from a pattern-based instrument; the labels never do.
 *
 * Content rules (CLAUDE.md): no invented facts, metrics, quotes or decisions;
 * every metric keeps its qualifier; no em dashes. Gaps are TODO(dan) comments
 * in the content file, never placeholder text, so they can't reach the page or
 * llms.txt.
 */

export type Lane = 'product' | 'design' | 'engineering';
export type Section = 'problem' | 'bet' | 'build' | 'result';

/** A body of work, for grouping patterns later */
export type Bank = 'campspot' | 'infolines' | 'perceptronics' | 'site' | 'lab' | 'tight-knit';

interface TrigBase {
  /** Stable id, unique within its pattern; chains will reference it */
  id: string;
  /** 1 to 16; the section is derived from it */
  step: number;
  lane: Lane;
  /** Short and plain */
  title: string;
  /** Title of the case study section this beat comes from, so every beat traces to published copy */
  source: string;
}

export interface OpenTrig extends TrigBase {
  gated?: false;
  /** What happened */
  what: string;
  /** Why this call. Optional: left out where the published copy doesn't say, rather than invented */
  why?: string;
  /** What was given up */
  tradeoff?: string;
  /** A metric, artifact or milestone, with its qualifier attached */
  evidence?: string;
  /** A parameter lock: another lane set the constraint this decision worked inside */
  lock?: { by: Lane; note: string };
}

/**
 * Detail that stays off the public site. The repo is public, so a gated beat
 * stores only its title: there is no detail anywhere to leak.
 */
export interface GatedTrig extends TrigBase {
  gated: true;
}

export type Trig = OpenTrig | GatedTrig;

export interface Pattern {
  /** Matches the case study's slug: the pattern is how /work/<slug> plays in the Sequencer */
  slug: string;
  bank: Bank;
  title: string;
  /** One or two sentences above the grid */
  summary: string;
  /** The headline result, shown in every lens */
  outcome: string;
  trigs: Trig[];
}

/** A guided path through beats across patterns. Not built yet; the shape is here so ids stay stable */
export interface Chain {
  id: string;
  title: string;
  steps: { pattern: string; trig: string }[];
}
