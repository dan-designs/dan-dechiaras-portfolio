// The site has two views of the same pages: the page view (the traditional
// site) and the instrument view (the Sequencer). The choice is stored in
// localStorage and applied by the inline script in index.html before first
// paint, so a returning visitor never sees the other view flash first.
import { createContext, useContext, type ComponentType } from 'react';

export type View = 'classic' | 'sequencer';

/** localStorage key; index.html reads the same key before anything renders */
export const VIEW_KEY = 'dd-view';

/** The view the inline script in index.html chose for this page load */
export function initialView(): View {
  if (typeof document === 'undefined') return 'classic';
  return document.documentElement.dataset.view === 'sequencer' ? 'sequencer' : 'classic';
}

export function persistView(view: View) {
  document.documentElement.dataset.view = view;
  try { localStorage.setItem(VIEW_KEY, view); } catch { /* private mode: the choice lasts for this page */ }
}

interface ViewContextValue {
  view: View;
  setView: (view: View) => void;
}

export const ViewContext = createContext<ViewContextValue>({ view: 'classic', setView: () => {} });
export const useView = () => useContext(ViewContext);

// The Sequencer ships as its own chunk, so the page view's first load carries
// none of it. The server render registers it up front; the browser loads it
// before hydrating a Sequencer page, or on the first switch to it.
let sequencerApp: ComponentType | null = null;

export const registerSequencer = (app: ComponentType) => { sequencerApp = app; };
export const getSequencer = () => sequencerApp;
export const loadSequencer = () =>
  import('./sequencer/SequencerApp').then(module => {
    sequencerApp = module.default;
    return module.default;
  });

/** Set just before a switch, so the new view's toggle takes focus when it mounts */
let focusToggleOnMount = false;
export const requestToggleFocus = () => { focusToggleOnMount = true; };
export const takeToggleFocus = () => {
  const take = focusToggleOnMount;
  focusToggleOnMount = false;
  return take;
};
