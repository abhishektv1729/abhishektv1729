import { useEffect } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import type { Project } from '../data/portfolio';

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
  onJumpInternal: (hash: string) => void;
}

export function ProjectModal({ project, onClose, onJumpInternal }: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#050b16]/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={onClose}
    >
      <div
        className="animate-rise w-full max-w-xl rounded-2xl border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[var(--line)]">
          <div>
            <p className="text-xs text-[var(--ink-soft)] mb-1">
              {project.category === 'hardware' ? 'Hardware' : 'Software & ML'} · {project.discipline}
            </p>
            <h3 id="project-modal-title" className="text-xl font-serif font-semibold text-[var(--ink)]">
              {project.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="w-9 h-9 rounded-lg border border-[var(--line)] flex items-center justify-center text-[var(--ink-soft)] hover:text-[var(--ink)] hover:border-[var(--line-strong)] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-5">
          <p className="text-[15px] leading-relaxed text-[var(--ink)]">{project.summary}</p>

          <div>
            <h4 className="text-xs font-semibold text-[var(--ink-soft)] mb-2.5">
              Implementation notes
            </h4>
            <ul className="space-y-2 text-sm text-[var(--ink-soft)] leading-relaxed">
              {project.details.map((detail, idx) => (
                <li key={idx} className="flex gap-2.5">
                  <span className="text-[var(--copper)] font-mono text-xs mt-1 shrink-0">
                    0{idx + 1}
                  </span>
                  <span>{detail}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-4 border-t border-[var(--line)] text-xs text-[var(--ink-soft)]">
            <span className="font-medium text-[var(--ink)]">Tools &amp; methods: </span>
            {project.stack.join(' · ')}
          </div>
        </div>

        {/* Footer links */}
        <div className="px-6 py-4 bg-[var(--surface-subtle)]/50 border-t border-[var(--line)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            {project.links.length > 0 ? (
              project.links.map((link) =>
                link.internalHash ? (
                  <button
                    key={link.label}
                    type="button"
                    onClick={() => {
                      onClose();
                      onJumpInternal(link.internalHash!);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-[var(--accent)] text-white dark:text-[#070d19] hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    {link.label}
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <a
                    key={link.label}
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium border border-[var(--line-strong)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
                  >
                    {link.label}
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )
              )
            ) : (
              <span className="text-xs text-[var(--ink-soft)]">Local bench / lab prototype</span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-medium text-[var(--ink-soft)] hover:text-[var(--ink)] cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
