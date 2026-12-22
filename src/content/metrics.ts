// The shape every stat card and headline metric on the site shares.
// CLAUDE.md lists the qualifiers each number must keep.

export type MetricStatus = 'measured' | 'projected' | 'pre-launch' | 'estimated';

export interface Metric {
  /** As shown: "86%", "+3%", "981", "5 of 8" */
  value: string;
  /** What it measures */
  label: string;
  /** What it was before */
  baseline?: string;
  /** What it is out of, e.g. "90 of 91 cases" */
  denominator?: string;
  /** Anything but measured shows a visible label and is drawn smaller */
  status: MetricStatus;
  /** How it was measured */
  method?: string;
  /** Internal note, never rendered */
  source?: string;
  /** Published copy that explains the number but is not a baseline, denominator or method */
  detail?: string;
}

/** A card's one headline number */
export interface HeadlineMetric extends Metric {
  /** Optional 0 to 100 fill for the magnitude bar */
  bar?: number;
}

/** The visible label for a status. Measured is the default, so it has none */
export const STATUS_LABEL: Record<MetricStatus, string | null> = {
  measured: null,
  projected: 'Projected',
  'pre-launch': 'Pre-launch',
  estimated: 'Estimated',
};

/** The compact secondary line: baseline, denominator and method, whichever exist */
export const metricNote = (m: Metric) =>
  [m.baseline && `Before: ${m.baseline}`, m.denominator, m.method].filter(Boolean).join(' · ');
