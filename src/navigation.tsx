// Routing primitives with no content imports, so content files can use <Link>
// without a circular import through router.tsx (which reads CASE_STUDIES).
import React, { createContext, useContext, useEffect, useState } from 'react';

/** Normalizes "/about/" and "about" to "/about"; "/" stays "/" */
export function normalizePath(pathname: string): string {
  const trimmed = pathname.replace(/\/+$/, '');
  return trimmed.startsWith('/') ? trimmed || '/' : `/${trimmed}`;
}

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
