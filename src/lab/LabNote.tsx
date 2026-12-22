import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { LAB_EXPLAINER } from '../ModeSwitch';
import { focusSwitch } from '../mode';

const NOTE_KEY = 'dd-lab-note';

function firstEntry(): boolean {
  if (typeof window === 'undefined') return false;
  try { return !localStorage.getItem(NOTE_KEY); } catch { return true; }
}

/** The first time someone enters the Lab: what it is, in one sentence. Shown on that visit only. Sits in the page, not over it */
export function LabNote() {
  const [open, setOpen] = useState(firstEntry);
  useEffect(() => {
    try { localStorage.setItem(NOTE_KEY, 'seen'); } catch { /* storage is off */ }
  }, []);
  if (!open) return null;
  const dismiss = () => {
    setOpen(false);
    focusSwitch();
  };
  return (
    <section id="lab-note" aria-label="About the Lab" className="flex items-center justify-between gap-4 bg-surface border border-line px-4 py-2 text-sm text-body print:hidden">
      <p>{LAB_EXPLAINER}</p>
      <button type="button" onClick={dismiss} aria-label="Dismiss" className="shrink-0 size-8 inline-flex items-center justify-center text-muted hover:text-ink cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
        <X size={16} aria-hidden="true" />
      </button>
    </section>
  );
}
