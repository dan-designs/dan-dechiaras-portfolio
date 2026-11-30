import React, { createContext, useContext, useEffect, useState } from 'react';
import { CASE_STUDIES } from './content/case-studies';

export type Page = 'welcome' | 'about' | 'work' | 'connect' | 'not-found';

export interface Route {
  page: Page;
  /** Set on /work/<slug> when the slug matches a case study */
  projectId: number | null;
}

/** Normalizes "/about/" and "about" to "/about"; "/" stays "/" */
export function normalizePath(pathname: string): string {
  const trimmed = pathname.replace(/\/+$/, '');
  return trimmed.startsWith('/') ? trimmed || '/' : `/${trimmed}`;
}

export function parseRoute(pathname: string): Route {
  const segments = normalizePath(pathname).split('/').filter(Boolean);
  if (segments.length === 0) return { page: 'welcome', projectId: null };
  const [first, second, ...rest] = segments;
  if (rest.length === 0 && second === undefined && (first === 'about' || first === 'work' || first === 'connect')) {
    return { page: first, projectId: null };
  }
  if (first === 'work' && second && rest.length === 0) {
    const caseStudy = CASE_STUDIES.find(c => c.slug === second);
    if (caseStudy) return { page: 'work', projectId: caseStudy.id };
  }
  return { page: 'not-found', projectId: null };
}

export const pagePath = (page: Exclude<Page, 'not-found'>) => (page === 'welcome' ? '/' : `/${page}`);
export const caseStudyPath = (slug: string) => `/work/${slug}`;

/** Every route that is prerendered to static HTML at build time */
export const PRERENDER_ROUTES: string[] = [
  '/',
  '/about',
  '/work',
  '/connect',
  ...CASE_STUDIES.map(c => caseStudyPath(c.slug)),
];

interface RouterContextValue {
  path: string;
  navigate: (href: string) => void;
}

const RouterContext = createContext<RouterContextValue>({ path: '/', navigate: () => {} });

export const useRouter = () => useContext(RouterContext);

/**
 * Holds the current path. initialPath is required when prerendering (no
 * window); in the browser it defaults to the address bar.
 */
export function Router({ initialPath, children }: { initialPath?: string, children: React.ReactNode }) {
  const [path, setPath] = useState(() => normalizePath(initialPath ?? window.location.pathname));

  useEffect(() => {
    const handlePopState = () => setPath(normalizePath(window.location.pathname));
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (href: string) => {
    const next = normalizePath(href);
    if (next === path) return;
    window.history.pushState(null, '', next);
    setPath(next);
  };

  return <RouterContext.Provider value={{ path, navigate }}>{children}</RouterContext.Provider>;
}

/**
 * A real <a href> that crawlers and "open in new tab" can follow. Plain left
 * clicks are handled in-app without a page load.
 */
export function Link({ href, onClick, target, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const { navigate } = useRouter();
  return (
    <a
      href={href}
      target={target}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || target) return;
        e.preventDefault();
        navigate(href);
      }}
      {...props}
    />
  );
}
