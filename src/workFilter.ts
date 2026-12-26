// The Work page's filter, shared by Classic and the Lab and kept while the
// visitor moves around: switching modes, or opening a case study and coming
// back, returns to the same set of projects. A page load starts at "All".
import { useSyncExternalStore } from 'react';
import { CASE_STUDIES } from './content/case-studies';
import { CATEGORIES, type CategoryId } from './content/categories';
import type { CaseStudy } from './content/types';

export type WorkFilter = CategoryId | 'all';

let filter: WorkFilter = 'all';
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};

export function setWorkFilter(next: WorkFilter) {
  filter = next;
  listeners.forEach(listener => listener());
}

export const useWorkFilter = () => useSyncExternalStore<WorkFilter>(subscribe, () => filter, () => 'all');

export const inFilter = (study: CaseStudy, active: WorkFilter) => active === 'all' || study.categories.includes(active);

export const filterCount = (active: WorkFilter) => CASE_STUDIES.filter(c => inFilter(c, active)).length;

/** "Showing 4 of 10 projects: Trust", read out whenever the filter changes */
export function filterStatus(active: WorkFilter): string {
  const total = CASE_STUDIES.length;
  if (active === 'all') return `Showing all ${total} projects`;
  return `Showing ${filterCount(active)} of ${total} projects: ${CATEGORIES.find(c => c.id === active)?.name}`;
}
