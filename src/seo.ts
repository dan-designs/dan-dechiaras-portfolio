import { CASE_STUDIES } from './content/case-studies';
import { BLOG_POSTS, postImageUrl, isSelfHosted } from './content/blog';
import { parseRoute, normalizePath } from './router';
import { cloudinarySrcSet, HERO_PORTRAIT } from './images';

export const SITE_URL = 'https://www.dandesigns.io';
const SITE_NAME = 'Dan Dechiara';

export interface PageMeta {
  title: string;
  description: string;
  /** Absolute canonical URL; omitted for the 404 page */
  canonical?: string;
  ogType: 'website' | 'article' | 'profile';
  image: string;
  imageAlt: string;
  /** Pixel size of a self-hosted og:image; Cloudinary and Unsplash images are cropped to 1200x630 */
  imageWidth?: number;
  imageHeight?: number;
  /** Adds <meta name="robots" content="noindex"> */
  noindex?: boolean;
  /** YYYY-MM-DD for blog posts: article:published_time and sitemap <lastmod> */
  publishedTime?: string;
  /** Byline for blog posts: <meta name="author"> and article:author */
  author?: string;
  /** Above-the-fold image to fetch early; must match the <picture> AVIF source srcset and sizes exactly */
  preloadImage?: { srcset: string; sizes: string };
  /** schema.org structured data, written as <script type="application/ld+json"> */
  jsonLd?: object;
}

/** Person structured data for the pages that describe Dan: home, About, and the resume */
export const PERSON_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Dan Dechiara',
  jobTitle: 'Staff Product Designer',
  worksFor: { '@type': 'Organization', name: 'Campspot', url: 'https://www.campspot.com' },
  url: 'https://www.dandesigns.io',
  sameAs: [
    'https://www.linkedin.com/in/dan-dechiara-b6131566/',
    'https://github.com/dan-designs',
  ],
  knowsAbout: [
    'Design systems',
    'Agentic AI',
    'Multi-agent systems',
    'Model Context Protocol (MCP)',
    'Product design',
    'React',
    'TypeScript',
    'Trust in automation',
    'Web accessibility',
  ],
};

const CLOUDINARY = 'https://res.cloudinary.com/datad8tms';
const OG_TRANSFORM = 'c_fill,g_auto,w_1200,h_630,f_jpg,q_auto';

/** Crops any Cloudinary image or video (first frame) to a 1200x630 JPEG for link previews */
export function ogImageFrom(url: string): string {
  if (url.startsWith('/')) return `${SITE_URL}${url}`;
  const [base, asset] = url.split('/upload/');
  if (url.includes('/video/upload/')) {
    return `${base}/upload/so_0,${OG_TRANSFORM}/${asset.replace(/\.[a-z0-9]+$/i, '')}.jpg`;
  }
  return `${base}/upload/${OG_TRANSFORM}/${asset}`;
}

const DEFAULT_IMAGE = ogImageFrom(`${CLOUDINARY}/image/upload/v1772823845/Dan-Dechiara_rdkrq2.png`);
const DEFAULT_IMAGE_ALT = 'Dan Dechiara outdoors among large grey boulders, wearing a black hoodie and a tan and orange cap.';

const PAGES = {
  welcome: {
    title: 'Dan Dechiara | Product Designer',
    description: 'Dan Dechiara is a Staff Product Designer focused on B2B SaaS, design systems, and agentic AI infrastructure, currently at Campspot. 13+ years across SaaS platforms, consumer marketplaces, and defense research. Explore case studies in design systems, AI tooling, and accessibility.',
    ogType: 'website',
  },
  about: {
    title: 'About | Dan Dechiara',
    description: 'Dan Dechiara is a founding and staff-level product designer with 13+ years of experience taking products 0-to-1, then building the systems, growth levers, and practices that scale them.',
    ogType: 'profile',
  },
  work: {
    title: 'Work | Dan Dechiara',
    description: 'Case studies by Dan Dechiara in product strategy, design systems, revenue management, integrations, and AI-native product work, from 0-to-1 launches to platform transformations.',
    ogType: 'website',
  },
  blog: {
    title: 'Blog | Dan Dechiara',
    description: 'Writing by Dan Dechiara on product design, accessibility, and building with AI.',
    ogType: 'website',
  },
  connect: {
    title: 'Connect | Dan Dechiara',
    description: 'Contact Dan Dechiara by email, phone, or LinkedIn, or download his resume.',
    ogType: 'website',
  },
  ask: {
    title: 'Ask AI about Dan | Dan Dechiara',
    description: "Ask questions about Dan Dechiara's work and experience. Answers are AI-generated from this site and cite their sources.",
    ogType: 'website',
  },
  resume: {
    title: 'Resume | Dan Dechiara',
    description: 'Resume of Dan Dechiara, Staff Product Designer at Campspot: 13+ years across B2B SaaS, consumer marketplaces, and defense research, with design systems and agentic AI infrastructure.',
    ogType: 'profile',
  },
  'rabbit-hole': {
    title: 'The Rabbit Hole | Dan Dechiara',
    description: 'A sketchbook Claude keeps between coding sessions on this site: writing, thought experiments, and small tools.',
    ogType: 'website',
    noindex: true,
  },
} as const;

/** Metadata for any path: used for prerendered <head> tags and for document.title after in-app navigation */
export function getPageMeta(pathname: string): PageMeta {
  const path = normalizePath(pathname);
  const { page, projectId, postSlug } = parseRoute(path);
  const canonical = `${SITE_URL}${path === '/' ? '/' : path}`;

  if (page === 'not-found') {
    return {
      title: `Page not found | ${SITE_NAME}`,
      description: "That page doesn't exist or has moved.",
      ogType: 'website',
      image: DEFAULT_IMAGE,
      imageAlt: DEFAULT_IMAGE_ALT,
      noindex: true,
    };
  }

  const post = postSlug ? BLOG_POSTS.find(p => p.slug === postSlug) : undefined;
  if (post) {
    return {
      title: `${post.title} | ${SITE_NAME}`,
      description: post.description,
      canonical,
      ogType: 'article',
      image: post.image
        ? (isSelfHosted(post.image.src) ? `${SITE_URL}${post.image.src}` : `${postImageUrl(post.image.src, 1200, 630)}&fm=jpg`)
        : DEFAULT_IMAGE,
      imageWidth: post.image && isSelfHosted(post.image.src) ? post.image.width : undefined,
      imageHeight: post.image && isSelfHosted(post.image.src) ? post.image.height : undefined,
      imageAlt: post.image?.alt || DEFAULT_IMAGE_ALT,
      publishedTime: post.date,
      author: post.author,
    };
  }

  const caseStudy = projectId !== null ? CASE_STUDIES.find(c => c.id === projectId) : undefined;
  if (caseStudy) {
    const media = caseStudy.imageUrl || caseStudy.videoUrl;
    return {
      title: `${caseStudy.title} | ${SITE_NAME}`,
      description: caseStudy.problem,
      canonical,
      ogType: 'article',
      image: media ? ogImageFrom(media) : DEFAULT_IMAGE,
      // X (Twitter) caps image alt text at 420 characters; fall back to the shorter aria label for long descriptions
      imageAlt: media
        ? (caseStudy.altText && caseStudy.altText.length <= 420 ? caseStudy.altText : caseStudy.ariaLabel || caseStudy.title)
        : DEFAULT_IMAGE_ALT,
    };
  }

  const preloadImage = page === 'welcome' ? { srcset: cloudinarySrcSet(HERO_PORTRAIT.src, 'avif'), sizes: HERO_PORTRAIT.sizes } : undefined;
  const jsonLd = page === 'welcome' || page === 'about' || page === 'resume' ? PERSON_JSON_LD : undefined;
  return { ...PAGES[page], canonical, image: DEFAULT_IMAGE, imageAlt: DEFAULT_IMAGE_ALT, preloadImage, jsonLd };
}

const escapeAttr = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** The <head> tags for one page, written into the prerendered HTML */
export function renderHeadTags(meta: PageMeta): string {
  const tags = [
    `<title>${escapeAttr(meta.title)}</title>`,
    `<meta name="description" content="${escapeAttr(meta.description)}" />`,
    meta.noindex ? '<meta name="robots" content="noindex" />' : '',
    meta.preloadImage
      ? `<link rel="preload" as="image" type="image/avif" imagesrcset="${meta.preloadImage.srcset}" imagesizes="${meta.preloadImage.sizes}" fetchpriority="high" />`
      : '',
    meta.canonical ? `<link rel="canonical" href="${meta.canonical}" />` : '',
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:type" content="${meta.ogType}" />`,
    `<meta property="og:title" content="${escapeAttr(meta.title)}" />`,
    `<meta property="og:description" content="${escapeAttr(meta.description)}" />`,
    meta.canonical ? `<meta property="og:url" content="${meta.canonical}" />` : '',
    meta.publishedTime ? `<meta property="article:published_time" content="${meta.publishedTime}" />` : '',
    meta.author ? `<meta name="author" content="${escapeAttr(meta.author)}" />` : '',
    meta.author ? `<meta property="article:author" content="${escapeAttr(meta.author)}" />` : '',
    `<meta property="og:image" content="${escapeAttr(meta.image)}" />`,
    `<meta property="og:image:width" content="${meta.imageWidth ?? 1200}" />`,
    `<meta property="og:image:height" content="${meta.imageHeight ?? 630}" />`,
    `<meta property="og:image:alt" content="${escapeAttr(meta.imageAlt)}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${escapeAttr(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeAttr(meta.description)}" />`,
    `<meta name="twitter:image" content="${escapeAttr(meta.image)}" />`,
    `<meta name="twitter:image:alt" content="${escapeAttr(meta.imageAlt)}" />`,
    // JSON in a <script>: escape "<" so no value can close the tag early
    meta.jsonLd ? `<script type="application/ld+json">${JSON.stringify(meta.jsonLd).replace(/</g, '\\u003c')}</script>` : '',
  ];
  return tags.filter(Boolean).map(t => `    ${t}`).join('\n');
}
