import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Menu,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import {
  BLOG_POSTS,
  FEATURED_PAPER,
  PREPRINTS,
  PROFILE,
  PROJECTS,
  SKILL_GROUPS,
  type Project,
} from './data/portfolio';
import { HeroCanvas } from './components/HeroCanvas';
import { CircuitTrace } from './components/CircuitTrace';
import { CordicLab } from './components/CordicLab';
import { ProjectModal } from './components/ProjectModal';
import { BlogView } from './components/BlogView';
import {
  detectCalendarSeason,
  SEASON_INFO,
  SeasonalOverlay,
  type Season,
  type SeasonChoice,
} from './components/SeasonalOverlay';

type ProjectFilter = 'all' | 'hardware' | 'software';
type CiteFormat = 'bibtex' | 'apa';

export default function App() {
  const mainRef = useRef<HTMLElement | null>(null);

  // Theme state synced with <html class="dark">
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof document === 'undefined') return false;
    return document.documentElement.classList.contains('dark');
  });

  // Calendar-adaptive seasonal state synced with <html data-season="...">
  const [seasonChoice, setSeasonChoice] = useState<SeasonChoice>(() => {
    if (typeof window === 'undefined') return 'auto';
    const asked = new URLSearchParams(window.location.search).get('season');
    if (asked === 'snow' || asked === 'summer' || asked === 'rain') return asked;
    return 'auto';
  });
  const [seasonActive, setSeasonActive] = useState(true);
  const resolvedSeason: Season = useMemo(
    () => (seasonChoice === 'auto' ? detectCalendarSeason() : seasonChoice),
    [seasonChoice]
  );

  useEffect(() => {
    document.documentElement.dataset.season = resolvedSeason;
  }, [resolvedSeason]);

  // View routing (#blog or #blog/<slug>)
  const [inBlog, setInBlog] = useState<boolean>(() =>
    window.location.hash.startsWith('#blog')
  );
  const [activePostSlug, setActivePostSlug] = useState<string>(() => {
    const hash = window.location.hash;
    if (hash.startsWith('#blog/')) {
      const slug = hash.slice(6);
      if (BLOG_POSTS.some((p) => p.slug === slug)) return slug;
    }
    return BLOG_POSTS[0].slug;
  });

  // UI controls
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [activeSection, setActiveSection] = useState('about');

  // Research interactive states
  const [showCitation, setShowCitation] = useState(false);
  const [citeFormat, setCiteFormat] = useState<CiteFormat>('bibtex');
  const [citeCopied, setCiteCopied] = useState(false);
  const [expandedPreprint, setExpandedPreprint] = useState<string | null>(null);

  // Projects interactive states
  const [projectFilter, setProjectFilter] = useState<ProjectFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  // Contact copy state
  const [emailCopied, setEmailCopied] = useState(false);

  // Sync dark mode class & localStorage
  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle('dark', next);
      try {
        localStorage.setItem('atv-theme', next ? 'dark' : 'light');
      } catch {
        // ignore storage restrictions
      }
      return next;
    });
  };

  // Sync hash routing
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#blog')) {
        setInBlog(true);
        if (hash.startsWith('#blog/')) {
          const slug = hash.slice(6);
          if (BLOG_POSTS.some((p) => p.slug === slug)) {
            setActivePostSlug(slug);
          }
        }
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        document.title = 'Research Notes — Abhishek TV';
      } else {
        setInBlog(false);
        document.title = 'Abhishek TV — Electronics & Mathematics';
        if (hash && hash.length > 1) {
          requestAnimationFrame(() => {
            const el = document.getElementById(hash.slice(1));
            el?.scrollIntoView({ behavior: 'smooth' });
          });
        }
      }
    };
    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Scroll progress bar, back-to-top, and active nav tracking
  useEffect(() => {
    const onScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(total > 0 ? Math.min(100, (window.scrollY / total) * 100) : 0);
      setShowBackToTop(window.scrollY > 520);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [inBlog]);

  useEffect(() => {
    if (inBlog) return;
    const ids = ['about', 'research', 'projects', 'contact'];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-25% 0px -60% 0px' }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [inBlog]);

  // Helper navigation functions
  const navigateToSection = (sectionId: string) => {
    setMobileMenuOpen(false);
    if (inBlog) {
      setInBlog(false);
      window.history.pushState(null, '', `#${sectionId}`);
      requestAnimationFrame(() => {
        setTimeout(() => {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
        }, 40);
      });
    } else {
      window.history.pushState(null, '', `#${sectionId}`);
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const openBlog = (slug?: string) => {
    setMobileMenuOpen(false);
    const targetSlug = slug || activePostSlug;
    setActivePostSlug(targetSlug);
    setInBlog(true);
    window.history.pushState(null, '', slug ? `#blog/${slug}` : '#blog');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    document.title = 'Research Notes — Abhishek TV';
  };

  const backHome = () => {
    setInBlog(false);
    window.history.pushState(null, '', '#about');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    document.title = 'Abhishek TV — Electronics & Mathematics';
  };

  // Filtered projects
  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PROJECTS.filter((p) => {
      const matchesTab = projectFilter === 'all' || p.category === projectFilter;
      if (!matchesTab) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.discipline.toLowerCase().includes(q) ||
        p.stack.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [projectFilter, searchQuery]);

  const handleCopyCitation = async () => {
    const text = citeFormat === 'bibtex' ? FEATURED_PAPER.bibtex : FEATURED_PAPER.apa;
    setShowCitation(true);
    try {
      await navigator.clipboard.writeText(text);
      setCiteCopied(true);
      window.setTimeout(() => setCiteCopied(false), 2200);
    } catch {
      setCiteCopied(false);
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setEmailCopied(true);
      window.setTimeout(() => setEmailCopied(false), 2200);
    } catch {
      setEmailCopied(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] transition-colors duration-200">
      {/* Hairline reading progress indicator */}
      <div
        className="fixed top-0 left-0 h-[2.5px] bg-[var(--accent)] z-50 transition-[width] duration-75 ease-out pointer-events-none"
        style={{ width: `${scrollProgress}%` }}
        aria-hidden="true"
      />

      {/* Sleek Floating 3-Zone Top Bar */}
      <div className="sticky top-0 sm:top-3 z-40 px-0 sm:px-6 pointer-events-none">
        <header className="pointer-events-auto max-w-6xl mx-auto sm:rounded-2xl border-b sm:border border-[var(--line)] bg-[var(--surface)]/80 backdrop-blur-xl shadow-[0_8px_30px_-18px_rgba(10,20,40,0.22)] transition-colors duration-300">
          <div className="px-5 sm:px-6 h-15 flex items-center justify-between gap-8">
            {/* Zone 1: Single text element wordmark */}
            <button
              type="button"
              onClick={backHome}
              className="text-lg font-extrabold tracking-[-0.03em] text-[var(--ink)] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Abhishek TV
            </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            <button
              type="button"
              onClick={() => navigateToSection('about')}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 border-b-2 ${
                !inBlog && activeSection === 'about'
                  ? 'text-[var(--ink)] border-[var(--accent)]'
                  : 'text-[var(--ink-soft)] border-transparent hover:text-[var(--ink)]'
              }`}
            >
              About
            </button>
            <button
              type="button"
              onClick={() => navigateToSection('research')}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 border-b-2 ${
                !inBlog && activeSection === 'research'
                  ? 'text-[var(--ink)] border-[var(--accent)]'
                  : 'text-[var(--ink-soft)] border-transparent hover:text-[var(--ink)]'
              }`}
            >
              Research
            </button>
            <button
              type="button"
              onClick={() => navigateToSection('projects')}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 border-b-2 ${
                !inBlog && activeSection === 'projects'
                  ? 'text-[var(--ink)] border-[var(--accent)]'
                  : 'text-[var(--ink-soft)] border-transparent hover:text-[var(--ink)]'
              }`}
            >
              Projects
            </button>
            <button
              type="button"
              onClick={() => openBlog()}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 border-b-2 ${
                inBlog
                  ? 'text-[var(--ink)] border-[var(--accent)]'
                  : 'text-[var(--ink-soft)] border-transparent hover:text-[var(--ink)]'
              }`}
            >
              Blog
            </button>
            <button
              type="button"
              onClick={() => navigateToSection('contact')}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 border-b-2 ${
                !inBlog && activeSection === 'contact'
                  ? 'text-[var(--ink)] border-[var(--accent)]'
                  : 'text-[var(--ink-soft)] border-transparent hover:text-[var(--ink)]'
              }`}
            >
              Contact
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={PROFILE.cvUrl}
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[var(--ink)] text-[var(--bg)] hover:opacity-88 transition-opacity whitespace-nowrap shrink-0"
            >
              Download CV
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[var(--line)] text-[var(--ink)] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[var(--line)] bg-[var(--surface)] px-5 py-4 space-y-1">
            {[
              { label: 'About', action: () => navigateToSection('about') },
              { label: 'Research', action: () => navigateToSection('research') },
              { label: 'Projects', action: () => navigateToSection('projects') },
              { label: 'Blog', action: () => openBlog() },
              { label: 'Contact', action: () => navigateToSection('contact') },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={item.action}
                className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[var(--ink)] hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
            <div className="pt-2 border-t border-[var(--line)] mt-2 flex items-center justify-between px-3">
              <a
                href={PROFILE.cvUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)]"
              >
                Download CV
                <ArrowUpRight className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={toggleTheme}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-soft)] hover:text-[var(--ink)] cursor-pointer"
              >
                {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                {isDark ? 'Light mode' : 'Dark mode'}
              </button>
            </div>
          </div>
        )}
      </header>
      </div>

      {inBlog ? (
        <BlogView
          activeSlug={activePostSlug}
          onSelectSlug={(slug) => {
            setActivePostSlug(slug);
            window.history.replaceState(null, '', `#blog/${slug}`);
          }}
          onBackHome={backHome}
          onJumpCordic={() => navigateToSection('cordic')}
        />
      ) : (
        <>
          {/* Asymmetric Split Hero with Seasonal Ambient Glow */}
          <section className="seasonal-hero-glow border-b border-[var(--line)]">
            <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-10 pb-12 sm:pt-14 sm:pb-16">
              <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
                {/* Left Column: Modern Neo-Grotesque Identity */}
                <div className="lg:col-span-6 flex flex-col justify-between gap-8">
                  <div className="space-y-5">
                    <p className="text-sm font-medium text-[var(--ink-soft)]">
                      {PROFILE.institution} · ECE ’29 · {SEASON_INFO[resolvedSeason].name}
                    </p>

                    <h1 className="text-5xl sm:text-6xl lg:text-[4.65rem] font-extrabold tracking-[-0.045em] leading-[1.01] text-[var(--ink)] text-balance">
                      {PROFILE.name}
                    </h1>

                    <p className="font-serif italic text-2xl sm:text-[1.75rem] font-normal tracking-tight text-[var(--accent)]">
                      {PROFILE.tagline}
                    </p>

                    <p className="text-base sm:text-[1.06rem] leading-relaxed text-[var(--ink-soft)] max-w-[52ch]">
                      {PROFILE.summary}
                    </p>
                  </div>

                  <div className="space-y-5 pt-2">
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => navigateToSection('research')}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[var(--accent)] text-white dark:text-[#060b16] hover:opacity-92 transition-all shadow-sm cursor-pointer whitespace-nowrap"
                      >
                        Explore research
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => navigateToSection('cordic')}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium border border-[var(--line-strong)] bg-[var(--surface)]/80 backdrop-blur-xs text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Try CORDIC lab
                      </button>
                    </div>

                    {/* Clean unboxed profile links */}
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[var(--ink-soft)]">
                      <a
                        href={PROFILE.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="hover:text-[var(--accent)] transition-colors"
                      >
                        GitHub
                      </a>
                      <span aria-hidden="true">·</span>
                      <a
                        href={PROFILE.orcidUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="hover:text-[var(--accent)] transition-colors"
                      >
                        ORCID
                      </a>
                      <span aria-hidden="true">·</span>
                      <a
                        href={PROFILE.linkedinUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="hover:text-[var(--accent)] transition-colors"
                      >
                        LinkedIn
                      </a>
                      <span aria-hidden="true">·</span>
                      <a
                        href={`mailto:${PROFILE.email}`}
                        className="hover:text-[var(--accent)] transition-colors"
                      >
                        Email
                      </a>
                    </div>
                  </div>
                </div>

                {/* Right Column: Season-Synced Interactive Blueprint Canvas */}
                <div className="lg:col-span-6">
                  <HeroCanvas season={resolvedSeason} />
                </div>
              </div>

              {/* Full-width 4-column quiet metrics strip below Hero split */}
              <div className="mt-12 pt-8 border-t border-[var(--line)] grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
                <button
                  type="button"
                  onClick={() => navigateToSection('research')}
                  className="text-left group cursor-pointer"
                >
                  <div className="font-mono text-2xl sm:text-3xl font-medium text-[var(--ink)] tabular-nums group-hover:text-[var(--accent)] transition-colors">
                    01
                  </div>
                  <div className="text-xs sm:text-sm text-[var(--ink-soft)] mt-1">
                    Peer-reviewed paper
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => navigateToSection('research')}
                  className="text-left group cursor-pointer"
                >
                  <div className="font-mono text-2xl sm:text-3xl font-medium text-[var(--ink)] tabular-nums group-hover:text-[var(--accent)] transition-colors">
                    04
                  </div>
                  <div className="text-xs sm:text-sm text-[var(--ink-soft)] mt-1">
                    Preprints &amp; manuscripts
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => navigateToSection('projects')}
                  className="text-left group cursor-pointer"
                >
                  <div className="font-mono text-2xl sm:text-3xl font-medium text-[var(--ink)] tabular-nums group-hover:text-[var(--accent)] transition-colors">
                    07
                  </div>
                  <div className="text-xs sm:text-sm text-[var(--ink-soft)] mt-1">
                    Hardware &amp; ML projects
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => openBlog()}
                  className="text-left group cursor-pointer"
                >
                  <div className="font-mono text-2xl sm:text-3xl font-medium text-[var(--ink)] tabular-nums group-hover:text-[var(--accent)] transition-colors">
                    06
                  </div>
                  <div className="text-xs sm:text-sm text-[var(--ink-soft)] mt-1">
                    Mathematical notes
                  </div>
                </button>
              </div>
            </div>
          </section>

          {/* Main Monograph Container with Copper Circuit Trace Rail */}
          <main
            ref={mainRef}
            className="relative max-w-6xl mx-auto px-5 sm:px-8 md:pl-16 lg:pl-20 pb-24"
          >
            <CircuitTrace containerRef={mainRef} />

            {/* ABOUT */}
            <section id="about" className="scroll-mt-24 pt-20">
              <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
                <div className="lg:col-span-7 space-y-5">
                  <p className="text-xs font-medium text-[var(--copper)]">01. Profile</p>
                  <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.035em] text-[var(--ink)]">
                    About
                  </h2>
                  <div className="space-y-4 text-[15.5px] leading-[1.75] text-[var(--ink-soft)] max-w-[64ch]">
                    <p className="text-[var(--ink)]">
                      I am a second-year Electronics and Communication Engineering undergraduate at
                      the College of Engineering Trivandrum, Kerala, whose interests span the
                      continuous and the discrete: the analysis of special functions on one side,
                      and the design of digital and embedded hardware on the other.
                    </p>
                    <p>
                      My mathematical work, pursued out of curiosity, centres on parametric integral
                      methods, differentiation under the integral sign, and k-deformations of
                      classical functions, including the Gamma, Mittag-Leffler, and Bessel families.
                      It extends to operator-valued integrals and questions of boundedness,
                      compactness, and Schatten-class behaviour.
                    </p>
                    <p>
                      In engineering, I work from schematic to software: PCB layout in KiCad,
                      parameterized Verilog, syndrome-guided transformer decoding for
                      error-correcting codes, language model fine-tuning, and real-time computer
                      vision.
                    </p>
                  </div>
                </div>

                {/* Hairline-divided index (zero nested boxes) */}
                <div className="lg:col-span-5 lg:pt-14 divide-y divide-[var(--line)] border-t border-b border-[var(--line)]">
                  <div className="py-4">
                    <div className="text-xs text-[var(--ink-soft)] mb-1">Degree</div>
                    <div className="text-sm font-medium text-[var(--ink)]">{PROFILE.degree}</div>
                    <div className="text-xs text-[var(--ink-soft)] mt-0.5">
                      {PROFILE.institution} · {PROFILE.years}
                    </div>
                  </div>
                  <div className="py-4">
                    <div className="text-xs text-[var(--ink-soft)] mb-1">Mathematical focus</div>
                    <div className="text-sm text-[var(--ink)]">
                      k-deformed special functions, parametric integrals, Mellin–Barnes contours,
                      operator-valued integrals
                    </div>
                  </div>
                  <div className="py-4">
                    <div className="text-xs text-[var(--ink-soft)] mb-1">Engineering focus</div>
                    <div className="text-sm text-[var(--ink)]">
                      Parameterized Verilog, FPGA arithmetic, KiCad PCBs, PyTorch transformers,
                      real-time vision
                    </div>
                  </div>
                  <div className="py-4">
                    <div className="text-xs text-[var(--ink-soft)] mb-1">Location</div>
                    <div className="text-sm text-[var(--ink)]">{PROFILE.location}</div>
                  </div>
                </div>
              </div>
            </section>

            {/* RESEARCH */}
            <section id="research" className="scroll-mt-24 pt-24">
              <div className="mb-8">
                <p className="text-xs font-medium text-[var(--copper)]">02. Publications</p>
                <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.035em] text-[var(--ink)] mt-2">
                  Research
                </h2>
              </div>

              {/* Featured Peer-Reviewed Publication */}
              <article className="modern-card rounded-3xl p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--ink-soft)] mb-3">
                  <span className="font-medium text-[var(--accent)]">Published journal article</span>
                  <span aria-hidden="true">·</span>
                  <span>{FEATURED_PAPER.date}</span>
                  <span aria-hidden="true">·</span>
                  <span>{FEATURED_PAPER.volumeIssuePages}</span>
                </div>

                <h3 className="font-serif text-xl sm:text-2xl font-semibold leading-snug text-[var(--ink)] max-w-[46ch]">
                  {FEATURED_PAPER.title}
                </h3>

                <p className="text-sm text-[var(--ink-soft)] mt-2 italic">
                  {FEATURED_PAPER.journal}
                </p>

                <p className="text-[15px] leading-relaxed text-[var(--ink-soft)] mt-4 max-w-[70ch]">
                  {FEATURED_PAPER.abstract}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <a
                    href={FEATURED_PAPER.paperUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[var(--accent)] text-white dark:text-[#070d19] hover:opacity-90 transition-opacity whitespace-nowrap"
                  >
                    Read the paper
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={FEATURED_PAPER.preprintUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium border border-[var(--line-strong)] text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors whitespace-nowrap"
                  >
                    Zenodo preprint
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setShowCitation((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium border border-[var(--line-strong)] text-[var(--ink)] hover:border-[var(--accent)] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {showCitation ? 'Hide citation' : 'Cite paper'}
                    {showCitation ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => openBlog('k-legendre-duplication')}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent)] hover:underline cursor-pointer whitespace-nowrap ml-1"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    Companion note
                  </button>
                </div>

                {showCitation && (
                  <div className="mt-6 pt-5 border-t border-[var(--line)] space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--surface-subtle)]">
                        <button
                          type="button"
                          onClick={() => setCiteFormat('bibtex')}
                          className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                            citeFormat === 'bibtex'
                              ? 'bg-[var(--surface)] text-[var(--ink)] shadow-xs'
                              : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
                          }`}
                        >
                          BibTeX
                        </button>
                        <button
                          type="button"
                          onClick={() => setCiteFormat('apa')}
                          className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                            citeFormat === 'apa'
                              ? 'bg-[var(--surface)] text-[var(--ink)] shadow-xs'
                              : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
                          }`}
                        >
                          APA
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={handleCopyCitation}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[var(--line-strong)] text-[var(--ink)] hover:border-[var(--accent)] transition-colors cursor-pointer"
                      >
                        {citeCopied ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[var(--accent)]" />
                            Copied {citeFormat.toUpperCase()}
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            Copy {citeFormat.toUpperCase()}
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="overflow-x-auto rounded-xl bg-[var(--surface-subtle)] border border-[var(--line)] p-4 text-xs font-mono leading-relaxed text-[var(--ink)]">
                      {citeFormat === 'bibtex' ? FEATURED_PAPER.bibtex : FEATURED_PAPER.apa}
                    </pre>
                  </div>
                )}
              </article>

              {/* Preprints & Manuscripts List */}
              <div className="mt-12">
                <h3 className="font-serif text-xl font-semibold text-[var(--ink)] mb-4">
                  Preprints &amp; manuscripts
                </h3>
                <div className="divide-y divide-[var(--line)] border-t border-b border-[var(--line)]">
                  {PREPRINTS.map((item, idx) => {
                    const isOpen = expandedPreprint === item.id;
                    return (
                      <div key={item.id} className="py-5">
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                          <div className="space-y-1.5 max-w-[68ch]">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--ink-soft)]">
                              <span className="font-mono text-[var(--copper)]">
                                0{idx + 1}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{item.area}</span>
                              <span aria-hidden="true">·</span>
                              <span>{item.status}</span>
                            </div>
                            <h4 className="font-serif text-lg font-semibold leading-snug text-[var(--ink)]">
                              {item.url ? (
                                <a
                                  href={item.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="hover:text-[var(--accent)] transition-colors"
                                >
                                  {item.title}
                                </a>
                              ) : (
                                item.title
                              )}
                            </h4>
                          </div>

                          <div className="flex items-center gap-3 shrink-0 pt-1">
                            <button
                              type="button"
                              onClick={() => setExpandedPreprint(isOpen ? null : item.id)}
                              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink-soft)] hover:text-[var(--ink)] transition-colors cursor-pointer whitespace-nowrap"
                            >
                              {isOpen ? 'Less' : 'Summary'}
                              {isOpen ? (
                                <ChevronUp className="w-3.5 h-3.5" />
                              ) : (
                                <ChevronDown className="w-3.5 h-3.5" />
                              )}
                            </button>
                            {item.url && (
                              <a
                                href={item.url}
                                target="_blank"
                                rel="noreferrer"
                                aria-label={`Open ${item.title}`}
                                className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[var(--line)] text-[var(--ink-soft)] hover:text-[var(--accent)] hover:border-[var(--accent)] transition-colors"
                              >
                                <ArrowUpRight className="w-4 h-4" />
                              </a>
                            )}
                          </div>
                        </div>

                        {isOpen && (
                          <div className="mt-3 pl-0 sm:pl-7 space-y-2.5 text-sm text-[var(--ink-soft)] max-w-[66ch]">
                            <p className="leading-relaxed">{item.summary}</p>
                            {item.noteSlug && (
                              <button
                                type="button"
                                onClick={() => openBlog(item.noteSlug)}
                                className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent)] hover:underline cursor-pointer"
                              >
                                <BookOpen className="w-3.5 h-3.5" />
                                Read derivation note
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* PROJECTS (Hardware + Software & ML) */}
            <section id="projects" className="scroll-mt-24 pt-24">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
                <div>
                  <p className="text-xs font-medium text-[var(--copper)]">03. Engineering</p>
                  <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.035em] text-[var(--ink)] mt-2">
                    Hardware &amp; Software
                  </h2>
                </div>

                {/* Filter tabs + search bar */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--surface-subtle)] shrink-0">
                    {(
                      [
                        { id: 'all', label: 'All (7)' },
                        { id: 'hardware', label: 'Hardware (3)' },
                        { id: 'software', label: 'Software & ML (4)' },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setProjectFilter(tab.id)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                          projectFilter === tab.id
                            ? 'bg-[var(--surface)] text-[var(--ink)] shadow-xs'
                            : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <div className="relative">
                    <Search className="w-4 h-4 text-[var(--ink-soft)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Filter e.g. PCB, PyTorch..."
                      aria-label="Search projects"
                      className="w-full sm:w-52 pl-9 pr-3 py-2 text-xs rounded-lg border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] placeholder:text-[var(--ink-soft)]/70 focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {filteredProjects.length === 0 ? (
                <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-6 py-12 text-center">
                  <p className="text-sm text-[var(--ink-soft)]">
                    No projects match “{searchQuery}”.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setProjectFilter('all');
                    }}
                    className="mt-3 text-xs font-medium text-[var(--accent)] hover:underline cursor-pointer"
                  >
                    Clear filters
                  </button>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filteredProjects.map((project, idx) => {
                    const spanWide =
                      projectFilter === 'all' && !searchQuery && idx === 0;
                    return (
                      <article
                        key={project.id}
                        onClick={() => setSelectedProject(project)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedProject(project);
                          }
                        }}
                        className={`modern-card modern-card-interactive group rounded-3xl p-6 flex flex-col justify-between gap-5 cursor-pointer text-left ${
                          spanWide ? 'md:col-span-2 lg:col-span-2' : ''
                        }`}
                      >
                        <div className="space-y-3">
                          <div className="flex items-center justify-between gap-2 text-xs text-[var(--ink-soft)]">
                            <span>
                              {project.category === 'hardware' ? 'Hardware' : 'Software & ML'} ·{' '}
                              {project.discipline}
                            </span>
                            <ArrowUpRight className="w-4 h-4 text-[var(--ink-soft)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                          </div>
                          <h3 className="font-serif text-xl font-semibold text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors">
                            {project.title}
                          </h3>
                          <p className="text-sm leading-relaxed text-[var(--ink-soft)]">
                            {project.summary}
                          </p>
                        </div>

                        <div className="pt-4 border-t border-[var(--line)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-soft)]">
                          <span>{project.stack.slice(0, 3).join(' · ')}</span>
                          <span className="font-medium text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors">
                            Details
                          </span>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            {/* INTERACTIVE CORDIC LAB */}
            <section id="cordic" className="scroll-mt-24 pt-20">
              <div className="mb-6">
                <p className="text-xs font-medium text-[var(--copper)]">04. Interactive lab</p>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.035em] text-[var(--ink)] mt-2">
                  Try CORDIC in rotation mode
                </h2>
              </div>
              <CordicLab />
            </section>

            {/* SKILLS & EDUCATION */}
            <section id="skills" className="scroll-mt-24 pt-24">
              <div className="mb-8">
                <p className="text-xs font-medium text-[var(--copper)]">05. Stack &amp; training</p>
                <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.035em] text-[var(--ink)] mt-2">
                  Skills &amp; Education
                </h2>
              </div>

              <div className="grid sm:grid-cols-2 gap-x-12 divide-y divide-[var(--line)] border-t border-b border-[var(--line)]">
                {SKILL_GROUPS.map((group) => (
                  <div key={group.label} className="py-5 sm:py-6">
                    <h3 className="text-xs font-semibold text-[var(--ink-soft)] mb-2">
                      {group.label}
                    </h3>
                    <p className="text-[15px] leading-relaxed text-[var(--ink)]">
                      {group.items.join(' · ')}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 text-sm">
                <div>
                  <span className="font-semibold text-[var(--ink)]">{PROFILE.degree}</span>
                  <span className="text-[var(--ink-soft)]">
                    {' '}
                    — {PROFILE.institution} ({PROFILE.university})
                  </span>
                </div>
                <span className="font-mono text-xs text-[var(--ink-soft)] tabular-nums shrink-0">
                  {PROFILE.years}
                </span>
              </div>
            </section>

            {/* RECENT NOTES PREVIEW */}
            <section id="notes" className="scroll-mt-24 pt-24">
              <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
                <div>
                  <p className="text-xs font-medium text-[var(--copper)]">06. Writing</p>
                  <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.035em] text-[var(--ink)] mt-2">
                    Research notes
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => openBlog()}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent)] hover:underline cursor-pointer whitespace-nowrap"
                >
                  Read all 6 notes
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid md:grid-cols-3 gap-5">
                {BLOG_POSTS.slice(0, 3).map((post) => (
                  <button
                    key={post.slug}
                    type="button"
                    onClick={() => openBlog(post.slug)}
                    className="modern-card modern-card-interactive group text-left rounded-3xl p-6 flex flex-col justify-between gap-4 cursor-pointer"
                  >
                    <div className="space-y-2.5">
                      <div className="text-xs text-[var(--ink-soft)]">
                        {post.date} · {post.readTime}
                      </div>
                      <h3 className="font-serif text-lg font-semibold leading-snug text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors">
                        {post.title}
                      </h3>
                      <p className="text-sm text-[var(--ink-soft)] leading-relaxed">
                        {post.excerpt}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] pt-2">
                      Open note
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </button>
                ))}
              </div>
            </section>

            {/* CONTACT */}
            <section id="contact" className="scroll-mt-24 pt-24">
              <div className="modern-card rounded-3xl p-7 sm:p-10">
                <div className="grid md:grid-cols-12 gap-8 items-center">
                  <div className="md:col-span-7 space-y-3">
                    <p className="text-xs font-medium text-[var(--copper)]">07. Get in touch</p>
                    <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.035em] text-[var(--ink)]">
                      Let’s talk math or hardware.
                    </h2>
                    <p className="text-[15px] text-[var(--ink-soft)] max-w-[52ch]">
                      Always glad to discuss special functions, FPGA architectures, PCB designs, or
                      research collaborations.
                    </p>
                  </div>

                  <div className="md:col-span-5 flex flex-col gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <a
                        href={`mailto:${PROFILE.email}`}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-[var(--accent)] text-white dark:text-[#070d19] hover:opacity-90 transition-opacity whitespace-nowrap"
                      >
                        Email me
                        <ArrowUpRight className="w-4 h-4" />
                      </a>
                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-medium border border-[var(--line-strong)] text-[var(--ink)] hover:border-[var(--accent)] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {emailCopied ? (
                          <>
                            <Check className="w-4 h-4 text-[var(--accent)]" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" />
                            Copy email
                          </>
                        )}
                      </button>
                    </div>
                    <p className="text-xs font-mono text-[var(--ink-soft)]">{PROFILE.email}</p>
                  </div>
                </div>
              </div>
            </section>
          </main>
        </>
      )}

      {/* Footer */}
      <footer className="border-t border-[var(--line)] bg-[var(--bg)]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--ink-soft)]">
          <div>
            © {new Date().getFullYear()} {PROFILE.name} · {PROFILE.location}
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <a href={PROFILE.githubUrl} target="_blank" rel="noreferrer" className="hover:text-[var(--ink)] transition-colors">
              GitHub
            </a>
            <a href={PROFILE.orcidUrl} target="_blank" rel="noreferrer" className="hover:text-[var(--ink)] transition-colors">
              ORCID
            </a>
            <a href={PROFILE.linkedinUrl} target="_blank" rel="noreferrer" className="hover:text-[var(--ink)] transition-colors">
              LinkedIn
            </a>
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-1.5 hover:text-[var(--ink)] transition-colors cursor-pointer"
            >
              {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              {isDark ? 'Light' : 'Dark'}
            </button>
          </div>
        </div>
      </footer>

      {/* Subtle Floating Bottom-Right Utility Controls (Theme + Back to Top) */}
      <div className="fixed right-4 bottom-4 sm:right-6 sm:bottom-6 z-30 flex items-center gap-2">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
          title={isDark ? 'Light mode' : 'Dark mode'}
          className="w-10 h-10 rounded-full border border-[var(--line-strong)] bg-[var(--surface)]/92 backdrop-blur-sm text-[var(--ink)] shadow-sm flex items-center justify-center hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {showBackToTop && (
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Back to top"
            title="Back to top"
            className="w-10 h-10 rounded-full border border-[var(--line-strong)] bg-[var(--surface)]/92 backdrop-blur-sm text-[var(--ink)] shadow-sm flex items-center justify-center hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Seasonal wipeable weather effect synced with calendar & palette */}
      <SeasonalOverlay
        season={resolvedSeason}
        choice={seasonChoice}
        active={seasonActive}
        isDark={isDark}
        onSelectChoice={(next) => {
          setSeasonChoice(next);
          setSeasonActive(true);
        }}
        onToggleActive={() => setSeasonActive((prev) => !prev)}
      />

      {/* Project Detail Modal */}
      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onJumpInternal={(hash) => {
          const target = hash.replace(/^#/, '');
          navigateToSection(target);
        }}
      />
    </div>
  );
}
