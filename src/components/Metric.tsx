import { STATUS_LABEL, metricNote, type Metric, type MetricStatus } from '../content/metrics';

/** Visual weight follows confidence: only a measured figure gets the largest size */
const SIZES: Record<'card' | 'stat', Record<MetricStatus, string>> = {
  card: { measured: 'text-2xl text-accent', 'pre-launch': 'text-xl text-accent', projected: 'text-lg text-ink', estimated: 'text-lg text-ink' },
  stat: { measured: 'text-3xl text-accent', 'pre-launch': 'text-2xl text-accent', projected: 'text-xl text-ink', estimated: 'text-xl text-ink' },
};
export const metricSize = (status: MetricStatus, size: 'card' | 'stat') => SIZES[size][status];

/** "Projected", "Pre-launch" or "Estimated" beside a value. Nothing for a measured one */
export function MetricStatusTag({ status, className = 'label-base text-body border border-faint rounded-sm px-1.5 py-0.5 whitespace-nowrap' }: { status: MetricStatus; className?: string }) {
  const label = STATUS_LABEL[status];
  return label ? <span className={className}>{label}</span> : null;
}

/** Baseline, denominator and method on one small line */
export function MetricNote({ metric, className = 'text-muted text-xs mt-1' }: { metric: Metric; className?: string }) {
  const note = metricNote(metric);
  return note ? <p className={className}>{note}</p> : null;
}

/** One stat in a case study's Key Metrics */
export function MetricStat({ metric }: { metric: Metric }) {
  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mb-1">
        <span className={`font-bold ${metricSize(metric.status, 'stat')}`}>{metric.value}</span>{' '}
        <MetricStatusTag status={metric.status} />
      </div>{' '}
      <div className="text-ink font-medium mb-1">{metric.label}</div>{' '}
      {metric.detail && <p className="text-muted text-sm">{metric.detail}</p>}{' '}
      <MetricNote metric={metric} />
    </div>
  );
}
