import { useId } from 'react';
import { useChartMotion, formatCount, countAttributes, type ChartTrigger } from './motion';
import { LABEL, NOTE, NUMERAL, AXIS, SVG_CLASS } from './styles';

export interface TrendPoint {
  /** Time-axis label */
  label: string;
  value: number;
}

export interface TrendLineProps {
  /** Accessible name: the finding, not the chart type */
  title: string;
  desc: string;
  heading: string;
  note?: string;
  /** Plotted evenly along the time axis, in order */
  points: TrendPoint[];
  /** Top of the value scale; defaults to 100 */
  max?: number;
  /** Gridline values; defaults to 0, half of max, and max */
  ticks?: number[];
  suffix?: string;
  decimals?: number;
  trigger?: ChartTrigger;
  className?: string;
}

// Geometry in viewBox units
const W = 400;
const H = 200;
const PLOT_LEFT = 44;
const PLOT_RIGHT = 372;
const PLOT_TOP = 56;
const PLOT_BOTTOM = 164;

export default function TrendLine({
  title, desc, heading, note, points, max = 100, ticks,
  suffix = '%', decimals = 1, trigger = 'inview', className = '',
}: TrendLineProps) {
  // Plain characters only, so the id is safe inside url(#...) references
  const id = 'chart-' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const { ref, motion } = useChartMotion<SVGSVGElement>(trigger);
  const x = (i: number) => points.length < 2 ? (PLOT_LEFT + PLOT_RIGHT) / 2 : PLOT_LEFT + (i / (points.length - 1)) * (PLOT_RIGHT - PLOT_LEFT);
  const y = (value: number) => PLOT_BOTTOM - (value / max) * (PLOT_BOTTOM - PLOT_TOP);
  const gridlines = ticks ?? [0, max / 2, max];
  const path = points.map((p, i) => `${i ? 'L' : 'M'}${x(i)} ${y(p.value)}`).join('');
  const anchor = (i: number) => i === 0 ? 'start' : i === points.length - 1 ? 'end' : 'middle';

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
      <defs>
        <clipPath id={`${id}-reveal`}>
          {/* Scaled from the left edge to reveal the line; a transform, so no layout work */}
          <rect x={0} y={0} width={W} height={H} data-anim="reveal-x" />
        </clipPath>
      </defs>

      <text x={0} y={12} fontSize={11} className={LABEL}>{heading}</text>{' '}
      {note && <><text x={0} y={27} fontSize={9} className={NOTE}>{note}</text>{' '}</>}

      {gridlines.map(tick => (
        <g key={tick}>
          <line x1={PLOT_LEFT} x2={PLOT_RIGHT} y1={y(tick)} y2={y(tick)} strokeWidth={1} strokeDasharray={tick === 0 ? undefined : '2 4'} className={AXIS} />
          <text x={PLOT_LEFT - 8} y={y(tick) + 3} fontSize={9} textAnchor="end" className={NOTE}>{formatCount(tick, 0, '', suffix)}</text>{' '}
        </g>
      ))}

      <path d={path} fill="none" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" className="stroke-accent" clipPath={`url(#${id}-reveal)`} />

      {points.map((p, i) => (
        <g key={p.label}>
          <circle cx={x(i)} cy={y(p.value)} r={4} className="fill-accent" data-anim="fade" />
          <text x={x(i)} y={y(p.value) - 12} fontSize={16} textAnchor={anchor(i)} className={`${NUMERAL} ${i === points.length - 1 ? 'fill-accent' : 'fill-neutral-100'}`} {...countAttributes(p.value, decimals, '', suffix)}>
            {formatCount(p.value, decimals, '', suffix)}
          </text>{' '}
          <text x={x(i)} y={PLOT_BOTTOM + 20} fontSize={9} textAnchor={anchor(i)} className={LABEL}>{p.label}</text>{' '}
        </g>
      ))}
    </svg>
  );
}
