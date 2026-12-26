import { useChartMotion, formatCount, countAttributes, type ChartTrigger } from './motion';
import { MetricNote, MetricStatusTag, metricSize } from '../Metric';
import type { HeadlineMetric } from '../../content/metrics';

export interface MetricCounterProps {
  metric: HeadlineMetric;
  trigger?: ChartTrigger;
  className?: string;
}

/** The one number in a value like "98.9%" or "5 of 8", so it can count up. A range ("54.3% → 95.1%") stays still */
function countable(value: string) {
  if (value.includes('→')) return null;
  const match = value.match(/^(\D*)(\d+(?:\.(\d+))?)(.*)$/);
  return match && { prefix: match[1], to: Number(match[2]), decimals: match[3]?.length ?? 0, suffix: match[4] };
}

/**
 * A headline number that counts up once when it scrolls into view, with an
 * optional bar that fills alongside it. Same rules as the charts: the final
 * value is in the markup, and motion is transform and opacity only.
 */
export default function MetricCounter({ metric, trigger = 'inview', className = '' }: MetricCounterProps) {
  const { ref, motion } = useChartMotion<HTMLDivElement>(trigger);
  const { value, label, status, bar } = metric;
  const count = countable(value);
  const size = `font-mono font-bold tabular-nums ${metricSize(status, 'card')}`;
  return (
    <div ref={ref} data-motion={motion} className={`chart ${className}`}>
      <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        {count ? (
          <span className={size} {...countAttributes(count.to, count.decimals, count.prefix, count.suffix)}>
            {formatCount(count.to, count.decimals, count.prefix, count.suffix)}
          </span>
        ) : (
          <span className={size}>{value}</span>
        )}{' '}
        <MetricStatusTag status={status} />{' '}
        <span className="label-base text-neutral-300">{label}</span>
      </p>
      <MetricNote metric={metric} />
      {bar !== undefined && (
        <div className="mt-2 h-1 rounded-full bg-neutral-800 overflow-hidden" aria-hidden="true">
          <div className="h-full rounded-full bg-accent" style={{ width: `${Math.min(Math.max(bar, 0), 100)}%` }} data-anim="reveal-x" />
        </div>
      )}
    </div>
  );
}
