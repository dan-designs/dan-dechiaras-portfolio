/**
 * Presentational charts: hand-authored inline SVG, no charting library.
 * Each takes its data as props, renders its final state without JavaScript,
 * and animates once (transform and opacity only) when motion is allowed.
 */
export { default as BeforeAfterBars } from './BeforeAfterBars';
export type { BeforeAfterBarsProps, BeforeAfterBar } from './BeforeAfterBars';
export { default as ReductionBar } from './ReductionBar';
export type { ReductionBarProps } from './ReductionBar';
export { default as TrendLine } from './TrendLine';
export type { TrendLineProps, TrendPoint } from './TrendLine';
export { default as MetricCounter } from './MetricCounter';
export type { MetricCounterProps } from './MetricCounter';
