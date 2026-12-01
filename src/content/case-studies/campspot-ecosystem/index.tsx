import type { CaseStudy } from '../../types';
import designSystems from './global-scale-engine';
import revenueManagement from './ai-revenue-management';
import integrations from './integration-marketplace';
import operations from './bulk-utility-metering';

/**
 * A program: one Work entry whose page holds an overview, program metrics, and
 * the four Campspot case studies as ordered phase deep dives. Each phase keeps
 * its original case study file unchanged as `study`.
 */
const program: CaseStudy = {
  id: 1,
  slug: "campspot-ecosystem",
  title: "Maturing the Campspot Ecosystem",
  metric: "Design Systems · Revenue · Analytics · Integrations · Operations",
  tags: ["Design Systems", "Revenue", "Analytics", "Integrations", "Operations"],
  problem: "Four years of taking a growth-stage hospitality platform from features that worked to systems operators could trust.",
  overview: "Four years of taking a growth-stage hospitality platform from features that worked to systems operators could trust. A design system built to scale before anything existed that would stress it. Revenue management from zero to one and through three phases of maturation. An analytics platform built as purpose-built answers rather than raw data. An integration marketplace that closed functional gaps without roadmap bloat. Each phase made the next one cheaper, which is the only reason the last one took two weeks instead of a year.",
  metrics: [
    { value: "54% → 95%", label: "First-pass design system adherence", description: "In a controlled 90-session benchmark, current guidance vs. corrected guidance." },
    { value: "-59%", label: "Input token spend", description: "In a controlled 90-session benchmark, corrected guidance vs. current guidance." },
    { value: "45% → 73%", label: "Color token adoption", description: "Measured in the component library over seven months." },
  ],
  imageUrl: designSystems.imageUrl,
  altText: designSystems.altText,
  ariaLabel: designSystems.ariaLabel,
  phases: [
    {
      slug: "design-systems",
      title: "Design Systems: built to scale, then measured",
      connector: "The foundation, and what happened when something finally stressed it.",
      study: designSystems,
    },
    {
      slug: "revenue-management",
      title: "Revenue Management: pricing operators would actually turn on",
      connector: "The first system built on that foundation, now in its third phase.",
      study: revenueManagement,
    },
    {
      slug: "integrations",
      title: "Integrations: closing gaps without roadmap bloat",
      connector: "Growth that did not require building everything ourselves.",
      study: integrations,
    },
    {
      slug: "operations",
      title: "Operations: a year of work in a two-week sprint",
      connector: "The payoff. What the foundation made possible once the tooling caught up.",
      study: operations,
    },
  ],
};

export default program;
