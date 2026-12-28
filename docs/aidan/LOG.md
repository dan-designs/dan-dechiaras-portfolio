# Aidan build log

Newest last. Never edit earlier entries. Leave out keys, private data and employer information.

## 2026-12-26 and 27: planning, before any code in this repo

- Idea came from Dan on December 26: a talking presence for the existing chatbot.
- Dan set the constraint: running cost as close to zero as possible. This is a craft demonstration, not a key surface.
- Four motion study rounds outside this repo. Round 1 was rejected as too flat, so the thinking state became eight layers in depth.
- Dan chose a free robotic voice because there was no time to record. His recorded library is the planned upgrade.
- The first restyled face was rejected by Dan: it looked nothing like him, because it had been adjusted by eye. It was replaced by measuring 478 points on his photo and taking the shading from the photo itself.
- Dan asked for an angular jaw and rounded hexagon glasses, later made thinner and about 4% smaller to match his own.
- The dark theme was weak because pale skin turned to dots and the beard vanished. Dan's fix: use his red hair, freckles and blue eyes.
- Dan found the realistic treatment flat. Changed to about four times the grains in five sizes, with half the colour saturation and more brightness.
- Dan said the face made him look heavier and supplied a new portrait. The first photo was a close selfie, which distorts proportions, and it caught a fuller beard. The head, hair and shading were rebuilt from the new portrait, the jaw and chin made leaner, and the view set slightly from above.
- Dan asked for a black turtleneck, and for 40% less noise around the sand at rest. He approved the thinking state as it was.
- Dan found the background busy while Aidan answers. It now matches the calm background at rest.
- Dan still saw clutter. Floating grains cut by another 40% at rest and while answering, slower drift at rest, and saturation down another 35%. Final colour tuning waits until Aidan is on the live site.
- Dan found the last colour cut went too far, so half of it was given back. The turtleneck collar was refitted to hug the neck, and the drift at rest made 15% faster.
- Dan renamed the feature Aidan, with the "Ai" set apart in the title. An earlier working name was dropped before any code was written.

## 2026-12-27, 19:08: built, ready for the phone test

Commits: "Add the Aidan brief, design map and engine" and the ones after it on the `aidan` branch.

- **What changed.** A full-screen page at `/aidan`, answering through the existing chatbot's endpoint with its own instructions on top. "Talk to Aidan" is in the Ask AI panel and on Connect, in both modes. The line about how Ask AI was built moved under its disclosure. A switch, `VITE_AIDAN`, turns all of it off; without a value, Aidan is on for previews and off in production.
- **Dan decided:** the "Talk to Aidan" wording, typing only, the chat box centered at the bottom, "X Close" at the top right, publishing these files in the public repo, and letting the sand move for longer than the site's five-second rule.
- **Claude proposed:** one page for both modes, the switch, and holding the sand still with reduced motion until a question is asked.
- **What failed first.** He read Dan's email address aloud, said "13 years" instead of "13+ years", and ran a few words over the limit. All three were fixed in his instructions, with a filter as backup for the email. A browser that ends speech without starting it cut answers short; those now carry on as captions. The server's switch would have defaulted to on if the host had not named its environment; it now defaults to off.
- **Measured.** Answers from the model took 0.8 to 1.3 seconds in 28 tries. Opening and closing the page 10 times released all 10 graphics contexts. The normal chatbot's prompt, questions and sources are identical to the live site's, so its 91-case eval was not rerun.
- **Not tested.** Sound: the test browser plays none. A real phone, Safari, and a screen reader.
- **Screenshots to take now:** the sand at rest, the thinking figures, the face part way through an answer, and Ask AI with the new link.

## 2026-12-27, 19:13: final review, verdict SHIP

- Dan replied "ship" after the preview went up. His phone results were not recorded.
- **Cost.** About $0.0007 for a typical answer, and about $0.007 for the first one after a quiet spell. One visitor asking at the rate limit all day would cost about $2 to $3.
- **Private data.** No keys, photos or database addresses in the branch or the bundle. The base head is MakeHuman, CC0.
- **Other pages.** About 0.1 KB more JavaScript, compressed. The engine and the face load only on Aidan's page.
- **Names.** No internal names in anything visitors receive. The page is out of the sitemap and `llms.txt`, and marked noindex.
- **Still not tested by Claude:** sound, a real phone, Safari, a screen reader.

## 2026-12-27, 19:17: turned on

The first merge left Aidan off on the live site until `VITE_AIDAN` was set in Vercel. Dan looked for him there, found a 404, and asked for him to be turned on. He is now on by default; setting `VITE_AIDAN` to `off` and redeploying hides him.

## Entry template

Date and time, commits. What changed, in plain words. Decisions, with who proposed each. What failed or was thrown away. Real measurements only. What was not tested. Screenshots to take now.
