import { ArrowLeft, ChevronRight } from 'lucide-react';
import { BLOG_POSTS, formatPostDate } from '../content/blog';
import { Link, useRouter, blogPostPath, pagePath } from '../router';

export function BlogIndexPage({ showA11y }: { showA11y: boolean }) {
  const { navigate } = useRouter();

  return (
    <div className={`min-h-[calc(100svh-57px)] py-12 ${showA11y ? 'lg:py-20' : 'md:py-20'}`}>
      <div className="mb-12">
        <h1 className="heading-2 mb-4 text-[#f5f5f5]" tabIndex={-1}>Blog</h1>
      </div>

      <ul className="flex flex-col gap-8 max-w-3xl">
        {BLOG_POSTS.map(post => (
          <li key={post.slug}>
            {/* The title link's ::before covers the card; the card click is a fallback for when its hover transform shrinks that overlay */}
            <article
              className="group relative flex flex-col bg-[#0C0D00] border border-[#262626] rounded-2xl p-8 hover:border-accent transition-colors cursor-pointer"
              onClick={(e) => { if (!e.defaultPrevented) navigate(blogPostPath(post.slug)); }}
            >
              <time dateTime={post.date} className="label-base text-accent mb-4">{formatPostDate(post.date)}</time>
              <h2 className="heading-4 mb-4">
                <Link
                  href={blogPostPath(post.slug)}
                  className="inline-block text-left hover:text-accent transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm before:absolute before:inset-0 cursor-pointer"
                >
                  {post.title}
                </Link>
              </h2>
              <p className="body-base text-[#a3a3a3] mb-6">{post.description}</p>
              <div className="mt-auto flex items-center text-sm text-[#a3a3a3] group-hover:text-accent transition-colors font-mono uppercase tracking-wider">
                Read Post <ChevronRight size={16} className="ml-1 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
              </div>
            </article>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function BlogPostPage({ slug, showA11y }: { slug: string, showA11y: boolean }) {
  const post = BLOG_POSTS.find(p => p.slug === slug);
  if (!post) return null;

  return (
    <article className={`min-h-[calc(100svh-57px)] py-12 ${showA11y ? 'lg:py-20' : 'md:py-20'}`}>
      <Link
        href={pagePath('blog')}
        className="inline-flex items-center gap-2 text-[#a3a3a3] hover:text-accent font-mono text-sm mb-8 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm px-2 py-1 -ml-2"
      >
        <ArrowLeft size={16} aria-hidden="true" /> Back to Blog
      </Link>

      <header className="max-w-3xl mb-12 border-b border-[#262626] pb-12">
        <time dateTime={post.date} className="label-base text-accent block mb-4">{formatPostDate(post.date)}</time>
        <h1 className="heading-1 mb-6" tabIndex={-1}>{post.title}</h1>
        <p className="body-lg text-[#a3a3a3]">{post.description}</p>
      </header>

      <div className="blog-post max-w-3xl text-[#d4d4d4] body-lg" dangerouslySetInnerHTML={{ __html: post.html }} />
    </article>
  );
}
