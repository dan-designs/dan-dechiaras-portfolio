// Lets any page open Ask AI with a question already asked, without loading the
// panel up front: the launcher listens for this event and opens on it.

export interface AskRequest {
  /** A catalog question id; validated and answered like a tapped question */
  questionId?: string;
  /** A free-text question, for demos the catalog doesn't cover */
  question?: string;
  /** What the visitor sees as their message */
  label: string;
}

export const ASK_EVENT = 'ask-ai:ask';

export function askAI(request: AskRequest) {
  window.dispatchEvent(new CustomEvent<AskRequest>(ASK_EVENT, { detail: request }));
}

// Ask AI and Classic's settings share the bottom of the screen, so only one is
// open at a time: each says when it opens, and closes when the other does.

type FloatingPanel = 'ask' | 'settings';
const PANEL_EVENT = 'floating-panel:open';

export function announcePanel(panel: FloatingPanel) {
  window.dispatchEvent(new CustomEvent<FloatingPanel>(PANEL_EVENT, { detail: panel }));
}

/** Runs when the other panel opens. Returns the cleanup */
export function onOtherPanel(self: FloatingPanel, onOpen: () => void) {
  const listener = (e: Event) => { if ((e as CustomEvent<FloatingPanel>).detail !== self) onOpen(); };
  window.addEventListener(PANEL_EVENT, listener);
  return () => window.removeEventListener(PANEL_EVENT, listener);
}
