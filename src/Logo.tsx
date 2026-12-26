import type { CSSProperties } from 'react';
import { Link, pagePath } from './router';
import { DISPLAY_TITLE } from './content/home';
import { useMediaQuery } from './App';

const SHORT = 'Dan D';
const REST = 'echiara';

/**
 * The header's name and title. On hover or keyboard focus the slash is a playhead:
 * it runs once across the name from the left and each letter lights as it passes
 * (.logo in index.css). The title and the layout never move. Screen readers get
 * the link's label, once, as plain text. Below lg the name is cut to "Dan D", so the
 * label starts with those words too: voice control users say what they see.
 */
export function Logo() {
  const isShort = useMediaQuery('(max-width: 1023.98px)');
  const letter = (char: string, i: number) => <span key={i} style={{ '--i': i } as CSSProperties}>{char}</span>;
  return (
    <Link
      href={pagePath('welcome')}
      aria-label={isShort ? `${SHORT}, ${DISPLAY_TITLE} - Dan Dechiara, Home` : `Dan Dechiara, ${DISPLAY_TITLE} - Home`}
      className="logo relative z-10 whitespace-nowrap font-bold tracking-tight text-sm min-[390px]:text-base md:text-lg lg:text-base xl:text-xl rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-canvas notranslate"
    >
      <span aria-hidden="true">
        <span className="logo-name">
          {[...SHORT].map(letter)}
          <span className="hidden lg:inline">{[...REST].map((char, i) => letter(char, SHORT.length + i))}</span>{' '}
          <span className="logo-head"><span className="logo-slash">/</span></span>
        </span>{' '}
        <span className="text-accent">{DISPLAY_TITLE}</span>
      </span>
    </Link>
  );
}
