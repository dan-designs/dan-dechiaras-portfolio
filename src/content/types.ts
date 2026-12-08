import type { ReactNode } from 'react';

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
  tags: string[];
  /** One-line summary shown on cards and used as the meta description */
  problem: string;
  solution?: string;
  process?: string;
  impact?: string;
  /** Case study hero only: shown in place of the video or image, e.g. a chart. Cards still use the media below */
  heroVisual?: ReactNode;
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

export interface CaseStudyArc {
  /** Shared by every part of the arc, e.g. "Maturing the Campspot Ecosystem" */
  name: string;
  part: number;
  total: number;
}

export interface ProcessTool {
  tool: string;
  use: string;
  step: number;
  type: string;
  description: string;
  strengths: string;
}
