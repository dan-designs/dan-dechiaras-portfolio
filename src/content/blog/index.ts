/// <reference types="vite/client" />

export interface BlogPost {
  /** URL segment, from the file name: content/blog/<slug>.md -> /blog/<slug> */
  slug: string;
  title: string;
  /** YYYY-MM-DD */
  date: string;
  description: string;
  /** Rendered at build time by the markdown-posts plugin in vite.config.ts */
  html: string;
  /** Byline; defaults to the site owner */
  author: string;
  /** Topics for the blog index filters; from a comma-separated `tags` frontmatter field */
  tags: string[];
  /** Optional header photo, served from its host's image CDN */
  image?: { src: string; alt: string; credit?: string; creditUrl?: string };
}

interface MarkdownModule {
  frontmatter: {
    title: string; date: string; description: string; author?: string; tags?: string;
    image?: string; imageAlt?: string; imageCredit?: string; imageCreditUrl?: string;
  };
  html: string;
}

const modules = import.meta.glob<MarkdownModule>('/content/blog/*.md', { eager: true, import: 'default' });

/** Every post in content/blog, newest first */
export const BLOG_POSTS: BlogPost[] = Object.entries(modules)
  .map(([file, { frontmatter, html }]) => ({
    slug: file.split('/').pop()!.replace(/\.md$/, ''),
    title: frontmatter.title,
    date: frontmatter.date,
    description: frontmatter.description,
    html,
    author: frontmatter.author || 'Dan Dechiara',
    tags: (frontmatter.tags || '').split(',').map(tag => tag.trim()).filter(Boolean),
    image: frontmatter.image
      ? { src: frontmatter.image, alt: frontmatter.imageAlt || '', credit: frontmatter.imageCredit, creditUrl: frontmatter.imageCreditUrl }
      : undefined,
  }))
  .sort((a, b) => b.date.localeCompare(a.date));

/** "2026-11-30" -> "Nov 30, 2026", fixed to UTC so prerendered HTML matches hydration */
export const formatPostDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

/** Unsplash (imgix) delivery: AVIF/WebP via auto=format, cropped to the requested width */
const UNSPLASH_WIDTHS = [480, 640, 828, 1080, 1280, 1600, 1920];
export const postImageUrl = (src: string, width: number, height?: number) =>
  `${src}?auto=format&fit=crop&q=75&w=${width}${height ? `&h=${height}` : ''}`;
export const postImageSrcSet = (src: string, aspect: number) =>
  UNSPLASH_WIDTHS.map(w => `${postImageUrl(src, w, Math.round(w / aspect))} ${w}w`).join(', ');
