import {
  ArrowRight,
  Compass,
  Copy,
  ExternalLink,
  FileText,
  FlaskConical,
  FolderOpen,
  Link2,
  Mail,
  Phone,
  Search,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { FEATURED_PROJECTS, PROFILE, type FeaturedProject } from '../data/portfolio';
import { copyTextSafely } from '../lib/clipboard';
import { buildDesignMailto, buildRecruiterMailto, buildShareUrl } from '../lib/hashRoute';
import type { ActiveView } from './Navbar';
import { EXPERIMENTS, type PlaygroundTab } from './playground/experiments';

type PaletteGroup = 'Navigation' | 'Case Studies' | 'Live Experiments' | 'Quick Actions';

interface PaletteItem {
  id: string;
  group: PaletteGroup;
  title: string;
  subtitle: string;
  keywords: string;
  icon: ReactNode;
  href?: string;
  external?: boolean;
  run?: () => void | Promise<void>;
}

interface CommandPaletteProps {
  open: boolean;
  activeHash: string;
  onClose: () => void;
  onNavigateView: (view: ActiveView, sectionId?: string) => void;
  onOpenProject: (project: FeaturedProject) => void;
  onOpenPlayground: (tab: PlaygroundTab) => void;
  onOpenResume: () => void;
  onNotify: (message: string) => void;
}

const GROUP_ORDER: PaletteGroup[] = [
  'Navigation',
  'Case Studies',
  'Live Experiments',
  'Quick Actions',
];

export function CommandPalette({
  open,
  activeHash,
  onClose,
  onNavigateView,
  onOpenProject,
  onOpenPlayground,
  onOpenResume,
  onNotify,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const itemRefs = useRef<Array<HTMLElement | null>>([]);

  const allItems = useMemo<PaletteItem[]>(() => {
    const navItems: PaletteItem[] = [
      {
        id: 'nav-projects',
        group: 'Navigation',
        title: 'Projects & Hero',
        subtitle: 'Particle Tuner intro and featured case studies',
        keywords: 'home intro hero particle tuner work',
        icon: <Compass className="h-4 w-4" />,
        run: () => onNavigateView('projects', 'screen-hero'),
      },
      {
        id: 'nav-archive',
        group: 'Navigation',
        title: 'Project Archive',
        subtitle: 'Searchable archive including SkyFusionX and Rice Leaf CNN',
        keywords: 'archive table list search skyfusionx cnn dayflow',
        icon: <FolderOpen className="h-4 w-4" />,
        run: () => onNavigateView('projects', 'screen-archive'),
      },
      {
        id: 'nav-playground',
        group: 'Navigation',
        title: 'Interactive Playground',
        subtitle: 'Live embedded apps and local browser labs',
        keywords: 'playground sandbox demo live experiments',
        icon: <FlaskConical className="h-4 w-4" />,
        run: () => onNavigateView('playground'),
      },
      {
        id: 'nav-about',
        group: 'Navigation',
        title: 'About & Bio',
        subtitle: 'Profile, metrics, and engineering focus',
        keywords: 'about bio profile background summary',
        icon: <Compass className="h-4 w-4" />,
        run: () => onNavigateView('about', 'about-intro'),
      },
      {
        id: 'nav-experience',
        group: 'Navigation',
        title: 'Experience',
        subtitle: 'Internships at InternCircle, Novitech, Thiranex, Infosys Springboard',
        keywords: 'work experience internships career resume',
        icon: <Compass className="h-4 w-4" />,
        run: () => onNavigateView('about', 'about-experience'),
      },
      {
        id: 'nav-stack',
        group: 'Navigation',
        title: 'Education & Technical Stack',
        subtitle: 'B.Tech AI & Data Science · languages, ML, and frameworks',
        keywords: 'education degree skills stack tech languages',
        icon: <Compass className="h-4 w-4" />,
        run: () => onNavigateView('about', 'about-stack'),
      },
      {
        id: 'nav-certs',
        group: 'Navigation',
        title: 'Certifications',
        subtitle: 'NPTEL Elite Top 5%, Anthropic, Google Cloud, MongoDB',
        keywords: 'certifications awards badges nptel',
        icon: <Compass className="h-4 w-4" />,
        run: () => onNavigateView('about', 'about-certifications'),
      },
      {
        id: 'nav-contact',
        group: 'Navigation',
        title: 'Contact',
        subtitle: 'Email, phone, resume download, and social links',
        keywords: 'contact hire reach email phone recruiter',
        icon: <Mail className="h-4 w-4" />,
        run: () => onNavigateView('projects', 'screen-contact'),
      },
    ];

    const caseItems: PaletteItem[] = FEATURED_PROJECTS.map((project) => ({
      id: `case-${project.id}`,
      group: 'Case Studies',
      title: project.title,
      subtitle: `${project.subtitle} · ${project.highlightMetric}`,
      keywords: `${project.category} ${project.tech.join(' ')} ${project.summary}`,
      icon: <FolderOpen className="h-4 w-4" />,
      run: () => onOpenProject(project),
    }));

    const experimentItems: PaletteItem[] = EXPERIMENTS.map((exp) => ({
      id: `exp-${exp.id}`,
      group: 'Live Experiments',
      title: exp.label,
      subtitle: exp.title,
      keywords: `${exp.fallbackLanguage} ${exp.fallbackDesc} ${exp.repoName}`,
      icon: <FlaskConical className="h-4 w-4" />,
      run: () => onOpenPlayground(exp.id),
    }));

    const quickItems: PaletteItem[] = [
      {
        id: 'act-resume',
        group: 'Quick Actions',
        title: 'View / Download Resume',
        subtitle: 'ATS-friendly PDF print preview and .txt download',
        keywords: 'resume cv pdf download print recruiter',
        icon: <FileText className="h-4 w-4" />,
        run: () => onOpenResume(),
      },
      {
        id: 'act-mailto',
        group: 'Quick Actions',
        title: 'Email Periyannan (roles / collabs)',
        subtitle: PROFILE.email,
        keywords: 'email mailto compose message recruiter contact personal',
        icon: <Mail className="h-4 w-4" />,
        href: buildRecruiterMailto(),
      },
      {
        id: 'act-mailto-vaelqir',
        group: 'Quick Actions',
        title: `Email ${PROFILE.designStudio} (design studio)`,
        subtitle: PROFILE.designEmail,
        keywords: 'vaelqir design studio email mailto inquiry client',
        icon: <Mail className="h-4 w-4" />,
        href: buildDesignMailto(),
      },
      {
        id: 'act-copy-email',
        group: 'Quick Actions',
        title: 'Copy personal email',
        subtitle: PROFILE.email,
        keywords: 'copy clipboard email address personal',
        icon: <Copy className="h-4 w-4" />,
        run: async () => {
          const ok = await copyTextSafely(PROFILE.email);
          onNotify(ok ? 'Personal email copied to clipboard' : `Copy blocked — ${PROFILE.email}`);
        },
      },
      {
        id: 'act-copy-design-email',
        group: 'Quick Actions',
        title: `Copy ${PROFILE.designStudio} design email`,
        subtitle: PROFILE.designEmail,
        keywords: 'copy clipboard vaelqir design studio email',
        icon: <Copy className="h-4 w-4" />,
        run: async () => {
          const ok = await copyTextSafely(PROFILE.designEmail);
          onNotify(ok ? 'Vaelqir design email copied to clipboard' : `Copy blocked — ${PROFILE.designEmail}`);
        },
      },
      {
        id: 'act-copy-phone',
        group: 'Quick Actions',
        title: 'Copy phone number',
        subtitle: PROFILE.phone,
        keywords: 'copy clipboard phone number call',
        icon: <Phone className="h-4 w-4" />,
        run: async () => {
          const ok = await copyTextSafely(PROFILE.phone);
          onNotify(ok ? 'Phone number copied to clipboard' : `Copy blocked — ${PROFILE.phone}`);
        },
      },
      {
        id: 'act-copy-link',
        group: 'Quick Actions',
        title: 'Copy link to current view',
        subtitle: activeHash || '#projects',
        keywords: 'share url deep link copy hash',
        icon: <Link2 className="h-4 w-4" />,
        run: async () => {
          const shareUrl = buildShareUrl(activeHash || '#projects');
          const ok = await copyTextSafely(shareUrl);
          onNotify(ok ? 'Share link copied to clipboard' : `Copy blocked — ${shareUrl}`);
        },
      },
      {
        id: 'act-github',
        group: 'Quick Actions',
        title: 'Open GitHub profile',
        subtitle: 'github.com/Periyannan35',
        keywords: 'github code repos profile external',
        icon: <ExternalLink className="h-4 w-4" />,
        href: PROFILE.github,
        external: true,
      },
      {
        id: 'act-linkedin',
        group: 'Quick Actions',
        title: 'Open LinkedIn profile',
        subtitle: 'linkedin.com/in/periy35',
        keywords: 'linkedin social profile external',
        icon: <ExternalLink className="h-4 w-4" />,
        href: PROFILE.linkedin,
        external: true,
      },
    ];

    return [...navItems, ...caseItems, ...experimentItems, ...quickItems];
  }, [activeHash, onNavigateView, onNotify, onOpenPlayground, onOpenProject, onOpenResume]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems;
    return allItems.filter((item) =>
      `${item.title} ${item.subtitle} ${item.group} ${item.keywords}`
        .toLowerCase()
        .includes(q),
    );
  }, [allItems, query]);

  const groupedSections = useMemo(() => {
    const sections: Array<{ group: PaletteGroup; items: Array<{ item: PaletteItem; flatIndex: number }> }> = [];
    let flatIndex = 0;
    for (const group of GROUP_ORDER) {
      const groupItems = filteredItems.filter((item) => item.group === group);
      if (groupItems.length === 0) continue;
      sections.push({
        group,
        items: groupItems.map((item) => ({ item, flatIndex: flatIndex++ })),
      });
    }
    return sections;
  }, [filteredItems]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    const prevOverflow = document.body.style.overflow;
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = 'hidden';
    window.setTimeout(() => inputRef.current?.focus(), 0);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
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
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    itemRefs.current[activeIndex]?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, open]);

  if (!open) return null;

  const executeItem = (item: PaletteItem) => {
    onClose();
    if (item.run) {
      void item.run();
      return;
    }
    if (item.href) {
      const a = document.createElement('a');
      a.href = item.href;
      if (item.external) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (filteredItems.length === 0) return;
      setActiveIndex((prev) => (prev + 1) % filteredItems.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (filteredItems.length === 0) return;
      setActiveIndex((prev) => (prev - 1 + filteredItems.length) % filteredItems.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = filteredItems[activeIndex];
      if (target) executeItem(target);
    }
  };

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      className="no-print fixed inset-0 z-50 flex items-start justify-center px-3 pt-[10vh] sm:px-6 sm:pt-[14vh]"
    >
      <div
        onClick={onClose}
        className="modal-backdrop fixed inset-0 bg-[#01030b]/74 backdrop-blur-md"
      />

      <div className="modal-window relative z-10 flex max-h-[min(76dvh,560px)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-300/18 bg-[#040a18]/96 shadow-[0_30px_90px_rgba(0,0,0,0.72)]">
        {/* Search header */}
        <div className="flex items-center gap-3 border-b border-slate-300/12 px-4 py-3.5 sm:px-5">
          <Search className="h-4 w-4 shrink-0 text-sky-300/85" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Jump to a project, case study, lab, or action..."
            aria-label="Search commands"
            className="w-full bg-transparent text-sm text-slate-100 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-slate-300/16 text-slate-400 transition-colors hover:border-sky-300/40 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Results */}
        <div className="flex-1 overflow-y-auto px-2 py-2 sm:px-3">
          {groupedSections.length === 0 ? (
            <p className="px-3 py-10 text-center text-sm text-slate-400">
              No matches for &ldquo;{query}&rdquo;.
            </p>
          ) : (
            groupedSections.map((section) => (
              <div key={section.group} className="mb-2 last:mb-0">
                <p className="px-3 pb-1 pt-2 font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500">
                  {section.group}
                </p>
                <div className="space-y-0.5">
                  {section.items.map(({ item, flatIndex }) => {
                    const isActive = flatIndex === activeIndex;
                    const commonClass = `flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 ${
                      isActive
                        ? 'bg-sky-400/16 text-white'
                        : 'text-slate-300 hover:bg-slate-200/6 hover:text-slate-100'
                    }`;

                    const content = (
                      <>
                        <div className="flex min-w-0 items-center gap-3">
                          <span className={isActive ? 'text-sky-300' : 'text-slate-400'}>
                            {item.icon}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium">{item.title}</p>
                            <p className="truncate text-xs text-slate-400">{item.subtitle}</p>
                          </div>
                        </div>
                        <ArrowRight
                          className={`h-3.5 w-3.5 shrink-0 transition-opacity ${
                            isActive ? 'text-sky-300 opacity-100' : 'opacity-0'
                          }`}
                        />
                      </>
                    );

                    if (item.href) {
                      return (
                        <a
                          key={item.id}
                          ref={(el) => {
                            itemRefs.current[flatIndex] = el;
                          }}
                          href={item.href}
                          target={item.external ? '_blank' : undefined}
                          rel={item.external ? 'noopener noreferrer' : undefined}
                          onMouseEnter={() => setActiveIndex(flatIndex)}
                          onClick={onClose}
                          className={commonClass}
                        >
                          {content}
                        </a>
                      );
                    }

                    return (
                      <button
                        key={item.id}
                        ref={(el) => {
                          itemRefs.current[flatIndex] = el;
                        }}
                        type="button"
                        onMouseEnter={() => setActiveIndex(flatIndex)}
                        onClick={() => executeItem(item)}
                        className={commonClass}
                      >
                        {content}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer hints */}
        <div className="flex items-center justify-between border-t border-slate-300/10 bg-[#02050d]/85 px-4 py-2 text-[11px] text-slate-400">
          <div className="flex items-center gap-3">
            <span>
              <kbd className="rounded border border-slate-300/18 bg-slate-900/80 px-1.5 py-0.5 font-mono text-[10px]">
                ↑↓
              </kbd>{' '}
              Navigate
            </span>
            <span>
              <kbd className="rounded border border-slate-300/18 bg-slate-900/80 px-1.5 py-0.5 font-mono text-[10px]">
                ↵
              </kbd>{' '}
              Open
            </span>
            <span>
              <kbd className="rounded border border-slate-300/18 bg-slate-900/80 px-1.5 py-0.5 font-mono text-[10px]">
                Esc
              </kbd>{' '}
              Close
            </span>
          </div>
          <span className="hidden font-mono text-[10px] text-slate-500 sm:inline">
            ⌘K / Ctrl+K
          </span>
        </div>
      </div>
    </div>
  );
}
