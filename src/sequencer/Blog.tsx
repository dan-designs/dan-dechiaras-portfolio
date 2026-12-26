import { useEffect, useState } from 'react';
import { Link, blogPostPath, pagePath } from '../router';
import { BLOG_POSTS, findPost, formatPostDate, postImageUrl, postImageSrcSet } from '../content/blog';
import { padNumber } from './data';
import { Wire, XrayNotes } from './shared';
import { postPlace } from '../places';

const ALL_TAGS = [...new Set(BLOG_POSTS.flatMap(post => post.tags))].sort();
const plural = (n: number) => `${n} ${n === 1 ? 'post' : 'posts'}`;

/** A waveform drawn from the post's slug, so each sample keeps its own shape between visits */
export function Waveform({ seed, bars = 48 }: { seed: string; bars?: number }) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const heights = Array.from({ length: bars }, (_, i) => {
    h = Math.imul(h ^ (i + 1), 2654435761) >>> 0;
    const envelope = Math.sin((i / (bars - 1)) * Math.PI) * 0.6 + 0.4;
    return Math.round((0.25 + ((h % 1000) / 1000) * 0.75) * envelope * 100);
  });
  return (
    <span className="seq-wave" aria-hidden="true">
      {heights.map((v, i) => <span key={i} style={{ height: `${v}%` }} />)}
    </span>
  );
}

/** Blog: posts as samples in a library, filtered like muting tracks */
export function SeqBlogIndex() {
  const [query, setQuery] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const q = query.trim().toLowerCase();
  const posts = BLOG_POSTS.filter(post =>
    (!q || [post.title, post.description, ...post.tags].some(text => text.toLowerCase().includes(q))) &&
    (!tags.length || post.tags.some(tag => tags.includes(tag)))
  );
  const filtered = Boolean(q) || tags.length > 0;
  const toggle = (tag: string) => setTags(list => list.includes(tag) ? list.filter(t => t !== tag) : [...list, tag]);

  return (
    <div className="seq-blog">
      <XrayNotes notes={[
        { title: 'Announced Results', description: 'A status message tells screen readers how many posts match after every search or filter change, without moving focus.' },
        { title: 'Reducing Audio Clutter', description: 'Waveforms are drawn from each post\u2019s name and hidden from screen readers; the date, title, and summary carry the meaning.' },
      ]} />
      <header data-place="head" className="seq-panel seq-page-head">
        <div>
          <p className="seq-eyebrow">F3 · Blog</p>
          <h1 className="seq-display seq-h1 seq-h1-sm" tabIndex={-1}>Sample library</h1>
        </div>
        <p className="seq-legend">{plural(BLOG_POSTS.length)} · newest first<br />Search, or solo a topic</p>
      </header>

      <div className="seq-panel seq-blog-controls">
        <Wire>input[type=search] · role=status</Wire>
        <div className="seq-field">
          <label htmlFor="seq-blog-search" className="seq-eyebrow">Search</label>
          <input id="seq-blog-search" type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder={`Search ${plural(BLOG_POSTS.length)}`} autoComplete="off" />
        </div>
        <div className="seq-filters" role="group" aria-label="Solo a topic">
          {ALL_TAGS.map(tag => (
            <button key={tag} type="button" aria-pressed={tags.includes(tag)} onClick={() => toggle(tag)}>{tag}</button>
          ))}
          {tags.length > 0 && <button type="button" className="seq-filters-clear" onClick={() => setTags([])}>Clear</button>}
        </div>
        <p role="status" className="seq-eyebrow seq-blog-count">
          {filtered ? `Showing ${posts.length} of ${plural(BLOG_POSTS.length)}` : plural(BLOG_POSTS.length)}
        </p>
      </div>

      {posts.length === 0 ? (
        <div className="seq-panel seq-empty">
          <p>No signal. Nothing matches that search and those topics.</p>
          <button type="button" className="seq-btn seq-btn-outline" onClick={() => { setQuery(''); setTags([]); }}>Clear search and topics</button>
        </div>
      ) : (
        <ol className="seq-samples">
          {posts.map(post => (
            <li key={post.slug} data-place={postPlace(post.slug)} className="seq-panel seq-sample">
              <span className="seq-sample-n" aria-hidden="true">{padNumber(BLOG_POSTS.indexOf(post) + 1)}</span>
              <Waveform seed={post.slug} />
              <div className="seq-sample-text">
                <p className="seq-eyebrow"><time dateTime={post.date}>{formatPostDate(post.date)}</time> · {post.author}{post.tags.length > 0 && <> · {post.tags.join(' · ')}</>}</p>
                <h2 className="seq-display seq-sample-title">
                  <Link href={blogPostPath(post.slug)}>{post.title}</Link>
                </h2>
                <p className="seq-sample-desc">{post.description}</p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

/** A post on the tape deck: the counter and the tape run with your reading */
export function SeqBlogPost({ slug }: { slug: string }) {
  const post = findPost(slug);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const body = document.getElementById('seq-post-body');
      if (!body) return;
      const box = body.getBoundingClientRect();
      const run = Math.max(1, box.height - window.innerHeight * 0.5);
      setProgress(Math.max(0, Math.min(1, (window.innerHeight * 0.5 - box.top) / run)));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(measure); };
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [slug]);

  if (!post) return null;
  const n = BLOG_POSTS.indexOf(post);
  const newer = BLOG_POSTS[n - 1];
  const older = BLOG_POSTS[n + 1];
  const counter = String(Math.round(progress * 999)).padStart(3, '0');

  return (
    <article className="seq-post">
      <header data-place="head" className="seq-panel seq-post-head">
        <Link href={pagePath('blog')} className="seq-back">◂ Sample library</Link>
        <p className="seq-eyebrow">
          {post.draft ? 'Draft' : `Sample ${padNumber(n + 1)}`} · <time dateTime={post.date}>{formatPostDate(post.date)}</time> · By {post.author}
        </p>
        <h1 className="seq-display seq-post-h1" tabIndex={-1}>{post.title}</h1>
        <p className="seq-lede">{post.description}</p>
        <div className="seq-deck" aria-hidden="true">
          <span className="seq-deck-counter">{counter}</span>
          <span className="seq-deck-tape"><span style={{ transform: `scaleX(${progress})` }} /></span>
          <Waveform seed={post.slug} bars={64} />
        </div>
      </header>

      {post.image && (
        <figure className="seq-panel seq-post-figure">
          <img
            src={postImageUrl(post.image.src, 1280, 720)}
            srcSet={postImageSrcSet(post.image.src, 16 / 9)}
            sizes="(min-width: 1100px) 1000px, calc(100vw - 40px)"
            alt={post.image.alt}
            width={1280}
            height={720}
            fetchPriority="high"
          />
          {post.image.credit && (
            <figcaption>
              Photo by{' '}
              {post.image.creditUrl ? <a href={post.image.creditUrl} target="_blank" rel="noopener noreferrer">{post.image.credit}</a> : post.image.credit}{' '}
              on {post.image.source || 'Unsplash'}
              {post.image.license && (
                <>, {post.image.licenseUrl ? <a href={post.image.licenseUrl} target="_blank" rel="noopener noreferrer">{post.image.license}</a> : post.image.license}</>
              )}
            </figcaption>
          )}
        </figure>
      )}

      <div id="seq-post-body" data-place="body" data-place-flow className="seq-panel seq-post-body blog-post seq-prose" dangerouslySetInnerHTML={{ __html: post.html }} />

      <nav aria-label="More posts" className="seq-case-next">
        {older ? (
          <Link href={blogPostPath(older.slug)} className="seq-panel seq-next-link">
            <span className="seq-eyebrow">◂ Older sample</span>
            <span className="seq-display">{older.title}</span>
          </Link>
        ) : <span />}
        {newer ? (
          <Link href={blogPostPath(newer.slug)} className="seq-panel seq-next-link is-next">
            <span className="seq-eyebrow">Newer sample ▸</span>
            <span className="seq-display">{newer.title}</span>
          </Link>
        ) : <span />}
      </nav>
    </article>
  );
}
