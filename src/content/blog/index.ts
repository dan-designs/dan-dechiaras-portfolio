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
}

interface MarkdownModule {
  frontmatter: { title: string; date: string; description: string };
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
  }))
  .sort((a, b) => b.date.localeCompare(a.date));

/** "2026-11-30" -> "Nov 30, 2026", fixed to UTC so prerendered HTML matches hydration */
export const formatPostDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
