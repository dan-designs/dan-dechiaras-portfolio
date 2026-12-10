// Work history and resume highlights: one source for the About page and /resume.
// Titles and dates are locked facts (CLAUDE.md); keep them identical to the resume and LinkedIn.

export interface ExperienceEntry {
  role: string;
  company: string;
  period: string;
}

/** Newest first, as shown on the About page */
export const EXPERIENCE: ExperienceEntry[] = [
  { role: 'Staff Product Designer', company: 'Campspot', period: 'Mar 2026 - Present' },
  { role: 'Founder & Lead Design Engineer', company: 'Infolines', period: 'Mar 2026 - Present' },
  { role: 'Senior Product Designer', company: 'Campspot', period: 'Aug 2022 - Mar 2026' },
  { role: 'Founding Product Designer', company: 'Practimind Health', period: 'Nov 2021 - Dec 2022' },
  { role: 'Senior Product Designer', company: 'Bellum AI', period: 'Feb 2022 - Aug 2022' },
  { role: 'Senior Product Designer', company: 'Teacup Tech Systems', period: 'Aug 2019 - Aug 2021' },
  { role: 'Founder & Principal Designer', company: 'Dan_Designs [Design Consultant]', period: 'Apr 2017 - Jul 2019' },
  { role: 'UX/UI Designer', company: 'Perceptronics Solutions', period: 'Aug 2014 - Apr 2017' },
  { role: 'UX/UI Designer', company: 'Bizy', period: 'Jul 2013 - Mar 2014' },
  { role: 'Web Designer/Developer', company: 'Sawhill & Artworks Gallery (JMU)', period: 'Aug 2010 - May 2013' },
];

export interface ResumeHighlight {
  text: string;
  /** Case study slug the highlight comes from */
  caseStudy?: string;
}

/** Resume bullets by company, worded from the case studies with their qualifiers. No revenue or financial figures. */
export const HIGHLIGHTS: Record<string, ResumeHighlight[]> = {
  Campspot: [
    { text: 'One of two staff product designers covering 6+ product surfaces alongside roughly 60 engineers, at a 117-person company with 3,500+ operator customers.' },
    { text: 'Built Expedition Guide, a multi-agent pipeline of seven specialized Claude Code roles connected through MCP to Figma, Jira, Confluence, and Dovetail. 5 of 8 product team members use it, and it has run in production for 12 months.', caseStudy: 'expedition-guide-ai' },
    { text: 'Ran a controlled 90-session benchmark of the design system guidance: first-pass adherence went from 54.3% to 95.1% and input token spend fell 59.6%. Color token adoption in the component library went from 45.7% to 73.8% over the following seven months.', caseStudy: 'design-system-audit' },
    { text: 'Designed AI-driven revenue management: 86% upsell adoption pre-launch; roughly 700 properties opened it in the last 90 days, 981 over the last 12 months.', caseStudy: 'ai-revenue-management' },
    { text: 'Led the design system and front-end refactor behind international expansion, cutting design-to-development handoff time by roughly 56%.', caseStudy: 'global-scale-engine' },
    { text: 'Rebuilt bulk utility metering as a sheet-first workflow: time-on-task cut 65%, data-entry errors cut 80%. Revived and shipped in 12 days, including QA, against a 12-month development estimate.', caseStudy: 'bulk-utility-metering' },
    { text: 'Designed the integration marketplace: churn reduced by 77% and 15+ integrations unlocked.', caseStudy: 'integration-marketplace' },
  ],
  Infolines: [
    { text: 'Took a B2B2C event discovery platform from a blank Figma canvas to the Apple App Store in four weeks, solo, on an AI-assisted pipeline: 95% first-pass logic accuracy and 100% Figma-to-deployed parity.', caseStudy: 'infolines' },
  ],
  'Perceptronics Solutions': [
    { text: 'Owned the UI for three trust-calibration visualizations in an Air Force Research Laboratory program; the work was presented at IEEE VizSec in 2015.', caseStudy: 'calibrated-trust' },
    { text: 'Designed the Stress Resilience Training System end to end, an iPad biofeedback app still sold today, eleven years on.', caseStudy: 'reading-your-own-nervous-system' },
    { text: 'Ran the end-to-end modernization of the corporate identity and website.' },
  ],
};

export const RESUME_PDF = 'https://res.cloudinary.com/datad8tms/image/upload/fl_attachment/v1772838222/Dan-Dechiara-Resume-2026_qwxw7p.pdf';
