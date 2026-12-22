import { useChartMotion, formatCount, countAttributes, type ChartTrigger } from './motion';

export interface MetricCounterProps {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  /** Worded with its qualifier, e.g. "Upsell adoption, pre-launch" */
  label: string;
  /** Optional 0 to 100 fill for a thin magnitude bar under the number */
  bar?: number;
  trigger?: ChartTrigger;
  className?: string;
}

/**
 * A headline number that counts up once when it scrolls into view, with an
 * optional bar that fills alongside it. Same rules as the charts: the final
 * value is in the markup, and motion is transform and opacity only.
 */
export default function MetricCounter({
  value, prefix = '', suffix = '', decimals = 0, label, bar, trigger = 'inview', className = '',
}: MetricCounterProps) {
  const { ref, motion } = useChartMotion<HTMLDivElement>(trigger);
  return (
    <div ref={ref} data-motion={motion} className={`chart ${className}`}>
      <p className="flex items-baseline gap-3">
        <span className="font-mono font-bold text-2xl text-accent tabular-nums" {...countAttributes(value, decimals, prefix, suffix)}>
          {formatCount(value, decimals, prefix, suffix)}
        </span>{' '}
        <span className="label-base text-neutral-300">{label}</span>
      </p>
      {bar !== undefined && (
        <div className="mt-2 h-1 rounded-full bg-neutral-800 overflow-hidden" aria-hidden="true">
          <div className="h-full rounded-full bg-accent" style={{ width: `${Math.min(Math.max(bar, 0), 100)}%` }} data-anim="reveal-x" />
        </div>
      )}
    </div>
  );
}
