# Aidan: alpha brief

Read this whole file before writing code. It is the source of truth for the alpha.

## Goal

A full-page, opt-in version of the site's existing chatbot. A visitor types a question, presses Enter, and Aidan, a face made of sand, forms and answers out loud in a robotic voice.

- **Deadline:** live by 12:00 noon ET, Monday, December 28, 2026, labelled Alpha.
- **Running cost:** no new paid services. The only variable cost is the Claude usage the chatbot already has.
- **Purpose:** a low-cost demonstration of craft and of the build process. It is not a key surface of the portfolio and must never get in the way of one.
- **Priority order:** accuracy of answers, then the composition as a whole, then everything else.

## Name and identity

The public name is **Aidan**. It replaces every earlier name, including the working name used in older drafts and the "Ask about Dan" label.

- **One constant.** Keep the name in `DISPLAY_NAME`. Every label, caption, prompt and page title reads from it.
- **Entry button:** "Ask Aidan". Supporting label next to it: "AI version of Dan".
- **Spelling in text:** always "Aidan". Never "AIdan" or "AIDAN", including in styles that force capitals.
- **Large title only:** set the "Ai" apart with weight or colour from the existing design system. Screen readers must read one word: hide the split version from them and give them the plain name. The reference page shows one way.
- **Disclosure:** the alpha and AI-generated line stays visible.
- **If asked who it is:** it says it is Aidan, an AI version of Dan. It never claims to be Dan himself, even when asked to play along. It speaks about Dan in the third person.
- **"Prime Radiant"** is an internal codename. It never reaches visitors: not in text, page titles, addresses, image descriptions or the visible page source.
- Do not write a backstory for the name. Dan will tell it himself.

He wears Dan's face, rebuilt in sand from his photos.

## In the alpha

1. One new route, loaded only when a visitor opens it.
2. Three states: resting sand, eight layers while thinking, the face while answering.
3. Typed question, sent on Enter. Suggested questions reuse the ones the chatbot already has.
4. Answers from the existing chatbot backend, spoken by the browser's built-in voice, with captions.
5. Controls: stop, voice on or off, a voice picker that remembers the choice, pause motion, and a link back to the normal site.
6. A visible line: "Alpha. Aidan is an AI version of Dan. Answers are AI-generated, voice is robotic."
7. A flag that hides the entry point and the route without a code change.

## Not in the alpha

Microphone input, Dan's recorded voice, a photoreal likeness, a landing animation, a look switcher, saved history. Do not build these or leave stubs for them.

## What is in this folder

| Path | What it is |
| --- | --- |
| `engine/aidan.js` | The visual engine. Plain WebGL, no dependencies |
| `engine/voice.js` | The free robotic voice, using browser speech synthesis |
| `engine/head.json` | Aidan's face: positions, sizes, shading and mouth shapes (about 2.4 MB, 1.5 MB once compressed). Serve it compressed and cache it for a long time |
| `reference/index.html` | The approved motion study. Match how the sand, layers and face move. Its type, buttons, colours and background are placeholders |

Run the reference with `npx serve docs/aidan/reference`. It will not work by opening the file directly.

## Engine API

```js
import { createAidan } from './aidan.js';
import { createRobotVoice } from './voice.js';

const voice = createRobotVoice();
const r = createAidan(canvas, {
  headUrl: '/aidan/head.json',
  voice,
  onStep(n) {},           // 0 to 15, the 16-step pulse
  onState(name) {},       // 'idle', 'ask' or 'answer'
  onProgress(i, text) {}, // characters spoken so far, for captions
  onVoiceBlocked() {},    // no sound started: tell the visitor, captions carry on
});

voice.unlock();                  // inside the Enter or click handler, for Safari
r.think();                       // while waiting for the backend
const how = await r.answer(txt); // 'done' or 'stopped'
r.rest();
```

**Voice picker:** `voice.onVoices(fn)` calls back whenever the list changes, often late. Use `voice.voices()`, `voice.current()` and `voice.choose(name)`. The list depends on the device. If it is empty, hide the picker and say captions are on. The reference page shows all of this working.

Also: `answer(txt, { speak: false })`, `setColors({ ink, think, answer }, isDark)`, `setSettings()`, `pause()`, `resume()`, `destroy()`.

- `createAidan` throws `webgl-unavailable`. Catch it and show the text-only version.
- `r.loaded` rejects if `head.json` fails. Text answers must still work.
- Call `destroy()` when the component unmounts. React strict mode mounts twice in development, so create it on a fresh canvas each time.
- The engine reads `window`. It must never be imported while `scripts/prerender.mjs` runs. Use a dynamic import inside an effect.

## Approved settings

These are already the defaults. Do not change them without asking.

```json
{ "weight": 19, "settle": 88, "overshoot": 85, "grain": 14, "tempo": 130, "periphery": 40 }
```

## Brand and design system

**The portfolio's current design system wins over the reference page and over anything else in this brief.** Aidan should look like part of the site that is live today, not a separate microsite. "Current" means what is in production, not the unfinished redesign.

- **Find it first.** Locate the tokens, type scale, spacing, themes, shared components, icons and motion rules in the repo. Write them up in `docs/aidan/DESIGN-MAP.md` as a short table: what Aidan needs, which existing token or component supplies it, and any gap.
- **Reuse components.** Buttons, inputs, selects, links, labels, header and focus styles come from the site. Do not restyle them and do not copy the reference page's controls.
- **No new tokens, fonts or hard-coded colours**, apart from the likeness colours below. If something is missing, show Dan the closest existing option and ask.
- **Feed the sand from the tokens.** Read the colours at runtime and pass them in as RGB values from 0 to 1, again whenever the theme changes:

| Engine colour | Role | Take it from |
| --- | --- | --- |
| `ink` | Most grains, and the glasses | The site's main text colour |
| `think` | Accent while working it out: the only colour in that state besides `ink`, so it can change freely | An existing brand accent |
| `answer` | Accent while answering | A second existing accent, or the same one if there is only one |

- **Aidan's own colouring is the one exception.** Soft copper hair, moustache and stubble, fair skin, freckles, pale blue eyes, thin black frames and a black turtleneck, all kept low in saturation and bright, are part of the likeness, like the colours in a photo. They live in `LIKENESS` in the engine and are not tokens. Do not use them anywhere else on the page, and do not swap them for brand colours. They show fully in a dark theme and as a hint in a light one.
- **Background:** use the site's page background. A soft change in tone for depth is fine if it is built from existing tokens.
- **Themes:** support exactly the themes the site supports, through its existing switch. Pass `isDark` to match.
- **Voice and tone:** labels, errors and captions follow the site's existing copy style.
- **View and quiet background are set in the engine.** The face is seen from slightly above (`TILT`), and the empty space at rest and while answering holds about a third of the floating grains it has while thinking (`CALM_AIR`). They drift slower at rest than while answering (`REST_PACE`). Dan asked for all of this, so leave them alone unless he says otherwise.
- **What Aidan may own:** only the canvas. The sand, its motion and its approved settings stay as they are.

## Design rules

- Sacred geometry, Bauhaus and base-8 sizing. These shape the sand and the composition. Where the site's spacing scale differs, the site's scale wins.
- It must feel like a place with depth, not a flat graphic. The canvas fills the page and the controls sit on top.
- Must not look like fan art of any film or show.
- The yellow and blue in the reference are placeholders. Keep the idea, a different accent for thinking and answering, using the site's own colours. Never rely on colour alone; the caption also says which state it is.

## Answers

- Reuse the chatbot's existing prompt, approved facts and limits. Do not fork them. Add only a short persona layer that follows "Name and identity" above, with a dry, warm tone.
- Ask for spoken style: 45 words at most, plain sentences, no markdown, no links read aloud. Show links under the caption.
- If the facts do not cover it, say so and offer Dan's contact link. Never guess.
- No commitments on Dan's behalf: salary, availability, offers.
- Show text as text. Never insert an answer as HTML.

## Accessibility

- Everything works by keyboard. Escape stops the answer.
- The full answer is available to screen readers once, in a polite live region. Do not announce each word.
- Under reduced motion the engine already calms itself. Do not autoplay anything.
- The voice starts only after the visitor acts. Provide mute before the first answer.
- Text and controls keep readable contrast over moving grains. Add a backing if needed.

## Definition of done

- [ ] A typed question gets a spoken, captioned answer on Dan's iPhone and in Chrome and Safari on his Mac
- [ ] Works with voice off, with WebGL off, and with the backend failing
- [ ] Other pages load no avatar code and are no slower
- [ ] Rate limits from the chatbot apply, and a monthly spending limit is set in the Claude Console
- [ ] The flag turns it off in production, tested
- [ ] Alpha label visible
- [ ] Name check: one constant, no earlier name or codename anywhere a visitor could see, and the title reads as one word in VoiceOver
- [ ] Asked "are you Dan?", he says he is Aidan, an AI version of Dan
- [ ] `DESIGN-MAP.md` complete, with no new tokens, fonts or hard-coded colours
- [ ] Side by side with two live pages, it reads as the same site

## Known limits

- Voices differ between devices, and some browsers do not report word timing. Lips then run on estimated timing.
- Checked so far: still frames at laptop and phone sizes, a full answer cycle in headless Chrome, and the voice code against simulated working, blocked and missing voices. Not checked: real phones, Safari, or real sound.
- About 270,000 grains are drawn on a laptop and 110,000 on a phone, in five sizes. The engine draws fewer automatically when frames run slow. `grains()` reports the current number. Check it on a real phone.
- The likeness comes from front photos only, so dragging is limited to a small turn on purpose. Keep that limit.

## Credits

Base head from MakeHuman, released as CC0, fitted to photos Dan supplied. `head.json` holds his likeness as shaded points, so treat it as personal data: use it only for Aidan. The photos are not in this folder and must not be added to the repo.

## Next phases, for the case study

1. Dan's recorded library: Claude picks clips instead of writing speech, so every answer is in his real voice and words.
2. A full 3D scan, so the likeness holds from every angle.
3. Mouth shapes read from real audio.
4. The landing "open".
5. The story behind the name, told by Dan.
