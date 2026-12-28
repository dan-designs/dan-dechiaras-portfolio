import { createRobotVoice, type SpeakHandlers, type Voice } from './engine/voice.js';

/**
 * The browser voice, plus silence(): it stops the sound part way through and says so,
 * so the engine carries on with captions alone. The engine's own cancel() tells nobody,
 * which is right for Stop but would leave a muted answer waiting for speech to end.
 */
export function createVoiceControl(): Voice & { silence(): void } {
  const voice = createRobotVoice();
  let current: SpeakHandlers | null = null;
  return {
    ...voice,
    speak(text, handlers = {}) {
      current = handlers;
      let heard = false;
      voice.speak(text, {
        ...handlers,
        onStart() { heard = true; handlers.onStart?.(); },
        onBlocked() { heard = true; handlers.onBlocked?.(); },
        onEnd() {
          current = null;
          // Some browsers end the speech at once without ever starting it
          if (!heard) handlers.onBlocked?.();
          handlers.onEnd?.();
        },
      });
    },
    cancel() { current = null; voice.cancel(); },
    silence() {
      const speaking = current;
      current = null;
      voice.cancel();
      speaking?.onBlocked?.();
      speaking?.onEnd?.();
    },
  };
}
