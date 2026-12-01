import type { ReactNode } from 'react';

export interface CaseStudyMetric {
  value: string;
  label: string;
  description: string;
}

export interface CaseStudySection {
  title: string;
  body: ReactNode;
  /** Render the heading without its "01." index, e.g. an appended act */
  unnumbered?: boolean;
}

/** One deep dive inside a program, rendered on the program's page */
export interface CaseStudyPhase {
  /** In-page anchor: /work/<program-slug>#<slug> */
  slug: string;
  title: string;
  /** One line tying this phase to the one before it */
  connector: string;
  /** The full case study this phase was built from, preserved as-is */
  study: CaseStudy;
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
  /** Hero and card media: a Cloudinary video takes precedence over the image */
  videoUrl?: string;
  imageUrl?: string;
  altText?: string;
  ariaLabel?: string;
  ariaDescribedBy?: string;
  ariaDescription?: string;
  /** Destination of the "Request Case Study" / "Visit Website" button */
  figmaLink?: string;
  /** Long-form case study body, rendered section by section */
  content?: CaseStudySection[];
  /** Not rendered anywhere yet */
  images?: CaseStudyImage[];
  /** Programs only: the overview paragraph shown above the phases */
  overview?: string;
  /** Programs only: ordered deep dives rendered within the program's page */
  phases?: CaseStudyPhase[];
}

export interface ProcessTool {
  tool: string;
  use: string;
  step: number;
  type: string;
  description: string;
  strengths: string;
}
