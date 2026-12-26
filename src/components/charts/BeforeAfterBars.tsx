import { useId } from 'react';
import { useChartMotion, formatCount, countAttributes, type ChartTrigger } from './motion';
import { LABEL, NOTE, NUMERAL, AXIS, ACCENT_FILL, ACCENT_MUTED_FILL, SVG_CLASS } from './styles';

export interface BeforeAfterBar {
  label: string;
  value: number;
}

export interface BeforeAfterBarsProps {
  /** Accessible name: the finding, not the chart type */
  title: string;
  /** Longer description for assistive tech */
  desc: string;
  /** Visible heading, top left; omit in compact cards, where the card title does this job */
  heading?: string;
  /** Visible qualifier under the heading, e.g. how it was measured */
  note?: string;
  before: BeforeAfterBar;
  after: BeforeAfterBar;
  /** Annotation between the two bar tops, e.g. { value: "+40.8", label: "points" }; shown as given, never computed */
  delta?: { value: string; label: string };
  /** Optional dashed horizontal reference line */
  reference?: { value: number; label: string };
  /** Top of the value scale; defaults to 100 */
  max?: number;
  suffix?: string;
  decimals?: number;
  trigger?: ChartTrigger;
  /** Card-sized: no heading row, larger type so it stays legible when the chart is small */
  compact?: boolean;
  className?: string;
}

// Geometry in viewBox units; 16:9
const W = 400;
const H = 225;
const PLOT_BOTTOM = 190;
const TYPE = {
  full: { plotTop: 58, numeral: 20, label: 10, labelGap: 18, delta: 18, deltaLabel: 10, deltaGap: 14 },
  compact: { plotTop: 46, numeral: 28, label: 13, labelGap: 22, delta: 26, deltaLabel: 13, deltaGap: 18 },
};
const BAR_W = 90;
const BEFORE_X = 60;
const AFTER_X = 190;
const BRACKET_X = AFTER_X + BAR_W + 16;

export default function BeforeAfterBars({
  title, desc, heading, note, before, after, delta, reference,
  max = 100, suffix = '%', decimals = 1, trigger = 'mount', compact = false, className = '',
}: BeforeAfterBarsProps) {
  const t = TYPE[compact ? 'compact' : 'full'];
  const PLOT_TOP = t.plotTop;
  // Plain characters only, so the id is safe inside url(#...) references
  const id = 'chart-' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const { ref, motion } = useChartMotion<SVGSVGElement>(trigger);
  const y = (value: number) => PLOT_BOTTOM - (value / max) * (PLOT_BOTTOM - PLOT_TOP);
  const bars = [
    { ...before, x: BEFORE_X, fill: ACCENT_MUTED_FILL, numeral: 'fill-neutral-100' },
    { ...after, x: AFTER_X, fill: ACCENT_FILL, numeral: 'fill-accent' },
  ];
  const yBefore = y(before.value);
  const yAfter = y(after.value);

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

      {heading && <><text x={0} y={12} fontSize={11} className={LABEL}>{heading}</text>{' '}</>}
      {note && <><text x={0} y={27} fontSize={9} className={NOTE}>{note}</text>{' '}</>}

      <line x1={0} x2={W} y1={PLOT_BOTTOM} y2={PLOT_BOTTOM} strokeWidth={1} className={AXIS} />

      {reference && (
        <g>
          <line x1={0} x2={W} y1={y(reference.value)} y2={y(reference.value)} strokeWidth={1} strokeDasharray="4 4" className={AXIS} />
          <text x={W} y={y(reference.value) - 5} fontSize={8} textAnchor="end" className={NOTE}>{reference.label}</text>{' '}
        </g>
      )}

      {bars.map(bar => (
        <g key={bar.label}>
          <rect x={bar.x} y={y(bar.value)} width={BAR_W} height={PLOT_BOTTOM - y(bar.value)} className={bar.fill} data-anim="grow-y" />
          <text x={bar.x + BAR_W / 2} y={y(bar.value) - 8} fontSize={t.numeral} textAnchor="middle" className={`${NUMERAL} ${bar.numeral}`} {...countAttributes(bar.value, decimals, '', suffix)}>
            {formatCount(bar.value, decimals, '', suffix)}
          </text>{' '}
          <text x={bar.x + BAR_W / 2} y={PLOT_BOTTOM + t.labelGap} fontSize={t.label} textAnchor="middle" className={LABEL}>{bar.label}</text>{' '}
        </g>
      ))}

      {delta && (
        <g data-anim="fade-after">
          <line x1={BEFORE_X + BAR_W} x2={BRACKET_X} y1={yBefore} y2={yBefore} strokeWidth={1} strokeDasharray="3 3" className={AXIS} />
          <path d={`M${BRACKET_X - 5} ${yAfter}H${BRACKET_X}V${yBefore}H${BRACKET_X - 5}`} fill="none" strokeWidth={1.5} className="stroke-accent" />
          <text x={BRACKET_X + 8} y={(yBefore + yAfter) / 2} fontSize={t.delta} className={`${NUMERAL} fill-accent`}>{delta.value}</text>{' '}
          <text x={BRACKET_X + 8} y={(yBefore + yAfter) / 2 + t.deltaGap} fontSize={t.deltaLabel} className={LABEL}>{delta.label}</text>{' '}
        </g>
      )}
    </svg>
  );
}
