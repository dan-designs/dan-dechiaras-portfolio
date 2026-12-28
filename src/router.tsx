import { normalizePath } from './navigation';
import { CASE_STUDIES } from './content/case-studies';
import { BLOG_POSTS, findPost } from './content/blog';
import { AIDAN_ENABLED, AIDAN_PATH } from './aidan/config';

export type Page = 'welcome' | 'about' | 'work' | 'blog' | 'connect' | 'ask' | 'rabbit-hole' | 'resume' | 'aidan' | 'not-found';

export interface Route {
  page: Page;
  /** Set on /work/<slug> when the slug matches a case study */
  projectId: number | null;
  /** Set on /blog/<slug> when the slug matches a post */
  postSlug: string | null;
}

export function parseRoute(pathname: string): Route {
  const segments = normalizePath(pathname).split('/').filter(Boolean);
  const none = { projectId: null, postSlug: null };
  if (segments.length === 0) return { page: 'welcome', ...none };
  const [first, second, ...rest] = segments;
  if (rest.length === 0 && second === undefined && (first === 'about' || first === 'work' || first === 'blog' || first === 'connect' || first === 'ask' || first === 'rabbit-hole' || first === 'resume')) {
    return { page: first, ...none };
  }
  if (AIDAN_ENABLED && first === 'aidan' && second === undefined) return { page: 'aidan', ...none };
  if (first === 'work' && second && rest.length === 0) {
    const caseStudy = CASE_STUDIES.find(c => c.slug === second);
    if (caseStudy) return { page: 'work', ...none, projectId: caseStudy.id };
  }
  if (first === 'blog' && second && rest.length === 0) {
    const post = findPost(second);
    if (post) return { page: 'blog', ...none, postSlug: post.slug };
  }
  return { page: 'not-found', ...none };
}

export const pagePath = (page: Exclude<Page, 'not-found'>) => (page === 'welcome' ? '/' : `/${page}`);
export const caseStudyPath = (slug: string) => `/work/${slug}`;
export const blogPostPath = (slug: string) => `/blog/${slug}`;

/** Every route that is prerendered to static HTML at build time */
export const PRERENDER_ROUTES: string[] = [
  '/',
  '/about',
  '/work',
  '/connect',
  '/resume',
  '/ask',
  ...CASE_STUDIES.map(c => caseStudyPath(c.slug)),
  '/blog',
  ...BLOG_POSTS.map(p => blogPostPath(p.slug)),
];

/** Prerendered like any page, but kept out of the sitemap: the white rabbit in the footer, and Aidan while he is in alpha */
export const UNLISTED_ROUTES: string[] = ['/rabbit-hole', ...(AIDAN_ENABLED ? [AIDAN_PATH] : [])];

export { normalizePath, useRouter, Router, Link } from './navigation';
