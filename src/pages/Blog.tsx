import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Search, SlidersHorizontal, X } from 'lucide-react';
import { BLOG_POSTS, formatPostDate, postImageUrl, postImageSrcSet } from '../content/blog';
import { Link, useRouter, blogPostPath, pagePath } from '../router';

/** Both pages share one centered reading column at every width */
const COLUMN = 'max-w-3xl mx-auto w-full';
const IMAGE_SIZES = '(min-width: 816px) 768px, calc(100vw - 48px)';
/** Index cards sit two across from sm up */
const CARD_IMAGE_SIZES = '(min-width: 816px) 372px, (min-width: 640px) calc(50vw - 36px), calc(100vw - 48px)';
/** Cards render in blocks of this size; the next block loads as the reader nears the end of the list */
const PAGE_SIZE = 16;

/** Filter options, derived from the posts themselves so new tags appear without code changes */
const ALL_TAGS = [...new Set(BLOG_POSTS.flatMap(post => post.tags))].sort();
const ALL_YEARS = [...new Set(BLOG_POSTS.map(post => post.date.slice(0, 4)))].sort().reverse();
const postYear = (date: string) => date.slice(0, 4);
const plural = (n: number) => `${n} ${n === 1 ? 'post' : 'posts'}`;
/** The Filters trigger: same border, hover, and focus treatment as FILTER_CONTROL, as a square icon button matching the search height */
const FILTER_ICON_BUTTON = 'relative inline-flex items-center justify-center shrink-0 size-[50px] border border-[#262626] hover:border-accent text-[#f5f5f5] rounded-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';
const FILTER_CONTROL = 'inline-flex items-center justify-center gap-2 border border-[#262626] hover:border-accent px-5 py-3 font-mono text-sm text-[#f5f5f5] rounded-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';

export function BlogIndexPage({ showA11y }: { showA11y: boolean }) {
  const { navigate } = useRouter();
  const [query, setQuery] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [years, setYears] = useState<string[]>([]);
  const drawer = useRef<HTMLDialogElement>(null);
  const [visible, setVisible] = useState(PAGE_SIZE);
  const loadMore = useRef<HTMLButtonElement>(null);

  // Search matches title, description, and topics; topics match any selected, years any selected
  const q = query.trim().toLowerCase();
  const posts = BLOG_POSTS.filter(post =>
    (!q || [post.title, post.description, ...post.tags].some(text => text.toLowerCase().includes(q))) &&
    (!tags.length || post.tags.some(tag => tags.includes(tag))) &&
    (!years.length || years.includes(postYear(post.date)))
  );
  const activeCount = tags.length + years.length;
  const filtered = Boolean(q) || activeCount > 0;
  const toggle = (list: string[], set: (next: string[]) => void, value: string) =>
    set(list.includes(value) ? list.filter(v => v !== value) : [...list, value]);
  const clearFilters = () => { setTags([]); setYears([]); };
  const closeDrawer = () => drawer.current?.close();
  const shown = posts.slice(0, visible);
  const hasMore = posts.length > visible;

  // A new search or filter starts again from the first block
  useEffect(() => { setVisible(PAGE_SIZE); }, [q, tags, years]);

  // Load the next block shortly before the reader reaches the end; the button stays as the keyboard and no-observer path
  useEffect(() => {
    const el = loadMore.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) setVisible(v => v + PAGE_SIZE);
    }, { rootMargin: '400px 0px' });
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, visible]);

  return (
    <div className={`min-h-[calc(100svh-57px)] py-12 ${showA11y ? 'lg:py-20' : 'md:py-20'}`}>
      <div className={COLUMN}>
        {/* Heading, search, and filter trigger share one line from md up; the post count lives in the search placeholder */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
          <h1 className="heading-2 text-[#f5f5f5]" tabIndex={-1}>Blog</h1>
          <div className="flex gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:flex-none md:w-[352px]">
              <label htmlFor="blog-search" className="sr-only">Search posts</label>
              <Search size={18} aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 text-accent pointer-events-none" />
              <input
                id="blog-search"
                type="search"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder={activeCount > 0 ? `Search ${posts.length} of ${plural(BLOG_POSTS.length)}` : `Search ${plural(BLOG_POSTS.length)}`}
                autoComplete="off"
                className="w-full bg-[#0C0D00] border border-accent/40 hover:border-accent/70 focus:border-accent rounded-sm pl-11 pr-4 py-3 text-[#f5f5f5] placeholder:text-[#d4d4d4] placeholder:font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              />
            </div>
            <button type="button" aria-haspopup="dialog" title="Filters" onClick={() => drawer.current?.showModal()} className={FILTER_ICON_BUTTON}>
              <SlidersHorizontal size={18} aria-hidden="true" />
              {/* Icon-only; the accessible name stays "Filters" */}
              <span className="sr-only">Filters</span>
              {activeCount > 0 && (
                <span className="absolute -top-2 -right-2 min-w-5 px-1.5 rounded-full bg-accent text-[#111202] text-xs font-mono font-bold leading-5 text-center">
                  <span className="sr-only">, </span>{activeCount}<span className="sr-only"> active</span>
                </span>
              )}
            </button>
          </div>
        </div>
        {/* The visible counter is gone, but screen readers still hear how many posts match after each search or filter change */}
        <p role="status" className="sr-only">
          {filtered ? `Showing ${posts.length} of ${plural(BLOG_POSTS.length)}` : plural(BLOG_POSTS.length)}
        </p>

        {/* Active filters, each removable */}
        {activeCount > 0 && (
          <ul aria-label="Active filters" className="flex flex-wrap items-center gap-2 mb-4">
            {[...tags.map(value => ({ value, remove: () => toggle(tags, setTags, value) })), ...years.map(value => ({ value, remove: () => toggle(years, setYears, value) }))].map(filter => (
              <li key={filter.value}>
                <button type="button" onClick={filter.remove} aria-label={`Remove filter: ${filter.value}`} className="inline-flex items-center gap-1 bg-accent/10 border border-accent/30 text-accent font-mono text-xs px-2 py-1 rounded-sm hover:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
                  {filter.value}
                  <X size={14} aria-hidden="true" />
                </button>
              </li>
            ))}
            <li>
              <button type="button" onClick={clearFilters} className="font-mono text-xs text-[#d4d4d4] underline underline-offset-4 hover:text-accent px-1 py-1 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">Clear all</button>
            </li>
          </ul>
        )}

        {posts.length === 0 && (
          <div className="mt-8 border border-[#262626] rounded-2xl p-8 text-center">
            <p className="body-base text-[#d4d4d4] mb-6">No posts match your search and filters.</p>
            <button type="button" onClick={() => { setQuery(''); clearFilters(); }} className={FILTER_CONTROL}>Clear search and filters</button>
          </div>
        )}

        <ul className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
          {shown.map(post => (
            <li key={post.slug} className="flex">
              {/* The title link's ::before covers the card; the card click is a fallback for when its hover transform shrinks that overlay */}
              <article
                className="group relative flex flex-col w-full bg-[#0C0D00] border border-[#262626] rounded-2xl hover:border-accent transition-colors cursor-pointer"
                onClick={(e) => { if (!e.defaultPrevented) navigate(blogPostPath(post.slug)); }}
              >
                {post.image && (
                  <div className="aspect-video bg-[#171717] border-b border-[#262626] overflow-hidden rounded-t-2xl">
                    <img
                      src={postImageUrl(post.image.src, 828, 466)}
                      srcSet={postImageSrcSet(post.image.src, 16 / 9)}
                      sizes={CARD_IMAGE_SIZES}
                      alt={post.image.alt}
                      width={828}
                      height={466}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    />
                  </div>
                )}
                <div className="p-6 flex flex-col flex-1">
                  <p className="label-base text-accent mb-3">
                    <time dateTime={post.date}>{formatPostDate(post.date)}</time>
                    <span aria-hidden="true"> · </span>
                    <span>{post.author}</span>
                  </p>
                  <h2 className="heading-5 mb-3 text-balance">
                    <Link
                      href={blogPostPath(post.slug)}
                      className="inline-block text-left hover:text-accent transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm before:absolute before:inset-0 cursor-pointer"
                    >
                      {post.title}
                    </Link>
                  </h2>
                  <p className="body-sm text-[#a3a3a3] mb-4 line-clamp-3">{post.description}</p>
                  {post.tags.length > 0 && (
                    <ul aria-label="Topics" className="flex flex-wrap gap-2 mb-6">
                      {post.tags.map(tag => (
                        <li key={tag} className="text-xs font-mono border border-[#262626] px-2 py-1 text-[#d4d4d4] bg-[#111202]">{tag}</li>
                      ))}
                    </ul>
                  )}
                  {/* Primary-button styling; the title link above is the accessible target, so this is visual only */}
                  <div
                    aria-hidden="true"
                    className="mt-auto self-start inline-flex items-center gap-2 bg-accent text-[#111202] border-2 border-transparent px-5 py-2.5 text-sm font-semibold group-hover:bg-accent-dark transition-all duration-300 group-hover:scale-[1.02] rounded-sm"
                  >
                    Read Post
                    <ArrowRight size={16} />
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ul>

        {hasMore && (
          <div className="mt-10 flex justify-center">
            <button ref={loadMore} type="button" onClick={() => setVisible(v => v + PAGE_SIZE)} className={FILTER_CONTROL}>
              Load more posts
            </button>
          </div>
        )}
      </div>

      {/* Filter drawer: a native modal dialog, so focus is contained, Escape closes it, and focus returns to the Filters button */}
      <dialog
        ref={drawer}
        aria-labelledby="blog-filters-title"
        onClick={e => { if (e.target === e.currentTarget) closeDrawer(); }}
        className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-sm bg-[#111202] text-[#f5f5f5] border-l border-[#262626] p-0 backdrop:bg-black/70"
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-6 border-b border-[#262626]">
            <h2 id="blog-filters-title" className="heading-5">Filter posts</h2>
            <button type="button" onClick={closeDrawer} aria-label="Close filters" className="p-2 -m-2 text-[#d4d4d4] hover:text-accent rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-6 space-y-8">
            <fieldset>
              <legend className="label-base text-[#d4d4d4] mb-4">Topic</legend>
              <div className="space-y-3">
                {ALL_TAGS.map(tag => (
                  <label key={tag} className="flex items-center gap-3 text-sm text-[#d4d4d4] cursor-pointer">
                    <input type="checkbox" checked={tags.includes(tag)} onChange={() => toggle(tags, setTags, tag)} className="size-4 accent-accent" />
                    <span className="flex-1">{tag}</span>
                    <span className="font-mono text-xs">{BLOG_POSTS.filter(post => post.tags.includes(tag)).length}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            {ALL_YEARS.length > 1 && (
              <fieldset>
                <legend className="label-base text-[#d4d4d4] mb-4">Year</legend>
                <div className="space-y-3">
                  {ALL_YEARS.map(year => (
                    <label key={year} className="flex items-center gap-3 text-sm text-[#d4d4d4] cursor-pointer">
                      <input type="checkbox" checked={years.includes(year)} onChange={() => toggle(years, setYears, year)} className="size-4 accent-accent" />
                      <span className="flex-1">{year}</span>
                      <span className="font-mono text-xs">{BLOG_POSTS.filter(post => postYear(post.date) === year).length}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}
          </div>
          <div className="flex gap-3 p-6 border-t border-[#262626]">
            <button type="button" onClick={clearFilters} disabled={activeCount === 0} className={`${FILTER_CONTROL} disabled:opacity-50 disabled:cursor-not-allowed`}>Clear all</button>
            <button type="button" onClick={closeDrawer} className="flex-1 bg-accent text-[#111202] px-5 py-3 font-semibold rounded-sm hover:bg-accent-dark transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-[#111202]">
              Show {plural(posts.length)}
            </button>
          </div>
        </div>
      </dialog>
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
          <h1 className="heading-1 mb-6 text-balance" tabIndex={-1}>{post.title}</h1>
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
                  on {post.image.source || 'Unsplash'}
                  {post.image.license && (
                    <>
                      ,{' '}
                      {post.image.licenseUrl ? (
                        <a href={post.image.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm">
                          {post.image.license}
                        </a>
                      ) : post.image.license}
                    </>
                  )}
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
