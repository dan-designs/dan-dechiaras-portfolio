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
  problem: string;
  solution: string;
  process: string;
  impact: string;
  /** Hero and card media: a Cloudinary video takes precedence over the image */
  videoUrl?: string;
  imageUrl?: string;
  altText?: string;
  ariaLabel?: string;
  ariaDescribedBy?: string;
  ariaDescription?: string;
  figmaLink: string;
  /** Long-form case study body, rendered section by section */
  content?: CaseStudySection[];
  /** Not rendered anywhere yet */
  images?: CaseStudyImage[];
}

export interface ProcessTool {
  tool: string;
  use: string;
  step: number;
  type: string;
  description: string;
  strengths: string;
}
