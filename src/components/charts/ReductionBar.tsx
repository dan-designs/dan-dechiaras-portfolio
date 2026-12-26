import { useId, type CSSProperties } from 'react';
import { useChartMotion, formatCount, countAttributes, type ChartTrigger } from './motion';
import { LABEL, NOTE, NUMERAL, ACCENT_FILL, SVG_CLASS } from './styles';

export interface ReductionBarProps {
  /** Accessible name: the finding, not the chart type */
  title: string;
  desc: string;
  heading: string;
  note?: string;
  /** The decrease, in percent of the baseline, e.g. 59.6 */
  reduction: number;
  /** Label for the full-width baseline bar */
  baselineLabel: string;
  /** Label for the reduced bar */
  resultLabel: string;
  decimals?: number;
  trigger?: ChartTrigger;
  className?: string;
}

// Geometry in viewBox units
const W = 400;
const H = 116;
const BAR_H = 14;
const BASELINE_Y = 58;
const RESULT_Y = 96;

export default function ReductionBar({
  title, desc, heading, note, reduction, baselineLabel, resultLabel,
  decimals = 1, trigger = 'inview', className = '',
}: ReductionBarProps) {
  // Plain characters only, so the id is safe inside url(#...) references
  const id = 'chart-' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const { ref, motion } = useChartMotion<SVGSVGElement>(trigger);
  const share = Math.max(0, 1 - reduction / 100);
  // The reduced bar starts at the baseline's full width and shrinks to its share
  const shrinkFrom = { '--chart-from': share > 0 ? 1 / share : 1 } as CSSProperties;

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-labelledby={`${id}-title ${id}-desc`}
      data-motion={motion}
      className={`${SVG_CLASS} ${className}`}
    >
      <title id={`${id}-title`}>{title}</title>{' '}
      <desc id={`${id}-desc`}>{desc}</desc>{' '}

      <text x={0} y={12} fontSize={11} className={LABEL}>{heading}</text>{' '}
      {note && <><text x={0} y={27} fontSize={9} className={NOTE}>{note}</text>{' '}</>}
      <text x={W} y={30} fontSize={26} textAnchor="end" className={`${NUMERAL} fill-accent`} {...countAttributes(reduction, decimals, '-', '%')}>
        {formatCount(reduction, decimals, '-', '%')}
      </text>{' '}

      <text x={0} y={BASELINE_Y - 6} fontSize={9} className={LABEL}>{baselineLabel}</text>{' '}
      <rect x={0} y={BASELINE_Y} width={W} height={BAR_H} className="fill-neutral-700" />

      <text x={0} y={RESULT_Y - 6} fontSize={9} className={LABEL}>{resultLabel}</text>{' '}
      <rect x={0} y={RESULT_Y} width={W} height={BAR_H} className="fill-neutral-800" />
      <rect x={0} y={RESULT_Y} width={W * share} height={BAR_H} className={ACCENT_FILL} style={shrinkFrom} data-anim="shrink-x" />
    </svg>
  );
}
