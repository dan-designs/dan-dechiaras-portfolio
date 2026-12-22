import { createContext, useContext, type ReactNode } from 'react';
import { A11yTooltip } from '../App';
import { MetricStatusTag } from '../components/Metric';
import { metricNote, type Metric } from '../content/metrics';

interface SeqContextValue {
  /** The A11Y X-Ray is on: panels show their wiring */
  xray: boolean;
}
export const SeqContext = createContext<SeqContextValue>({ xray: false });
export const useSeq = () => useContext(SeqContext);

/** A label on a panel showing how it is wired for assistive tech; only while the X-Ray is on */
export function Wire({ children }: { children: ReactNode }) {
  const { xray } = useSeq();
  if (!xray) return null;
  return <span className="seq-wire" aria-hidden="true">{children}</span>;
}

/** X-Ray notes for the page: the shared tooltips, racked in a row above the panels (desktop only, like Classic) */
export function XrayNotes({ notes }: { notes: { title: string; description: string }[] }) {
  const { xray } = useSeq();
  if (!xray) return null;
  return (
    <div className="seq-xray-rack">
      {notes.map(note => <A11yTooltip key={note.title} title={note.title} description={note.description} position="static" />)}
    </div>
  );
}


/** Marks work on AI, machine learning, or trust in automation: a shape and a word, so it never relies on color */
export function AiMark({ silent }: { /** Inside a button whose name already says so */ silent?: boolean }) {
  return <span className="seq-ai-mark" aria-hidden={silent}><span className="seq-ai-shape" aria-hidden="true" />AI</span>;
}

/** A project's headline metric: value, status when it isn't measured, label, and how it was measured */
export function HeadlineFigure({ metric, className }: { metric: Metric; className?: string }) {
  const note = metricNote(metric);
  return (
    <p className={className}>
      <strong className="seq-display" data-status={metric.status}>{metric.value}</strong>{' '}
      <MetricStatusTag status={metric.status} className="seq-status" />{' '}
      <span>{metric.label}</span>{' '}
      {note && <span className="seq-figure-note">{note}</span>}
    </p>
  );
}
