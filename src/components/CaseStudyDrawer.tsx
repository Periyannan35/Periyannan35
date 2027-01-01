import { ArrowUpRight, Check, FlaskConical, Github, Link2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { FEATURED_PROJECTS, type FeaturedProject } from '../data/portfolio';
import { copyTextSafely } from '../lib/clipboard';
import { buildShareUrl } from '../lib/hashRoute';
import type { PlaygroundTab } from './PlaygroundSection';

interface CaseStudyDrawerProps {
  project: FeaturedProject | null;
  onSelectProject: (project: FeaturedProject) => void;
  onClose: () => void;
  onOpenPlayground: (tab: PlaygroundTab) => void;
}

export function CaseStudyDrawer({
  project,
  onSelectProject,
  onClose,
  onOpenPlayground,
}: CaseStudyDrawerProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const scrollBodyRef = useRef<HTMLDivElement | null>(null);
  const [imgFailed, setImgFailed] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  useEffect(() => {
    setImgFailed(false);
    setLinkCopied(false);
    if (scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = 0;
    }
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        ).filter((el) => el.offsetParent !== null);
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      previouslyFocused?.focus();
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 md:p-10"
    >
      {/* Blurred backdrop */}
      <div
        onClick={onClose}
        className="modal-backdrop fixed inset-0 bg-[#01030b]/72 backdrop-blur-md"
      />

      {/* Centered shell matching yichenxie.com: floating tabs above rounded window */}
      <div className="modal-window relative z-10 flex h-[min(92dvh,860px)] w-full max-w-[1140px] flex-col">
        {/* Top floating project tab bar */}
        <div className="mb-3 flex items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Switch project case study"
            className="flex max-w-full items-center gap-2 overflow-x-auto pb-0.5"
          >
            {FEATURED_PROJECTS.map((item) => {
              const active = item.id === project.id;
              return (
                <button
                  key={item.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => onSelectProject(item)}
                  className={`whitespace-nowrap shrink-0 rounded-full border px-4 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 sm:text-[13px] ${
                    active
                      ? 'border-sky-300/45 bg-sky-400/20 text-sky-50'
                      : 'border-slate-300/16 bg-[#050c1d]/88 text-slate-300 hover:border-slate-300/32 hover:text-white'
                  }`}
                >
                  {item.title}
                </button>
              );
            })}
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close case study window"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-300/20 bg-[#050c1d]/90 text-slate-200 transition-colors hover:border-sky-300/45 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Rounded Case Study Window */}
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[26px] border border-slate-300/16 bg-[#040a18]/96 shadow-[0_30px_90px_rgba(0,0,0,0.6)]">
          <div ref={scrollBodyRef} className="modal-body flex-1 overflow-y-auto px-5 py-6 md:px-12 md:py-10">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
              {/* Header & Summary */}
              <div className="lg:col-span-5">
                <p className="text-xs text-slate-400">
                  <span className="font-mono tabular-nums text-sky-300/90">{project.index}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{project.category}</span>
                  <span aria-hidden="true"> · </span>
                  <span className="font-mono tabular-nums">{project.year}</span>
                </p>

                <h2
                  id="case-modal-title"
                  className="mt-3 text-3xl font-semibold tracking-tight text-slate-50 sm:text-4xl"
                >
                  {project.title}
                </h2>
                <p className="mt-1.5 font-serif text-xl italic text-slate-300">
                  {project.subtitle}
                </p>

                <p className="mt-5 text-[15px] leading-relaxed text-slate-200">
                  {project.summary}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-sky-400 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
                  >
                    Open live site
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>

                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-slate-300/20 px-4 py-2 text-xs font-medium text-slate-100 transition-colors hover:border-slate-300/40 hover:bg-slate-800/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
                  >
                    <Github className="h-3.5 w-3.5" />
                    Source
                  </a>

                  {project.playgroundLink && (
                    <button
                      type="button"
                      onClick={() => {
                        const tab = project.playgroundLink!;
                        onClose();
                        onOpenPlayground(tab);
                      }}
                      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-sky-300/30 bg-sky-400/12 px-4 py-2 text-xs font-medium text-sky-100 transition-colors hover:bg-sky-400/22 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
                    >
                      <FlaskConical className="h-3.5 w-3.5" />
                      Try in Playground
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={async () => {
                      const ok = await copyTextSafely(buildShareUrl(`#case/${project.id}`));
                      if (ok) {
                        setLinkCopied(true);
                        window.setTimeout(() => setLinkCopied(false), 2000);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-slate-300/20 px-4 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-sky-300/40 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
                  >
                    {linkCopied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-sky-300" />
                        Link copied
                      </>
                    ) : (
                      <>
                        <Link2 className="h-3.5 w-3.5" />
                        Copy link
                      </>
                    )}
                  </button>
                </div>

                <dl className="mt-8 space-y-3 border-t border-slate-300/12 pt-5 text-xs">
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-slate-400">Highlight</dt>
                    <dd className="font-mono tabular-nums text-sky-200">{project.highlightMetric}</dd>
                  </div>
                  <div className="flex flex-col gap-1">
                    <dt className="text-slate-400">Stack</dt>
                    <dd className="text-slate-200">{project.tech.join(' · ')}</dd>
                  </div>
                </dl>
              </div>

              {/* Hero Media & Narrative */}
              <div className="lg:col-span-7">
                <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl border border-slate-300/12 bg-[#02050c]">
                  {imgFailed ? (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0b1f44] via-[#061229] to-[#02040a] p-6 text-center">
                      <span className="font-serif text-3xl text-slate-100">{project.title}</span>
                      <span className="mt-1 text-sm text-slate-400">{project.subtitle}</span>
                    </div>
                  ) : (
                    <img
                      src={project.image}
                      alt={project.imageAlt}
                      referrerPolicy="no-referrer"
                      onError={() => setImgFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>

                <div className="mt-8 space-y-7">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-100">Problem &amp; Motivation</h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                      {project.challenge}
                    </p>
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-slate-100">System Architecture</h3>
                    <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-300">
                      {project.architecture.map((point, idx) => (
                        <li key={point} className="flex gap-3">
                          <span className="mt-0.5 shrink-0 font-mono text-xs tabular-nums text-sky-300/80">
                            0{idx + 1}.
                          </span>
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-slate-100">Outcomes</h3>
                    <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-300">
                      {project.outcomes.map((item) => (
                        <li key={item} className="flex gap-3">
                          <span aria-hidden="true" className="text-sky-300/75">
                            —
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
