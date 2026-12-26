// The Lab's variant registry. A variant is one way of showing the site's routes
// and content as an instrument: its own folder, exporting an app component.
//
// To add one: build it in a folder, add an entry to LAB_VARIANTS, and put its id
// in LAB_SCHEDULE under the ISO week it starts. Routing and content don't change.
import type { ComponentType } from 'react';

export interface LabVariant {
  id: string;
  /** Shown in the Lab footer */
  name: string;
  load: () => Promise<{ default: ComponentType }>;
  /** The entry file's name, which Vite keeps in its chunk names; scripts/prerender.mjs preloads it */
  chunk: string;
}

export const LAB_VARIANTS: Record<string, LabVariant> = {
  sequencer: {
    id: 'sequencer',
    name: 'Sequencer',
    load: () => import('../sequencer/SequencerApp'),
    chunk: 'SequencerApp',
  },
};

/** Which variant starts in which ISO week. A variant stays up until the next entry */
export const LAB_SCHEDULE: Record<string, string> = {
  '2026-W52': 'sequencer',
};

export const DEFAULT_VARIANT = LAB_VARIANTS.sequencer;

/** ISO 8601 week, in UTC so every visitor changes over at the same moment */
export function isoWeek(date: Date): { year: number; week: number } {
  const day = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  // An ISO week belongs to the year its Thursday falls in
  day.setUTCDate(day.getUTCDate() + 4 - (day.getUTCDay() || 7));
  const year = day.getUTCFullYear();
  const week = Math.ceil(((day.getTime() - Date.UTC(year, 0, 1)) / 86_400_000 + 1) / 7);
  return { year, week };
}

export const weekKey = ({ year, week }: { year: number; week: number }) => `${year}-W${String(week).padStart(2, '0')}`;

/** The variant for a date: a known ?variant= name wins, then the latest scheduled week that has started */
export function pickVariant(date: Date, requested?: string | null): LabVariant {
  const preview = requested?.toLowerCase();
  if (preview && Object.hasOwn(LAB_VARIANTS, preview)) return LAB_VARIANTS[preview];
  const now = weekKey(isoWeek(date));
  // Zero-padded keys sort as text in date order
  const started = Object.keys(LAB_SCHEDULE).filter(week => week <= now).sort().pop();
  return (started && LAB_VARIANTS[LAB_SCHEDULE[started]]) || DEFAULT_VARIANT;
}

let active: LabVariant | null = null;
/** Settled once per page load, so a preview survives moving between pages */
export function activeVariant(): LabVariant {
  if (typeof window === 'undefined') return DEFAULT_VARIANT;
  active ??= pickVariant(new Date(), new URLSearchParams(window.location.search).get('variant'));
  return active;
}
