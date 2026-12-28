# Aidan design map

What Aidan needs, and which part of the live site supplies it. Read from commit `196a18f`, live on December 27, 2026.

The site is dark only. It has two modes, Classic and the Lab, and the Lab restyles shared components by giving the same tokens new values. Aidan is one page for both: built from tokens, it takes on whichever mode the visitor is in.

| Aidan needs | Existing token or component | Notes |
| --- | --- | --- |
| Page background | `bg-canvas` | |
| Text, secondary text | `text-ink`, `text-body`, `text-muted` | |
| Sand `ink` | `--color-ink` | Read at runtime, passed as RGB from 0 to 1 |
| Sand `think` | `--color-accent` | |
| Sand `answer` | `--color-accent-dark` | See gap 1 |
| `isDark` | Always `true` | The site has no light theme |
| Fonts | `font-sans`, `font-mono` | |
| Title | `heading-4` | "Ai" set apart with `text-accent`, hidden from screen readers beside the plain name |
| Caption | `body-lg`, `text-ink` | |
| State name, Alpha label | `label-base`, `text-muted` | These force capitals, so the name never goes in them |
| Chat input and Send | The Ask AI input and send button (`AskPanel.tsx`) | Same classes |
| Suggested questions | The Ask AI question chip (`AskPanel.tsx`) | |
| Close | Ghost button: `text-muted`, `hover:text-ink`, `rounded-lg`, no border or fill at rest | `X` icon from lucide. See gap 2 |
| Stop, mute, pause | The same icon button style as the video play and pause control | Icons from lucide |
| Voice picker | Native `select` with the Ask AI input's classes | See gap 3 |
| Backing behind text and controls | `bg-surface`, `border-line`, `rounded-xl` | Keeps contrast over moving grains |
| Links under the caption | The Ask AI source link | |
| Focus | `FOCUS_RING` from `components/ui.tsx` | |
| Entry link in Ask AI | `TextLink`, accent variant | |
| Entry on Connect, Classic | `LinkTreeButton` styling | Opens in place, not in a new tab |
| Entry on Connect, the Lab | `seq-jack` | |
| Errors | The Ask AI error copy (`ERROR_COPY`) | |

## Gaps

1. **One accent.** The other bright colors (`--color-cat-*`) mark work categories and may not mean a state. Thinking uses the accent and answering its darker partner. They are close, so the caption always names the state.
2. **No ghost button component.** `Button` has `primary` and `outline` only. The nearest existing style is Ask AI's own close button.
3. **No select component.** The nearest existing style is the Ask AI input.

Aidan's own colors live in `LIKENESS` in the engine. They are the one exception, and appear nowhere else.
