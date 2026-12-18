import { createContext, useContext, type ReactNode } from 'react';
import { A11yTooltip } from '../App';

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

/** X-Ray notes for the page: the shared tooltips, racked in a row above the panels (desktop only, like the page view) */
export function XrayNotes({ notes }: { notes: { title: string; description: string }[] }) {
  const { xray } = useSeq();
  if (!xray) return null;
  return (
    <div className="seq-xray-rack">
      {notes.map(note => <A11yTooltip key={note.title} title={note.title} description={note.description} position="static" />)}
    </div>
  );
}

