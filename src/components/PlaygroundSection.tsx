import {
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Github,
  Link2,
  Loader2,
  Maximize2,
  Minimize2,
  RotateCw,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { copyTextSafely } from '../lib/clipboard';
import { buildShareUrl } from '../lib/hashRoute';
import { EXPERIMENTS, type GitHubRepoInfo, type PlaygroundTab } from './playground/experiments';
import { AgronomyDemo, AudioSynthDemo, EntropyInspectorDemo } from './playground/LocalLabs';

export type { PlaygroundTab };

interface PlaygroundSectionProps {
  activeTab: PlaygroundTab;
  onTabChange: (tab: PlaygroundTab) => void;
}

function safeGitHubRepoUrl(candidate: string | undefined, fallback: string): string {
  if (!candidate) return fallback;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'https:' && parsed.hostname === 'github.com') {
      return parsed.toString();
    }
  } catch {
    // Fall back to curated repository URL
  }
  return fallback;
}

export function PlaygroundSection({ activeTab, onTabChange }: PlaygroundSectionProps) {
  const [repoMap, setRepoMap] = useState<Record<string, GitHubRepoInfo>>({});
  const [viewMode, setViewMode] = useState<'live' | 'lab'>('live');
  const [frameKey, setFrameKey] = useState(0);
  const [frameLoading, setFrameLoading] = useState(true);
  const [frameSlow, setFrameSlow] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch('https://api.github.com/users/Periyannan35/repos?sort=updated&per_page=100')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: GitHubRepoInfo[] | null) => {
        if (cancelled || !Array.isArray(data)) return;
        const map: Record<string, GitHubRepoInfo> = {};
        data.forEach((repo) => {
          map[repo.name.toLowerCase()] = repo;
        });
        setRepoMap(map);
      })
      .catch(() => {
        // Silently keep verified fallback metadata if GitHub API is rate-limited
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const currentIdx = useMemo(() => {
    const idx = EXPERIMENTS.findIndex((item) => item.id === activeTab);
    return idx >= 0 ? idx : 0;
  }, [activeTab]);

  const current = EXPERIMENTS[currentIdx];
  const liveMeta = repoMap[current.repoName.toLowerCase()];

  useEffect(() => {
    setViewMode(current.defaultMode);
    setFrameLoading(current.defaultMode === 'live' && current.embeddable);
    setFrameSlow(false);
    setLinkCopied(false);
  }, [current.id, current.defaultMode, current.embeddable]);

  const showLiveIframe = current.embeddable && viewMode === 'live';

  useEffect(() => {
    if (!showLiveIframe || !frameLoading) {
      setFrameSlow(false);
      return;
    }
    const timer = window.setTimeout(() => setFrameSlow(true), 8000);
    return () => window.clearTimeout(timer);
  }, [showLiveIframe, frameLoading, current.id, frameKey]);

  const goPrev = useCallback(() => {
    const nextIdx = (currentIdx - 1 + EXPERIMENTS.length) % EXPERIMENTS.length;
    onTabChange(EXPERIMENTS[nextIdx].id);
  }, [currentIdx, onTabChange]);

  const goNext = useCallback(() => {
    const nextIdx = (currentIdx + 1) % EXPERIMENTS.length;
    onTabChange(EXPERIMENTS[nextIdx].id);
  }, [currentIdx, onTabChange]);

  const reloadFrame = () => {
    setFrameLoading(true);
    setFrameSlow(false);
    setFrameKey((prev) => prev + 1);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
      if (e.key === 'Escape' && expanded) {
        setExpanded(false);
        return;
      }
      if (typing) return;
      if (e.key === 'ArrowRight' && e.altKey) goNext();
      if (e.key === 'ArrowLeft' && e.altKey) goPrev();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [expanded, goNext, goPrev]);

  const displayLang = liveMeta?.language || current.fallbackLanguage;
  const displayUpdated = (liveMeta?.pushed_at || current.fallbackUpdated).slice(0, 10);
  const displayDesc = liveMeta?.description || current.fallbackDesc;

  const stageContent = (
    <div
      className={
        expanded
          ? 'fixed inset-3 z-50 flex flex-col overflow-hidden rounded-2xl border border-slate-300/20 bg-[#030712]/98 shadow-[0_30px_90px_rgba(0,0,0,0.75)] backdrop-blur-xl sm:inset-5'
          : 'playground-stage mt-4 flex h-[calc(100dvh-236px)] min-h-[400px] max-h-[820px] flex-col overflow-hidden rounded-2xl border border-slate-300/14 bg-[#030712]/88 shadow-[0_24px_70px_rgba(0,0,0,0.5)] backdrop-blur-xl sm:mt-5 sm:h-[calc(100dvh-250px)] sm:min-h-[500px]'
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-300/12 bg-[#040a18]/95 px-3 py-2.5 sm:px-4">
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous live experiment"
              data-cursor-label="Prev"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300/14 bg-[#02050d] text-slate-300 transition-colors hover:border-sky-300/45 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next live experiment"
              data-cursor-label="Next"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300/14 bg-[#02050d] text-slate-300 transition-colors hover:border-sky-300/45 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <span className="hidden font-mono text-[11px] tabular-nums text-slate-500 sm:inline">
            {currentIdx + 1}/{EXPERIMENTS.length}
          </span>

          <div className="hidden min-w-0 truncate rounded-lg border border-slate-300/10 bg-[#02050d]/90 px-3 py-1 font-mono text-[11px] text-slate-300 sm:block">
            <span className="truncate">{showLiveIframe ? current.liveUrl.replace(/^https?:\/\//, '') : `local://${current.repoName.toLowerCase()}-lab`}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {current.embeddable && current.hasLab && (
            <div className="inline-flex rounded-lg border border-slate-300/12 bg-[#02050d] p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => {
                  setViewMode('live');
                  setFrameLoading(true);
                  setFrameSlow(false);
                }}
                className={`whitespace-nowrap rounded-md px-2.5 py-1 font-medium transition-colors ${
                  viewMode === 'live' ? 'bg-sky-400/20 text-sky-100' : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                Live App
              </button>
              <button
                type="button"
                onClick={() => setViewMode('lab')}
                className={`whitespace-nowrap rounded-md px-2.5 py-1 font-medium transition-colors ${
                  viewMode === 'lab' ? 'bg-sky-400/20 text-sky-100' : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                Quick Lab
              </button>
            </div>
          )}

          {showLiveIframe && (
            <button
              type="button"
              onClick={reloadFrame}
              aria-label="Reload embedded app"
              title="Reload app"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300/14 bg-[#02050d] text-slate-300 transition-colors hover:border-sky-300/45 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
            >
              <RotateCw className="h-3.5 w-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={async () => {
              const ok = await copyTextSafely(buildShareUrl(`#playground/${current.id}`));
              if (ok) {
                setLinkCopied(true);
                window.setTimeout(() => setLinkCopied(false), 2000);
              }
            }}
            aria-label={`Copy shareable link to ${current.label}`}
            title={linkCopied ? 'Link copied!' : 'Copy direct link'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300/14 bg-[#02050d] text-slate-300 transition-colors hover:border-sky-300/45 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
          >
            {linkCopied ? <Check className="h-3.5 w-3.5 text-sky-300" /> : <Link2 className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-label={expanded ? 'Exit expanded view' : 'Expand inside window'}
            title={expanded ? 'Exit expanded view (Esc)' : 'Expand inside screen'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300/14 bg-[#02050d] text-slate-300 transition-colors hover:border-sky-300/45 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
          >
            {expanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </button>

          <a
            href={safeGitHubRepoUrl(liveMeta?.html_url, current.repoUrl)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`View ${current.label} source on GitHub`}
            title="GitHub repository"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300/14 bg-[#02050d] text-slate-300 transition-colors hover:border-sky-300/45 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
          >
            <Github className="h-3.5 w-3.5" />
          </a>

          <a
            href={current.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${current.label} in new tab`}
            title="Open live site"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300/14 bg-[#02050d] text-slate-300 transition-colors hover:border-sky-300/45 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      <div className="relative min-h-0 flex-1 bg-[#02050d]">
        {showLiveIframe ? (
          <>
            {frameLoading && (
              <div className="pointer-events-auto absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#02050d]/95 px-6 text-center">
                <Loader2 className="h-5 w-5 animate-spin text-sky-300" />
                <span className="font-mono text-xs text-slate-400">
                  Loading {current.label} from live deployment...
                </span>
                {frameSlow && (
                  <p className="max-w-sm text-xs leading-relaxed text-slate-400">
                    Taking longer than usual. Some deployments sleep or block framing —{' '}
                    <a
                      href={current.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sky-200 underline underline-offset-4 hover:text-white"
                    >
                      open {current.label} directly
                    </a>
                    {current.hasLab ? ' or switch to Quick Lab above.' : '.'}
                  </p>
                )}
              </div>
            )}
            <iframe
              key={`${current.id}-${frameKey}`}
              src={current.liveUrl}
              title={current.title}
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-downloads allow-modals"
              allow="autoplay; microphone; clipboard-write; fullscreen"
              referrerPolicy="no-referrer"
              onLoad={() => {
                setFrameLoading(false);
                setFrameSlow(false);
              }}
              className="h-full w-full border-0 bg-[#02050d]"
            />
          </>
        ) : current.id === 'audio' ? (
          <AudioSynthDemo />
        ) : current.id === 'entropy' ? (
          <EntropyInspectorDemo />
        ) : (
          <AgronomyDemo embedNote={current.embedNote} />
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-300/10 bg-[#040a18]/90 px-4 py-2 text-xs text-slate-400">
        <p className="truncate">
          <span className="font-medium text-slate-200">{current.title}</span>
          <span aria-hidden="true"> — </span>
          <span>{displayDesc}</span>
        </p>
        <div className="flex shrink-0 items-center gap-3 font-mono text-[11px] tabular-nums text-slate-400">
          <span className="text-sky-200/90">{displayLang}</span>
          <span aria-hidden="true">·</span>
          <span>Updated {displayUpdated}</span>
        </div>
      </div>
    </div>
  );

  return (
    <section id="playground" className="mx-auto max-w-7xl px-5 pb-10 pt-2 md:px-10">
      <div className="playground-header flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-sky-300/90">
            Live Experiments · Connected to GitHub
          </p>
          <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-slate-50 sm:text-3xl">
            Run Real Projects Inside This Screen
          </h2>
        </div>

        <div
          role="tablist"
          aria-label="Live GitHub experiments"
          className="flex max-w-full items-center gap-1 overflow-x-auto rounded-xl border border-slate-300/14 bg-[#040a18]/80 p-1 backdrop-blur-md"
        >
          {EXPERIMENTS.map((item) => {
            const active = item.id === current.id;
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => onTabChange(item.id)}
                className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 ${
                  active
                    ? 'bg-sky-400/20 text-sky-50'
                    : 'text-slate-400 hover:bg-slate-800/45 hover:text-slate-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {expanded && (
        <div
          onClick={() => setExpanded(false)}
          className="fixed inset-0 z-40 bg-[#01030b]/78 backdrop-blur-md"
        />
      )}

      {stageContent}
    </section>
  );
}
