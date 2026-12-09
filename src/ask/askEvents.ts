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
