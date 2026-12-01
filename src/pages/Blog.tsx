import { ArrowLeft, ArrowRight } from 'lucide-react';
import { BLOG_POSTS, formatPostDate, postImageUrl, postImageSrcSet } from '../content/blog';
import { Link, useRouter, blogPostPath, pagePath } from '../router';

/** Both pages share one centered reading column at every width */
const COLUMN = 'max-w-3xl mx-auto w-full';
const IMAGE_SIZES = '(min-width: 816px) 768px, calc(100vw - 48px)';

export function BlogIndexPage({ showA11y }: { showA11y: boolean }) {
  const { navigate } = useRouter();

  return (
    <div className={`min-h-[calc(100svh-57px)] py-12 ${showA11y ? 'lg:py-20' : 'md:py-20'}`}>
      <div className={COLUMN}>
        <div className="mb-12">
          <h1 className="heading-2 mb-4 text-[#f5f5f5]" tabIndex={-1}>Blog</h1>
        </div>

        <ul className="flex flex-col gap-8">
          {BLOG_POSTS.map(post => (
            <li key={post.slug}>
              {/* The title link's ::before covers the card; the card click is a fallback for when its hover transform shrinks that overlay */}
              <article
                className="group relative flex flex-col bg-[#0C0D00] border border-[#262626] rounded-2xl hover:border-accent transition-colors cursor-pointer"
                onClick={(e) => { if (!e.defaultPrevented) navigate(blogPostPath(post.slug)); }}
              >
                {post.image && (
                  <div className="aspect-video bg-[#171717] border-b border-[#262626] overflow-hidden rounded-t-2xl">
                    <img
                      src={postImageUrl(post.image.src, 1280, 720)}
                      srcSet={postImageSrcSet(post.image.src, 16 / 9)}
                      sizes={IMAGE_SIZES}
                      alt={post.image.alt}
                      width={1280}
                      height={720}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    />
                  </div>
                )}
                <div className="p-8 flex flex-col">
                  <p className="label-base text-accent mb-4">
                    <time dateTime={post.date}>{formatPostDate(post.date)}</time>
                    <span aria-hidden="true"> · </span>
                    <span>{post.author}</span>
                  </p>
                  <h2 className="heading-4 mb-4">
                    <Link
                      href={blogPostPath(post.slug)}
                      className="inline-block text-left hover:text-accent transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm before:absolute before:inset-0 cursor-pointer"
                    >
                      {post.title}
                    </Link>
                  </h2>
                  <p className="body-base text-[#a3a3a3] mb-8">{post.description}</p>
                  {/* Primary-button styling; the title link above is the accessible target, so this is visual only */}
                  <div
                    aria-hidden="true"
                    className="self-start inline-flex items-center gap-2 bg-accent text-[#111202] border-2 border-transparent px-6 py-3 font-semibold group-hover:bg-accent-dark transition-all duration-300 group-hover:scale-[1.02] rounded-sm"
                  >
                    Read Post
                    <ArrowRight size={18} />
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function BlogPostPage({ slug, showA11y }: { slug: string, showA11y: boolean }) {
  const post = BLOG_POSTS.find(p => p.slug === slug);
  if (!post) return null;

  return (
    <article className={`min-h-[calc(100svh-57px)] py-12 ${showA11y ? 'lg:py-20' : 'md:py-20'}`}>
      <div className={COLUMN}>
        <Link
          href={pagePath('blog')}
          className="inline-flex items-center gap-2 text-[#a3a3a3] hover:text-accent font-mono text-sm mb-8 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm px-2 py-1 -ml-2"
        >
          <ArrowLeft size={16} aria-hidden="true" /> Back to Blog
        </Link>

        <header className="mb-12 border-b border-[#262626] pb-12">
          <p className="label-base text-accent mb-4">
            <time dateTime={post.date}>{formatPostDate(post.date)}</time>
            <span aria-hidden="true"> · </span>
            <span>By {post.author}</span>
          </p>
          <h1 className="heading-1 mb-6" tabIndex={-1}>{post.title}</h1>
          <p className="body-lg text-[#a3a3a3]">{post.description}</p>
          {post.image && (
            <figure className="mt-10">
              <div className="aspect-video bg-[#171717] border border-[#262626] rounded-2xl overflow-hidden">
                <img
                  src={postImageUrl(post.image.src, 1280, 720)}
                  srcSet={postImageSrcSet(post.image.src, 16 / 9)}
                  sizes={IMAGE_SIZES}
                  alt={post.image.alt}
                  width={1280}
                  height={720}
                  fetchPriority="high"
                  className="w-full h-full object-cover"
                />
              </div>
              {post.image.credit && (
                <figcaption className="text-xs text-[#a3a3a3] mt-3">
                  Photo by{' '}
                  {post.image.creditUrl ? (
                    <a href={post.image.creditUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm">
                      {post.image.credit}
                    </a>
                  ) : post.image.credit}{' '}
                  on Unsplash
                </figcaption>
              )}
            </figure>
          )}
        </header>

        <div className="blog-post text-[#d4d4d4] body-lg" dangerouslySetInnerHTML={{ __html: post.html }} />
      </div>
    </article>
  );
}
