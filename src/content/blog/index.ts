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
  /** Optional header photo: an Unsplash CDN URL, or a self-hosted file under /public (path starting with /) */
  image?: { src: string; alt: string; credit?: string; creditUrl?: string; source?: string; sourceUrl?: string; license?: string; licenseUrl?: string; width?: number; height?: number };
}

interface MarkdownModule {
  frontmatter: {
    title: string; date: string; description: string; author?: string; tags?: string;
    image?: string; imageAlt?: string; imageCredit?: string; imageCreditUrl?: string;
    /** Where the photo came from (Unsplash, Pexels) and its page there; plus the self-hosted file's pixel size */
    imageSource?: string; imageSourceUrl?: string; imageWidth?: string; imageHeight?: string;
    /** The license the photo is used under, and the page that states it */
    imageLicense?: string; imageLicenseUrl?: string;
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
      ? {
          src: frontmatter.image, alt: frontmatter.imageAlt || '', credit: frontmatter.imageCredit, creditUrl: frontmatter.imageCreditUrl,
          source: frontmatter.imageSource, sourceUrl: frontmatter.imageSourceUrl,
          license: frontmatter.imageLicense, licenseUrl: frontmatter.imageLicenseUrl,
          width: frontmatter.imageWidth ? Number(frontmatter.imageWidth) : undefined,
          height: frontmatter.imageHeight ? Number(frontmatter.imageHeight) : undefined,
        }
      : undefined,
  }))
  .sort((a, b) => b.date.localeCompare(a.date));

/** "2026-11-30" -> "Nov 30, 2026", fixed to UTC so prerendered HTML matches hydration */
export const formatPostDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

/** Unsplash (imgix) delivery: AVIF/WebP via auto=format, cropped to the requested width */
const UNSPLASH_WIDTHS = [480, 640, 828, 1080, 1280, 1600, 1920];
/** Self-hosted images live in /public and are served as they are, already sized and compressed */
export const isSelfHosted = (src: string) => src.startsWith('/');
export const postImageUrl = (src: string, width: number, height?: number) =>
  isSelfHosted(src) ? src : `${src}?auto=format&fit=crop&q=75&w=${width}${height ? `&h=${height}` : ''}`;
export const postImageSrcSet = (src: string, aspect: number) =>
  isSelfHosted(src) ? undefined : UNSPLASH_WIDTHS.map(w => `${postImageUrl(src, w, Math.round(w / aspect))} ${w}w`).join(', ');
