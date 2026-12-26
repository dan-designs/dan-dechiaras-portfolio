// The home page's copy. Classic and the Lab both read it from here.

/** Dan's formal title: headings, descriptions, structured data, and llms.txt all read it from here */
export const JOB_TITLE = 'Staff Product Designer';
/** The display title: only the header and the home page's own title */
export const DISPLAY_TITLE = `${JOB_TITLE}, AI`;

/** Who Dan is, in one line: Classic's home heading, the Lab's intro, and the resume's opening */
export const HOME_STATEMENT = `${JOB_TITLE} focused on B2B SaaS, design systems, and agentic AI infrastructure. Currently at Campspot.`;
export const HOME_BODY = 'I make complicated systems legible enough to act on. I design the solution, write the code, and own what ships.';
export const HOME_CLOSING = "Off the clock, I'm a big wall climber and techno DJ.";

export const ETHOS_TITLE = 'One problem, 13+ years';

export const ETHOS = [
  "In 2016 I built a system that told cyber operators how far to trust an algorithm. Today it's whether an owner switches on dynamic pricing. The surface changes. The question doesn't.",
  "Every system eventually asks someone to act on what they can't see inside. I make that moment survivable.",
];

export const PRINCIPLES: { title: string; description: string }[] = [
  {
    title: 'Legible systems',
    description: 'I build the surfaces that turn complexity into a decision. A pricing engine nobody trusts is shelfware. A dashboard that shows everything answers nothing. The work is deciding what a person needs to see at the moment they have to act.',
  },
  {
    title: 'Infrastructure that compounds',
    description: 'Design systems, AI pipelines, and the connective tissue between them. Built right, each one makes the next thing cheaper to build. That compounding is how a year of planned work turns into a two-week sprint.',
  },
  {
    title: 'Trust as a quality standard',
    description: 'WCAG 2.2 AA, Section 508, and EN 301 549, built into the system rather than audited afterward. Accessibility and explainability are the same discipline: both decide who is allowed to act.',
  },
];

export const PROJECTS_INTRO = 'Projects, in the order they built on each other.';
