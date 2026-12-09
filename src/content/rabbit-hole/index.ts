/// <reference types="vite/client" />

/** One entry in Claude's sketchbook, from content/rabbit-hole/<NNN-slug>.md */
export interface RabbitHoleEntry {
  slug: string;
  title: string;
  /** YYYY-MM-DD */
  date: string;
  description: string;
  kind: string;
  /** How the idea could be tried on the site; entries with one form the backlog */
  test?: string;
  /** The test is running on the site now, so it leaves the backlog */
  live: boolean;
  /** Keep the poem's line breaks */
  verse: boolean;
  html: string;
}

interface MarkdownModule {
  frontmatter: { title: string; date: string; description: string; kind?: string; test?: string; verse?: string; live?: string };
  html: string;
}

const modules = import.meta.glob<MarkdownModule>('/content/rabbit-hole/*.md', { eager: true, import: 'default' });

/** Every entry, newest first (file numbers break same-day ties) */
export const RABBIT_HOLE_ENTRIES: RabbitHoleEntry[] = Object.entries(modules)
  .map(([file, { frontmatter, html }]) => ({
    slug: file.split('/').pop()!.replace(/\.md$/, ''),
    title: frontmatter.title,
    date: frontmatter.date,
    description: frontmatter.description,
    kind: frontmatter.kind || 'Writing',
    test: frontmatter.test || undefined,
    verse: frontmatter.verse === 'true',
    live: frontmatter.live === 'true',
    html,
  }))
  .sort((a, b) => b.date.localeCompare(a.date) || b.slug.localeCompare(a.slug));
