import type { Pattern } from './types';

/**
 * Reading Your Own Nervous System as a pattern. DRAFT for Dan's review. Every
 * beat is mapped from the published case study
 * (src/content/case-studies/reading-your-own-nervous-system.tsx); `source`
 * names the section. Efficacy studies are mentioned as run, never as a result.
 */

const S1 = '1. The problem';
const S2 = '2. The constraint that defined the design';
const S3 = '3. What I did';
const S4 = '4. Telling the truth instead of hiding the problem';
const S5 = '5. Hardware in the loop';
const S6 = '6. Still shipping';

const pattern: Pattern = {
  slug: 'reading-your-own-nervous-system',
  bank: 'perceptronics',
  title: 'Reading Your Own Nervous System',
  summary: 'SRTS, an iPad biofeedback trainer for US Army, Navy and Air Force personnel, designed end to end around the fact that watching your own nervous system changes it.',
  outcome: 'Still sold today, eleven years later, through the App Store.',
  trigs: [
    // ---------- Problem (steps 1 to 4) ----------
    {
      id: 'under-pressure', step: 1, lane: 'product', source: S1,
      title: 'For people whose job is pressure',
      what: 'SRTS trains stress resilience for Army, Navy and Air Force personnel, and for law enforcement.',
    },
    {
      id: 'now-stay-calm', step: 2, lane: 'design', source: S1,
      title: 'Now stay calm',
      what: 'Watching your own nervous system makes you anxious about it, and anxiety is exactly what moves the number you are watching.',
      why: 'There is no interface trick that removes that.',
    },
    {
      id: 'ear-sensor', step: 3, lane: 'engineering', source: S2,
      title: 'A sensor that is good at trend',
      what: 'An ear sensor reads the pulse, and HeartMath algorithms turn it into a heart rate variability coherence score. It was never meant to be an instrument of precision.',
    },

    // ---------- Bet (steps 5 to 8) ----------
    {
      id: 'honest-resolution', step: 5, lane: 'design', source: S2,
      title: 'Honest about its own resolution',
      what: 'Direction over value, movement over measurement, patterns across sessions rather than readings within one.',
      why: 'Show someone two decimal places and you have told them the device knows something it does not.',
      lock: { by: 'engineering', note: 'A sensor that reports trend cannot support an interface that implies precision.' },
    },
    {
      id: 'real-limits', step: 5, lane: 'engineering', source: S2,
      title: 'The real limits of the instrument',
      what: 'The design was set by what the sensor could actually do, not by what it would be nice to have.',
    },
    {
      id: 'play-toward-it', step: 6, lane: 'design', source: S3,
      title: 'Something to play toward',
      what: 'Turn the physiological target into something a person plays toward rather than monitors.',
      why: 'Attention moves to the game, and the regulation follows.',
    },
    {
      id: 'repeated-sessions', step: 7, lane: 'product', source: S4,
      title: 'More than one session to solve it',
      what: 'SRTS is used across repeated sessions, so the observation effect did not have to be solved in a single screen.',
    },

    // ---------- Build (steps 9 to 12) ----------
    {
      id: 'whole-app', step: 9, lane: 'design', source: S3,
      title: 'The whole application',
      what: 'Education, biofeedback, training games controlled by heart rate variability, and progress review, designed end to end.',
    },
    {
      id: 'set-expectations', step: 10, lane: 'product', source: S4,
      title: 'Say it up front',
      what: 'People are told that a reliable baseline takes one to three weeks, precisely because early readings are distorted by watching them.',
    },
    {
      id: 'breathing', step: 11, lane: 'design', source: S4,
      title: 'Breathing, rewritten',
      what: 'The breathing guidance was rewritten to be considerably more articulate about pace and depth.',
      why: 'Every measurement downstream depends on that one instruction landing.',
    },
    {
      id: 'clipped-to-a-body', step: 12, lane: 'engineering', source: S5,
      title: 'Clipped to a person',
      what: 'The signal degrades if the wearer moves wrong, and the score only means something if the physical setup is right.',
    },
    {
      id: 'hardware-in-the-loop', step: 12, lane: 'design', source: S5,
      title: 'Hardware in the loop',
      what: 'The interface could not be designed independently of the thing clipped to a person\u2019s body.',
      lock: { by: 'engineering', note: 'The physical setup decides whether the score means anything.' },
    },

    // ---------- Result (steps 13 to 16) ----------
    {
      id: 'week-one', step: 13, lane: 'design', source: S4,
      title: 'Week one stopped feeling like failure',
      what: 'Naming the distortion up front did what a cleverer visualization could not: people stopped reading their first week as failure.',
    },
    {
      id: 'studied', step: 14, lane: 'product', source: S6,
      title: 'Studied with the people it serves',
      what: 'Efficacy studies have been run with personnel across all three branches, and in law enforcement.',
    },
    {
      id: 'still-sold', step: 16, lane: 'product', source: S6,
      title: 'Still shipping',
      what: 'SRTS is still on sale.',
      evidence: 'Sold today, eleven years later, through the App Store.',
    },
    // TODO(dan): step 4, Product. What did the original version look like before the redesign? The published
    // copy only says its breathing guidance assumed too much.
    // TODO(dan): step 15, Engineering. Anything about the iPad build itself, and who you built it with?
    // Not in the published copy.
  ],
};

export default pattern;
