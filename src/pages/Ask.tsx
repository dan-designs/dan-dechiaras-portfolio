import { lazy, Suspense } from 'react';

const AskPanel = lazy(() => import('../ask/AskPanel'));

const COLUMN = 'max-w-3xl mx-auto w-full';

/** /ask: the assistant on its own page, plus a plain note on how it works */
export function AskPage() {
  return (
    <div className={`${COLUMN} py-12 md:py-20 flex flex-col gap-10`}>
      <header className="flex flex-col gap-4">
        <h1 className="heading-1 text-[#f5f5f5]">Ask about Dan</h1>
        <p className="body-lg text-[#d4d4d4]">
          Questions about Dan's work, experience, and approach, answered from this site with sources you can check.
        </p>
      </header>

      <Suspense fallback={<div className="min-h-[560px] border border-[#262626] rounded-2xl bg-[#0C0D00]" />}>
        <AskPanel mode="page" />
      </Suspense>

      <section aria-labelledby="ask-how" className="flex flex-col gap-4 body-base text-[#d4d4d4]">
        <h2 id="ask-how" className="heading-4 text-[#f5f5f5]">How this works</h2>
        <p>
          The assistant reads the same pages you can, plus a few short notes Dan wrote and approved, and nothing else. Every answer cites the sections it came from, and the server checks each citation before it reaches you. If the site doesn't cover something, it says so and points you to Dan.
        </p>
        <p>
          It runs on Claude Haiku 5.5 from Anthropic. It won't discuss compensation, personal life, or anything Dan hasn't published, and it answers about Dan rather than as him.
        </p>
        <p>
          Conversations are logged anonymously to improve answers: the question, the page it was asked from, the sources cited, and timing. No IP addresses are stored. Answers are AI-generated and can be wrong, so the sources are there to check. For anything important, email Dan at{' '}
          <a href="mailto:danpdech@gmail.com" className="text-accent underline underline-offset-2">danpdech@gmail.com</a>.
        </p>
      </section>
    </div>
  );
}
