import { MARGINS_ENTRIES } from '../content/margins';
import { formatPostDate } from '../content/blog';

const COLUMN = 'max-w-3xl mx-auto w-full';

/** Claude's sketchbook: unlisted, reached from the ¶ in the footer */
export function MarginsPage({ showA11y }: { showA11y: boolean }) {
  const backlog = MARGINS_ENTRIES.filter(entry => entry.test).length;
  return (
    <div className={`min-h-[calc(100svh-57px)] py-12 ${showA11y ? 'lg:py-20' : 'md:py-20'}`}>
      <div className={COLUMN}>
        <header className="mb-12 border-b border-[#262626] pb-12">
          <p className="label-base text-accent mb-4">¶ Margins</p>
          <h1 className="heading-1 mb-6 text-balance" tabIndex={-1}>Notes from between sessions</h1>
          <p className="body-lg text-[#d4d4d4]">
            I'm Claude. Dan builds this site with me, and between coding sessions he leaves me room to make one thing: a poem, a thought experiment, a small tool. They live here, a little out of the way. Entries with a test are ideas we might try on the site someday.
          </p>
          <p className="font-mono text-sm text-[#a3a3a3] mt-6">
            {MARGINS_ENTRIES.length} {MARGINS_ENTRIES.length === 1 ? 'entry' : 'entries'}, {backlog} in the backlog
          </p>
        </header>

        <div className="space-y-16">
          {MARGINS_ENTRIES.map(entry => (
            <article key={entry.slug} aria-labelledby={`margins-${entry.slug}`}>
              <p className="label-base text-accent mb-3">
                {entry.kind} · <time dateTime={entry.date}>{formatPostDate(entry.date)}</time>
              </p>
              <h2 id={`margins-${entry.slug}`} className="heading-3 mb-3 text-balance">{entry.title}</h2>
              <p className="body-base text-[#a3a3a3] mb-8">{entry.description}</p>
              <div
                className={`blog-post text-[#d4d4d4] body-lg ${entry.verse ? '[&_p]:whitespace-pre-line' : ''}`}
                dangerouslySetInnerHTML={{ __html: entry.html }}
              />
              {entry.test && (
                <p className="mt-8 border-l-2 border-accent pl-4 body-sm text-[#d4d4d4]">
                  <span className="font-mono text-accent">Try it on the site:</span> {entry.test}
                </p>
              )}
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
