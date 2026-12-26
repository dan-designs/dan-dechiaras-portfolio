// Cloudinary delivery helpers shared by OptimizedImage and the hero preload in
// the prerendered <head>, so both produce identical URLs and the browser can
// reuse the preloaded file.

/** Candidate widths for srcSet; c_limit means Cloudinary never upscales past the original */
export const RESPONSIVE_WIDTHS = [96, 192, 320, 480, 640, 828, 1080, 1280, 1600, 1920];

/**
 * format 'avif' is requested explicitly because f_auto on this Cloudinary account
 * returns WebP or JPEG even when the browser accepts AVIF; 'auto' is the fallback
 * for browsers without AVIF support. A c_crop step already in the URL stays first, so
 * the width applies to the cropped image.
 */
export function cloudinaryUrl(src: string, width: number, format: 'avif' | 'auto' = 'auto'): string {
  const [base, path] = src.split('/upload/');
  const [, crop = '', file] = path.match(/^(c_crop[^/]*\/)?(.*)$/)!;
  return `${base}/upload/${crop}f_${format},q_auto,c_limit,w_${width}/${file}`;
}

export function cloudinarySrcSet(src: string, format: 'avif' | 'auto' = 'auto'): string {
  return RESPONSIVE_WIDTHS.map(w => `${cloudinaryUrl(src, w, format)} ${w}w`).join(', ');
}

/** The homepage portrait: the largest image above the fold, preloaded on / */
export const HERO_PORTRAIT = {
  src: 'https://res.cloudinary.com/datad8tms/image/upload/v1772823845/Dan-Dechiara_rdkrq2.png',
  // The hero's 4:5 frame hides the sides of the square original, so Classic downloads only the part it shows
  croppedSrc: 'https://res.cloudinary.com/datad8tms/image/upload/c_crop,w_0.8,h_1.0,g_center/v1772823845/Dan-Dechiara_rdkrq2.png',
  // Matches its container: 378px at lg, 420px max at md, full content width on phones
  sizes: '(min-width: 1024px) 378px, (min-width: 768px) 420px, calc(100vw - 48px)',
  width: 378,
};

/** Grid and preview cards: two columns from md up inside a 1104px content area */
export const CARD_IMAGE_SIZES = '(min-width: 1152px) 540px, (min-width: 768px) 50vw, calc(100vw - 48px)';

/** Case study hero: full content width */
export const FULL_WIDTH_IMAGE_SIZES = '(min-width: 1152px) 1104px, calc(100vw - 48px)';
