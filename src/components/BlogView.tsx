import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { BLOG_POSTS, type BlogPost } from '../data/portfolio';
import { MathBlock, MathText } from './MathText';

interface BlogViewProps {
  activeSlug: string;
  onSelectSlug: (slug: string) => void;
  onBackHome: () => void;
  onJumpCordic: () => void;
}

type TopicFilter = 'All' | BlogPost['topic'];

export function BlogView({
  activeSlug,
  onSelectSlug,
  onBackHome,
  onJumpCordic,
}: BlogViewProps) {
  const [topicFilter, setTopicFilter] = useState<TopicFilter>('All');

  const topics: TopicFilter[] = ['All', 'Special Functions', 'Operator Theory', 'Hardware'];

  const filteredPosts = useMemo(() => {
    if (topicFilter === 'All') return BLOG_POSTS;
    return BLOG_POSTS.filter((p) => p.topic === topicFilter);
  }, [topicFilter]);

  const activeIndex = useMemo(() => {
    const idx = BLOG_POSTS.findIndex((p) => p.slug === activeSlug);
    return idx >= 0 ? idx : 0;
  }, [activeSlug]);

  const activePost = BLOG_POSTS[activeIndex];
  const prevPost = activeIndex > 0 ? BLOG_POSTS[activeIndex - 1] : null;
  const nextPost = activeIndex < BLOG_POSTS.length - 1 ? BLOG_POSTS[activeIndex + 1] : null;

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-10 pb-24 animate-rise">
      {/* Return row */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-[var(--line)]">
        <div>
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent)] hover:underline cursor-pointer mb-3"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to portfolio
          </button>
          <h1 className="font-serif text-3xl sm:text-5xl font-semibold tracking-tight text-[var(--ink)]">
            Research Notes &amp; Essays
          </h1>
          <p className="text-[var(--ink-soft)] mt-2 max-w-[60ch]">
            Derivations, intuition, and hardware geometry from special functions, operator-valued integrals, and fixed-point arithmetic.
          </p>
        </div>
      </div>

      {/* Topic filter controls */}
      <div className="mt-6 flex flex-wrap items-center gap-1.5 bg-[var(--surface-subtle)] p-1 rounded-lg w-fit">
        {topics.map((topic) => (
          <button
            key={topic}
            type="button"
            onClick={() => setTopicFilter(topic)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              topicFilter === topic
                ? 'bg-[var(--surface)] text-[var(--ink)] shadow-xs'
                : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
            }`}
          >
            {topic}
          </button>
        ))}
      </div>

      {/* 2-Column Editorial Reader */}
      <div className="mt-8 grid lg:grid-cols-12 gap-10 items-start">
        {/* Sidebar Index */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-1">
          <p className="text-xs font-medium text-[var(--ink-soft)] mb-3">
            {filteredPosts.length} {filteredPosts.length === 1 ? 'note' : 'notes'}
          </p>
          <div className="divide-y divide-[var(--line)] border-t border-b border-[var(--line)]">
            {filteredPosts.map((post) => {
              const isSelected = post.slug === activePost.slug;
              return (
                <button
                  key={post.slug}
                  type="button"
                  onClick={() => {
                    onSelectSlug(post.slug);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`w-full text-left py-4 px-3 -mx-3 rounded-lg transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[var(--accent-soft)]/80'
                      : 'hover:bg-[var(--surface-subtle)]/60'
                  }`}
                >
                  <div className="text-xs text-[var(--ink-soft)] mb-1">
                    {post.date} · {post.readTime}
                  </div>
                  <div
                    className={`font-serif text-base leading-snug font-semibold ${
                      isSelected ? 'text-[var(--accent)]' : 'text-[var(--ink)]'
                    }`}
                  >
                    {post.title}
                  </div>
                  <div className="text-xs text-[var(--ink-soft)] mt-1">{post.topic}</div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Active Article */}
        <article className="lg:col-span-8 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-10">
          <header className="pb-6 border-b border-[var(--line)]">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--ink-soft)] mb-3">
              <span>{activePost.topic}</span>
              <span aria-hidden="true">·</span>
              <span>{activePost.date}</span>
              <span aria-hidden="true">·</span>
              <span>{activePost.readTime}</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-4xl font-semibold tracking-tight leading-tight text-[var(--ink)] text-balance">
              {activePost.title}
            </h2>
          </header>

          <div className="pt-7 space-y-5 text-[15.5px] leading-[1.78] text-[var(--ink)] max-w-[68ch]">
            {activePost.blocks.map((block, idx) => {
              if (block.type === 'p') {
                return (
                  <p key={idx} className="text-[var(--ink)]">
                    {block.leadBold && (
                      <strong className="font-semibold text-[var(--ink)] mr-1.5">
                        {block.leadBold}
                      </strong>
                    )}
                    <MathText text={block.text} />
                  </p>
                );
              }
              if (block.type === 'eq') {
                return (
                  <div
                    key={idx}
                    className="my-6 px-4 py-3 rounded-xl bg-[var(--surface-subtle)]/75 border border-[var(--line)]"
                  >
                    <MathBlock tex={block.tex} />
                  </div>
                );
              }
              if (block.type === 'h4') {
                return (
                  <h3
                    key={idx}
                    className="font-serif text-xl font-semibold text-[var(--ink)] pt-4"
                  >
                    {block.text}
                  </h3>
                );
              }
              if (block.type === 'quote') {
                return (
                  <p
                    key={idx}
                    className="pt-3 border-t border-[var(--line)] font-serif italic text-lg text-[var(--ink-soft)]"
                  >
                    {block.text}
                  </p>
                );
              }
              if (block.type === 'cordic-cta') {
                return (
                  <div
                    key={idx}
                    className="pt-4 mt-4 border-t border-[var(--line)] flex flex-wrap items-center justify-between gap-4"
                  >
                    <p className="text-sm text-[var(--ink-soft)]">
                      Watch each shift-and-add rotation converge on the unit circle.
                    </p>
                    <button
                      type="button"
                      onClick={onJumpCordic}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium bg-[var(--accent)] text-white dark:text-[#070d19] hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
                    >
                      Try CORDIC simulator
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                  </div>
                );
              }
              return null;
            })}
          </div>

          {/* Previous / Next Note Navigation */}
          <div className="mt-10 pt-6 border-t border-[var(--line)] grid sm:grid-cols-2 gap-4">
            {prevPost ? (
              <button
                type="button"
                onClick={() => {
                  onSelectSlug(prevPost.slug);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="text-left p-4 rounded-xl border border-[var(--line)] hover:border-[var(--accent)] transition-colors cursor-pointer group"
              >
                <div className="inline-flex items-center gap-1 text-xs text-[var(--ink-soft)] mb-1">
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Newer note
                </div>
                <div className="font-serif text-sm font-semibold text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors">
                  {prevPost.title}
                </div>
              </button>
            ) : (
              <div />
            )}

            {nextPost ? (
              <button
                type="button"
                onClick={() => {
                  onSelectSlug(nextPost.slug);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="text-right p-4 rounded-xl border border-[var(--line)] hover:border-[var(--accent)] transition-colors cursor-pointer group"
              >
                <div className="inline-flex items-center gap-1 text-xs text-[var(--ink-soft)] mb-1">
                  Older note
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
                <div className="font-serif text-sm font-semibold text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors">
                  {nextPost.title}
                </div>
              </button>
            ) : (
              <div />
            )}
          </div>
        </article>
      </div>
    </div>
  );
}
