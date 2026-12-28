/* Free robotic voice. Uses the speech engine built into the visitor's browser,
   so there is no API, no key and no cost. Which voices exist depends on the device. */
const PREFERRED = ['Daniel', 'Google UK English Male', 'Alex', 'Fred', 'Rishi', 'Microsoft Guy', 'Microsoft David', 'Google US English'];
const KEY = 'aidan-voice';
const store = { get() { try { return localStorage.getItem(KEY); } catch { return null; } }, set(v) { try { localStorage.setItem(KEY, v); } catch {} } };

export function createRobotVoice({ pitch = 0.7, rate = 0.98, lang = 'en-US' } = {}) {
  const synth = globalThis.speechSynthesis;
  let chosen = store.get(), token = 0, unlocked = false, active = false;
  let held = null; // Chrome can drop an utterance, and its end event, if nothing references it
  const english = () => (synth ? synth.getVoices().filter(v => v.lang.replace('_', '-').startsWith('en')) : []);
  const pick = () => {
    const list = english();
    return list.find(v => v.name === chosen) || PREFERRED.map(n => list.find(v => v.name.startsWith(n))).find(Boolean) || list[0] || null;
  };
  return {
    supported: !!synth,
    voices: () => english().map(v => v.name),
    current: () => pick()?.name ?? null,
    choose(name) { chosen = name; store.set(name); },
    /* Voices arrive late in most browsers, so this may call back more than once. */
    onVoices(fn) { synth?.addEventListener?.('voiceschanged', fn); fn(); },
    /* Call inside the click or Enter handler, before any await. Safari needs it. */
    unlock() {
      if (!synth || unlocked) return;
      unlocked = true;
      const u = new SpeechSynthesisUtterance('.');
      u.volume = 0;
      synth.speak(u);
    },
    /* onEnd always fires once unless cancelled. onBlocked fires if no sound has started after 2.5 s. */
    speak(text, { onStart, onWord, onEnd, onBlocked } = {}) {
      if (!synth) { onBlocked?.(); return onEnd?.(); }
      const mine = ++token, u = new SpeechSynthesisUtterance(text), v = pick();
      if (v) u.voice = v;
      u.lang = v?.lang || lang; u.pitch = pitch; u.rate = rate;
      let started = false, ended = false;
      const end = () => { if (mine !== token || ended) return; ended = true; active = false; held = null; onEnd?.(); };
      u.onstart = () => { if (mine === token) { started = true; onStart?.(); } };
      u.onboundary = e => { if (mine === token && e.name !== 'sentence') onWord?.(e.charIndex); };
      u.onend = u.onerror = end;
      held = u; active = true;
      const busy = synth.speaking || synth.pending;
      if (busy) synth.cancel();
      const start = () => { if (mine === token) { synth.resume(); synth.speak(u); } };
      busy ? setTimeout(start, 80) : start(); // speaking right after cancel is ignored by some browsers
      setTimeout(() => { if (mine === token && !started && !ended) { synth.cancel(); onBlocked?.(); end(); } }, 2500);
    },
    /* Only cancels real speech, so it never swallows the unlock above. */
    cancel() { token++; if (active) { active = false; held = null; synth?.cancel(); } },
  };
}
