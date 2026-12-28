import { DISPLAY_NAME } from './aidan/name';
import { CASE_STUDIES } from './content/case-studies';
import { DISPLAY_TITLE, JOB_TITLE } from './content/home';
import { findPost, postImageUrl, isSelfHosted } from './content/blog';
import { parseRoute, normalizePath } from './router';
import { cloudinarySrcSet, HERO_PORTRAIT } from './images';

export const SITE_URL = 'https://www.dandesigns.io';
const SITE_NAME = 'Dan Dechiara';
/** Ends every page title except home's, which leads with the name */
const TITLE_SUFFIX = `${SITE_NAME}, ${JOB_TITLE}`;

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
  jsonLd: object;
}

const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;

/** Structured data on every page. Only facts already on the site */
const PERSON_JSON_LD = {
  '@type': 'Person',
  '@id': PERSON_ID,
  name: 'Dan Dechiara',
  jobTitle: JOB_TITLE,
  worksFor: { '@type': 'Organization', name: 'Campspot', url: 'https://www.campspot.com' },
  url: SITE_URL,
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

const WEBSITE_JSON_LD = {
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  name: SITE_NAME,
  url: SITE_URL,
  author: { '@id': PERSON_ID },
};

/** Who Dan is and what this site is, plus whatever the page itself describes */
const structuredData = (...items: object[]) => ({ '@context': 'https://schema.org', '@graph': [PERSON_JSON_LD, WEBSITE_JSON_LD, ...items] });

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
    title: `${SITE_NAME} | ${DISPLAY_TITLE}`,
    description: `Dan Dechiara is a ${JOB_TITLE} at Campspot, focused on B2B SaaS, design systems, and agentic AI infrastructure. 13+ years of experience.`,
    ogType: 'website',
  },
  about: {
    title: `About | ${TITLE_SUFFIX}`,
    description: `Dan Dechiara, ${JOB_TITLE}: 13+ years taking products 0-to-1, then building the systems, growth levers, and practices that scale them.`,
    ogType: 'profile',
  },
  work: {
    title: `Work | ${TITLE_SUFFIX}`,
    description: `Case studies by Dan Dechiara, ${JOB_TITLE}: product strategy, design systems, revenue management, integrations, and AI-native product work.`,
    ogType: 'website',
  },
  blog: {
    title: `Blog | ${TITLE_SUFFIX}`,
    description: 'Writing by Dan Dechiara on product design, accessibility, and building with AI.',
    ogType: 'website',
  },
  connect: {
    title: `Connect | ${TITLE_SUFFIX}`,
    description: 'Contact Dan Dechiara by email, phone, or LinkedIn, or download his resume.',
    ogType: 'website',
  },
  ask: {
    title: `Ask AI about Dan | ${TITLE_SUFFIX}`,
    description: "Ask questions about Dan Dechiara's work and experience. Answers are AI-generated from this site and cite their sources.",
    ogType: 'website',
  },
  resume: {
    title: `Resume | ${TITLE_SUFFIX}`,
    description: `Resume of Dan Dechiara, ${JOB_TITLE} at Campspot: 13+ years across B2B SaaS, consumer marketplaces, and defense research.`,
    ogType: 'profile',
  },
  aidan: {
    title: `${DISPLAY_NAME} | ${TITLE_SUFFIX}`,
    description: `Ask ${DISPLAY_NAME}, an AI version of Dan Dechiara, about Dan's work. Alpha: answers are AI-generated and the voice is robotic.`,
    ogType: 'website',
    noindex: true,
  },
  'rabbit-hole': {
    title: `The Rabbit Hole | ${TITLE_SUFFIX}`,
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
      title: `Page not found | ${TITLE_SUFFIX}`,
      description: "That page doesn't exist or has moved.",
      ogType: 'website',
      image: DEFAULT_IMAGE,
      imageAlt: DEFAULT_IMAGE_ALT,
      noindex: true,
      jsonLd: structuredData(),
    };
  }

  const post = postSlug ? findPost(postSlug) : undefined;
  if (post) {
    return {
      title: `${post.title} | ${TITLE_SUFFIX}`,
      description: post.metaDescription,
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
      jsonLd: structuredData(),
    };
  }

  const caseStudy = projectId !== null ? CASE_STUDIES.find(c => c.id === projectId) : undefined;
  if (caseStudy) {
    const media = caseStudy.imageUrl || caseStudy.videoUrl;
    return {
      title: `${caseStudy.title} | ${TITLE_SUFFIX}`,
      description: caseStudy.summary,
      canonical,
      ogType: 'article',
      image: media ? ogImageFrom(media) : DEFAULT_IMAGE,
      // X (Twitter) caps image alt text at 420 characters; fall back to the shorter aria label for long descriptions
      imageAlt: media
        ? (caseStudy.altText && caseStudy.altText.length <= 420 ? caseStudy.altText : caseStudy.ariaLabel || caseStudy.title)
        : DEFAULT_IMAGE_ALT,
      jsonLd: structuredData({
        '@type': 'CreativeWork',
        name: caseStudy.title,
        description: caseStudy.summary,
        url: canonical,
        author: { '@id': PERSON_ID },
        isPartOf: { '@id': WEBSITE_ID },
      }),
    };
  }

  const preloadImage = page === 'welcome' ? { srcset: cloudinarySrcSet(HERO_PORTRAIT.croppedSrc, 'avif'), sizes: HERO_PORTRAIT.sizes } : undefined;
  return { ...PAGES[page], canonical, image: DEFAULT_IMAGE, imageAlt: DEFAULT_IMAGE_ALT, preloadImage, jsonLd: structuredData() };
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
    `<script type="application/ld+json">${JSON.stringify(meta.jsonLd).replace(/</g, '\\u003c')}</script>`,
  ];
  return tags.filter(Boolean).map(t => `    ${t}`).join('\n');
}
