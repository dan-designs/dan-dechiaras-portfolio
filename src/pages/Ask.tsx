import { lazy, Suspense, useEffect, useState } from 'react';

const AskPanel = lazy(() => import('../ask/AskPanel'));

const COLUMN = 'max-w-3xl mx-auto w-full';

/** /ask: the assistant on its own page, plus a plain note on how it works */
export function AskPage() {
  // The panel is lazy, so the prerender shows the placeholder and the browser
  // swaps the panel in after load; rendering it during hydration logs React #419
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const placeholder = <div className="min-h-[560px] border border-[#262626] rounded-2xl bg-[#0C0D00]" />;

  return (
    <div className={`${COLUMN} py-12 md:py-20 flex flex-col gap-10`}>
      <header className="flex flex-col gap-4">
        <h1 className="heading-1 text-[#f5f5f5]">Ask AI about Dan</h1>
        <p className="label-sm text-[#a3a3a3]">Powered by Claude</p>
        <p className="body-lg text-[#d4d4d4]">
          Questions about Dan's work, experience, and approach, answered from this site with sources you can check.
        </p>
      </header>

      {mounted ? (
        <Suspense fallback={placeholder}>
          <AskPanel mode="page" />
        </Suspense>
      ) : placeholder}

      <section aria-labelledby="ask-how" className="flex flex-col gap-4 body-base text-[#d4d4d4]">
        <h2 id="ask-how" className="heading-4 text-[#f5f5f5]">How this works</h2>
        <p>
          Short version: a general AI model, Claude, reads this site and answers from it. Nothing was trained on Dan's data. What makes it reliable is the set of sources it's given, the rules it follows, and the tests it has to pass.
        </p>

        <h3 className="heading-5 text-[#f5f5f5] mt-4">What it knows</h3>
        <p>
          The same pages you can read here, split into about 100 sections, plus a few short notes Dan wrote and approved, like what roles he's looking for and how this assistant was built. That's everything. It doesn't search the web, and it has no access to email, files, or anything Dan hasn't published.
        </p>

        <h3 className="heading-5 text-[#f5f5f5] mt-4">How an answer is made</h3>
        <p>
          When you ask something, the server sends your question to Claude Haiku 5.5 from Anthropic along with every section of the site. The site content is cached, so each question adds only a little new text and most answers arrive in under two seconds. Claude writes the answer and marks which sections it used. Before anything reaches you, the server checks that each cited section really exists and drops any that don't, so every numbered source links to a real place on this site.
        </p>

        <h3 className="heading-5 text-[#f5f5f5] mt-4">How it was built</h3>
        <p>
          There's no custom machine learning model behind this. Instead of training one, Dan wrote a set of instructions (answer only from the sources, cite them, keep a metric's qualifier with the number, talk about Dan rather than as him) and a list of curated questions grouped by who's asking. The model reads the instructions and sources fresh on every question.
        </p>
        <p>
          The real work went into testing. A suite of 70 cases covers every curated question, plus questions built on false premises, off-limits topics, and attempts to talk it out of its rules. A second Claude model grades each answer against a written rubric. The first run passed 84%; tightening the length and citation rules brought it to the high 90s. The suite runs again whenever the assistant or the site's content changes.
        </p>

        <h3 className="heading-5 text-[#f5f5f5] mt-4">What it won't do</h3>
        <p>
          It won't discuss compensation, personal life, health, or anything Dan hasn't made public, and it won't make up facts to fill a gap. If the site doesn't cover something, it says so and points you to Dan. It answers about Dan, never as him.
        </p>

        <h3 className="heading-5 text-[#f5f5f5] mt-4">Privacy</h3>
        <p>
          Conversations are logged anonymously to improve answers: the question, the page it was asked from, the sources cited, and timing. No IP addresses are stored. Your conversation stays in this browser tab and clears when you close it.
        </p>
        <p>
          Answers are AI-generated and can be wrong, so the sources are there to check. For anything important, email Dan at{' '}
          <a href="mailto:danpdech@gmail.com" className="text-accent underline underline-offset-2">danpdech@gmail.com</a>.
        </p>
      </section>
    </div>
  );
}
