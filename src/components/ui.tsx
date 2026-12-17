import type React from 'react';
import { Link } from '../router';

/** Press feedback shared by the site's links and buttons: a slight lift on hover, a settle on click */
export const PRESS = 'transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]';

/** The default keyboard focus ring for links and buttons */
export const FOCUS_RING = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';

/** Heavier ring for the large filled and outlined buttons */
const BUTTON_FOCUS_RING = 'focus-visible:ring-4 focus-visible:ring-accent/50 focus-visible:outline-none';

const BUTTON_VARIANTS = {
  primary: `inline-flex items-center gap-2 bg-accent text-canvas border-2 border-transparent px-6 py-3 font-semibold hover:bg-accent-dark ${PRESS} ${BUTTON_FOCUS_RING} rounded-sm`,
  outline: `inline-flex items-center gap-2 border-2 border-accent bg-transparent px-6 py-3 font-semibold hover:bg-accent/10 ${PRESS} ${BUTTON_FOCUS_RING} rounded-sm`,
};

type ButtonProps = { variant: keyof typeof BUTTON_VARIANTS; children: React.ReactNode } & (
  | ({ href: string } & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'className'>)
  | ({ href?: undefined } & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'className'>)
);

/** A filled or outlined call to action. With href it routes like Link; without, it is a button */
export function Button({ variant, ...props }: ButtonProps) {
  const className = BUTTON_VARIANTS[variant];
  if (props.href !== undefined) return <Link {...(props as React.ComponentProps<typeof Link>)} className={className} />;
  return <button {...(props as React.ButtonHTMLAttributes<HTMLButtonElement>)} className={className} />;
}

const TEXT_LINK_VARIANTS = {
  /** Mono accent links such as "View all work" */
  accent: `text-accent hover:text-accent-dark font-mono text-sm font-bold flex items-center gap-1 ${PRESS} ${FOCUS_RING} rounded-sm p-1`,
  /** Muted links in the footer site map */
  muted: `inline-block text-muted hover:text-accent ${PRESS} ${FOCUS_RING} rounded-sm`,
  /** "Back to" links at the top of a case study or post; pass flex or inline-flex */
  back: `items-center gap-2 text-muted hover:text-accent font-mono text-sm mb-8 ${PRESS} ${FOCUS_RING} rounded-sm px-2 py-1 -ml-2`,
  /** Card titles whose ::before stretches the link over the whole card */
  card: `inline-block text-left hover:text-accent ${PRESS} focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm before:absolute before:inset-0 cursor-pointer`,
};

type TextLinkProps = Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'className'> & {
  href: string;
  variant: keyof typeof TEXT_LINK_VARIANTS;
  /** Extra classes, added after the variant's own (before them for back, where className is the display class) */
  className?: string;
  /** A plain anchor that skips client-side routing: a static file or another site */
  native?: boolean;
};

/** A text link in one of the site's recurring styles. Routes through Link unless native */
export function TextLink({ variant, className, native, ...props }: TextLinkProps) {
  const base = TEXT_LINK_VARIANTS[variant];
  const classes = !className ? base : variant === 'back' ? `${className} ${base}` : `${base} ${className}`;
  return native ? <a {...props} className={classes} /> : <Link {...props} className={classes} />;
}
