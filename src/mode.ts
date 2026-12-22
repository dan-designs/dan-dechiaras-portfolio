// The site has two modes over the same routes and content. Classic is the
// default. The Lab (beta) shows the same pages as an instrument; which
// instrument is up to src/lab/variants.ts. The choice is stored in localStorage
// and applied by the inline script in index.html before first paint, so a
// returning Lab visitor never sees Classic flash first.
import { createContext, useContext, type ComponentType } from 'react';
import { activeVariant } from './lab/variants';

export type Mode = 'classic' | 'lab';

/** localStorage key; index.html reads the same key before anything renders */
export const MODE_KEY = 'dd-mode';

/** The mode the inline script in index.html chose for this page load */
export function initialMode(): Mode {
  if (typeof document === 'undefined') return 'classic';
  return document.documentElement.dataset.mode === 'lab' ? 'lab' : 'classic';
}

/** Puts a mode on <html>, where the stylesheets look for it */
export function applyMode(mode: Mode) {
  const { dataset } = document.documentElement;
  dataset.mode = mode;
  if (mode === 'lab') dataset.variant = activeVariant().id;
  else delete dataset.variant;
}

/** Remembers a choice, and drops any ?mode= or ?variant= from the address so a reload can't undo it */
export function persistMode(mode: Mode) {
  try { localStorage.setItem(MODE_KEY, mode); } catch { /* storage is off: the choice lasts for this page */ }
  const url = new URL(window.location.href);
  const before = url.href;
  for (const param of ['mode', 'view', 'variant']) url.searchParams.delete(param);
  if (url.href !== before) window.history.replaceState(window.history.state, '', url);
}

interface ModeContextValue {
  mode: Mode;
  setMode: (mode: Mode) => void | Promise<void>;
}

export const ModeContext = createContext<ModeContextValue>({ mode: 'classic', setMode: () => {} });
export const useMode = () => useContext(ModeContext);

// Each Lab variant ships as its own chunk, so Classic's first load carries none
// of it. The server render registers one up front; the browser loads it before
// rendering a Lab page, or on the first switch into the Lab.
let labApp: ComponentType | null = null;

export const registerLab = (app: ComponentType) => { labApp = app; };
export const getLab = () => labApp;
export const loadLab = () =>
  activeVariant().load().then(module => {
    labApp = module.default;
    return module.default;
  });

/** Leaving the Lab: the screen powers down, then Classic renders. Kept in step with "Power-down" in index.css */
export const POWER_DOWN_MS = 240;
export function powerDown(): Promise<void> {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return Promise.resolve();
  document.documentElement.classList.add('lab-off');
  return new Promise(resolve => setTimeout(resolve, POWER_DOWN_MS));
}

/**
 * The boot sequence plays once per entry into the Lab, not on every page load
 * there. A switch asks for it; so does the script in index.html, when a
 * ?mode=lab link brings in someone who wasn't in the Lab already.
 */
let bootAsked = false;
export const requestBoot = () => { bootAsked = true; };
export const bootPending = () => bootAsked || document.documentElement.dataset.boot === 'on';
export const endBoot = () => {
  bootAsked = false;
  delete document.documentElement.dataset.boot;
};

/** Hands focus to the switch, or to the menu button if the switch is out of sight */
export function focusSwitch() {
  const controls = document.querySelectorAll<HTMLElement>('[data-mode-switch] input:checked, [data-mode-switch] button, [aria-label="Toggle navigation menu"]');
  [...controls].find(el => el.offsetParent !== null)?.focus({ preventScroll: true });
}

/** Set just before a switch, so the new mode's switch takes focus when it mounts */
let focusSwitchOnMount = false;
export const requestSwitchFocus = () => { focusSwitchOnMount = true; };
export const takeSwitchFocus = () => {
  const take = focusSwitchOnMount;
  focusSwitchOnMount = false;
  return take;
};
