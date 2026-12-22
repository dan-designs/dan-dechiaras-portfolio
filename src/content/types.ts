import type { ReactNode } from 'react';
import type { CategoryId } from './categories';

export interface CaseStudyMetric {
  value: string;
  label: string;
  description: string;
}

export interface CaseStudySection {
  title: string;
  body: ReactNode;
}

export interface CaseStudyImage {
  url: string;
  caption: string;
}

export interface CaseStudy {
  id: number;
  /** URL segment: /work/<slug> */
  slug: string;
  title: string;
  /** Short label shown on cards, e.g. "Design Architecture · AI Prototyping" */
  metric: string;
  metrics?: CaseStudyMetric[];
  /** When the work happened, e.g. "Aug 2023 – Jan 2025" or "Since Dec 2025" */
  timeframe: string;
  /** Where it stands now, e.g. "Living system" or "Shipped in 4 phases" */
  status: string;
  /** One word for narrow screens, where the full status would wrap */
  statusShort: 'Living' | 'Shipped';
  tags: string[];
  /** The work itself is about AI, machine learning, or trust in automated recommendations. Only where the case study says so */
  ai?: true;
  /** One sentence, 110 characters at most, from the case study's own copy: every card and list, in Classic and the Lab */
  summary: string;
  /** What the work was about, for the Work page's filters. The first is its home: the track it plays on in the Lab */
  categories: [CategoryId, ...CategoryId[]];
  /** The case study's opening line, also its meta description */
  problem: string;
  solution?: string;
  process?: string;
  impact?: string;
  /** Case study hero only: shown in place of the video or image, e.g. a chart. Cards still use the media below */
  heroVisual?: ReactNode;
  /** Card media when there is no video or image, e.g. a compact chart */
  cardVisual?: ReactNode;
  /** Home card: one headline metric, worded with its qualifier, counted up when the card scrolls into view */
  cardMetric?: CaseStudyCardMetric;
  /** Extra lines under this case study's llms.txt entry */
  llmsDetail?: string[];
  /** Case study page only: a second Cloudinary video below the hero, in the same player */
  /** pausedSecret: a Rabbit Hole entry slug shown only when a visitor pauses this video */
  secondaryVideo?: { url: string; ariaLabel: string; caption?: string; pausedSecret?: string };
  /** Hero and card media: a Cloudinary video takes precedence over the image */
  videoUrl?: string;
  imageUrl?: string;
  altText?: string;
  ariaLabel?: string;
  ariaDescribedBy?: string;
  ariaDescription?: string;
  /** Destination of the "Request Case Study" / "Visit Website" button; no button when absent */
  figmaLink?: string;
  /** Long-form case study body, rendered section by section */
  content?: CaseStudySection[];
  /** Not rendered anywhere yet */
  images?: CaseStudyImage[];
  /** Membership in a multi-part story; renders arc markers and sibling links */
  arc?: CaseStudyArc;
}

export interface CaseStudyCardMetric {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  /** Must carry the metric's qualifier, e.g. "Upsell adoption, pre-launch" */
  label: string;
  /** Optional 0 to 100 fill for the magnitude bar */
  bar?: number;
}

export interface CaseStudyArc {
  /** Shared by every part of the arc, e.g. "Maturing the Campspot Ecosystem" */
  name: string;
}

export interface ProcessTool {
  tool: string;
  use: string;
  step: number;
  type: string;
  description: string;
  strengths: string;
}
