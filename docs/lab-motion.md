# Lab motion: patterns

Status: proposal, nothing here is built unless marked "exists".

## The rule

Every animation must be something a groovebox does, and must answer a question
the visitor has: did that register, where did it go, where am I, what is linked
to what, what changed. If it answers none of them, it is cut.

## One clock

All Lab motion runs on one tempo, 120 BPM, so separate animations feel like one
machine. Today the Lab has about a dozen unrelated durations.

| Token | Length | Used for |
|---|---|---|
| 1/16 | 125ms | press, light, toggle |
| 1/8 | 250ms | open, close, filter |
| 1/4 | 500ms | page change, a value sliding |
| 1 bar | 2000ms | a playhead sweep, played once |

These sit inside Nielsen Norman Group's 100 to 500ms range for interface
motion, apart from the sweep. Lights switch on at once and decay, like an LED.
Positions step; only values glide.

## Patterns

| # | On the machine | In the Lab | Question it answers |
|---|---|---|---|
| 1 | **Trig.** A pad lights the instant it is hit | Every control flashes on press and decays over 1/8 | Did that register? |
| 2 | **Pattern change.** The next pattern takes over in time | Opening a project: its lit step travels and becomes the case study's title block. Back reverses it. 1/4 | Where did it go? |
| 3 | **Parameter slide.** A value glides from one locked step to the next | Key metrics glide from the before figure to the after figure, once, only where the page states both | What changed? |
| 4 | **Parameter lock.** A key blinks when its step holds a lock | Steps that carry evidence blink twice when they enter view, then hold steady | Where is the proof? |
| 5 | **Mute.** A muted track goes dark but keeps its place | Filters dim lanes in place instead of removing them, so the grid never reflows | What did I filter out? |
| 6 | **Playhead.** One position, always visible | Scrolling is the transport: steps light as they are read and decay behind you. Empty steps get a faint outline and equal time | Where am I? |
| 7 | **Patch cable.** Signal runs one way, output to input | Turning on X-ray draws each cable, then sends one pulse from cause to effect | What is linked to what? |
| 8 | **Meter.** Fast rise, slow fall, peak hold | Levels rise on first view and leave a peak mark | How big is it? |
| 9 | **Fill.** Hold a key for a variation, release to return | Hold Fill to light the extra steps in sequence across the bar; release and they drop out | What else is here? |
| 10 | **Power.** Boot and shutdown | Exists: the logo boot (1.35s) and the power-down (about 0.25s) | Which mode am I in? |

## The three to build first

1. **Pattern change (2).** The biggest gain. Pages currently swap with no link
   between the step you pressed and the page you got.
2. **Scroll as transport (6).** The playhead exists; the light and decay make
   reading feel like playing.
3. **Mute (5).** Arrives with the Checkpoint 5 filters, so it costs little.

## Limits

- Navigation never waits for an animation, and any input skips it.
- One moving thing at a time. The playhead wins.
- Only transform and opacity move.
- Reduced motion: no travel, sweeps or blinks. The end state shows at once, and
  every meaning is also carried by text or position.
- Nothing in the Lab that starts on its own runs past five seconds (WCAG 2.2.2).
  The playhead pulse, the selected step pulse and the 404 flicker all stop by
  then. The shared Ask AI button's glow is Dan's deliberate exception; it is
  still for anyone who prefers reduced motion.
- Numbers keep their qualifiers while they move. No counting up from zero, which
  would show figures that were never true.

## What the research says

- Animated transitions help people track objects between views, and staging a
  complex one into steps helps more. Animating between unrelated objects invents
  a false link, so pattern 2 only joins a step to its own project.
  ([Heer and Robertson, 2007](https://idl.uw.edu/papers/animated-transitions))
- Motion earns its place as brief feedback, state change and navigation cue, and
  is more often too long than too short.
  ([NN/g on duration](https://nngroup.com/articles/animation-duration),
  [NN/g on purpose](https://www.nngroup.com/articles/animation-purpose-ux/))
- Elektron's Syntakt separates note trigs (red) from lock trigs (yellow), and
  locked steps blink.
  ([Syntakt manual](https://cdn.www.elektron.se/media/downloads/syntakt/Syntakt_User_Manual_ENG_OS1.20_221123.pdf))
- Slides move a value between two locked steps, and Fill is a temporary variation
  held or latched during playback.
  ([Elektronauts](https://www.elektronauts.com/t/help-me-understand-slide-trig/16697),
  [Cycles manual](https://manualslib.com/manual/1790470/Elektron-Cycles.html?page=32))
- The OP-1 uses color to tie an on-screen object to the knob that moves it.
  ([Sound On Sound](https://www.soundonsound.com/reviews/teenage-engineering-op1))
- Moving content that starts by itself, lasts over five seconds and sits beside
  other content needs a way to stop it.
  ([W3C](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide))

Read as search summaries, not cover to cover. Patterns 5, 7 and 8 and the timing
of pattern changes come from general knowledge of the hardware. Browser support
for view transitions looks broad; sources disagree on scroll-driven animation in
Firefox, so pattern 6 would keep the current script.
