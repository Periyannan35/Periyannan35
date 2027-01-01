/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { ArchiveSection } from './components/ArchiveSection';
import { CaseStudyDrawer } from './components/CaseStudyDrawer';
import { CommandPalette } from './components/CommandPalette';
import { ContactSection } from './components/ContactSection';
import { CosmicBackground } from './components/CosmicBackground';
import { CustomCursor } from './components/CustomCursor';
import { LiquidFluidOverlay } from './components/LiquidFluidOverlay';
import { Navbar, type ActiveView } from './components/Navbar';
import { ParticleTunerHero } from './components/ParticleTunerHero';
import { PlaygroundSection, type PlaygroundTab } from './components/PlaygroundSection';
import { ProjectShowcase } from './components/ProjectShowcase';
import { ResumeModal } from './components/ResumeModal';
import { SiteFooter } from './components/SiteFooter';
import { FEATURED_PROJECTS, type FeaturedProject } from './data/portfolio';
import { parseHashRoute, pushHash, setHashSilently } from './lib/hashRoute';
import { getRenderMode } from './lib/renderMode';

const PROJECT_SCREENS = [
  { id: 'screen-hero', label: 'Intro' },
  ...FEATURED_PROJECTS.map((p) => ({ id: `screen-${p.id}`, label: p.title })),
  { id: 'screen-archive', label: 'Archive' },
  { id: 'screen-contact', label: 'Contact' },
];

const ABOUT_SCREENS = [
  { id: 'about-intro', label: 'Bio' },
  { id: 'about-experience', label: 'Experience' },
  { id: 'about-stack', label: 'Education & Stack' },
  { id: 'about-certifications', label: 'Certifications' },
  { id: 'screen-contact', label: 'Contact' },
];

function getInitialState() {
  const parsed = parseHashRoute(window.location.hash);
  const initialProject = parsed.projectId
    ? FEATURED_PROJECTS.find((item) => item.id === parsed.projectId) ?? null
    : null;
  return {
    view: parsed.view,
    playgroundTab: parsed.playgroundTab ?? ('audio' as PlaygroundTab),
    project: initialProject,
    sectionId: parsed.sectionId,
  };
}

export default function App() {
  const initial = useMemo(getInitialState, []);
  const [activeView, setActiveView] = useState<ActiveView>(initial.view);
  const [activeProject, setActiveProject] = useState<FeaturedProject | null>(initial.project);
  const [playgroundTab, setPlaygroundTab] = useState<PlaygroundTab>(initial.playgroundTab);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeScreenIdx, setActiveScreenIdx] = useState(0);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const notify = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 2800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const currentScreens = useMemo(() => {
    if (activeView === 'projects') return PROJECT_SCREENS;
    if (activeView === 'about') return ABOUT_SCREENS;
    return [];
  }, [activeView]);

  const activeHash = useMemo(() => {
    if (activeProject) return `#case/${activeProject.id}`;
    if (activeView === 'playground') return `#playground/${playgroundTab}`;
    if (activeView === 'about') return '#about';
    return '#projects';
  }, [activeProject, activeView, playgroundTab]);

  // Initial scroll to deep-linked section anchor on first load
  useEffect(() => {
    if (!initial.sectionId || initial.sectionId === 'screen-hero') return;
    const timer = window.setTimeout(() => {
      document.getElementById(initial.sectionId!)?.scrollIntoView({ behavior: 'auto', block: 'start' });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [initial.sectionId]);

  // Sync browser Back/Forward hash navigation
  useEffect(() => {
    const handleHashChange = () => {
      const parsed = parseHashRoute(window.location.hash);
      setActiveView(parsed.view);
      if (parsed.playgroundTab) {
        setPlaygroundTab(parsed.playgroundTab);
      }
      if (parsed.projectId) {
        const match = FEATURED_PROJECTS.find((item) => item.id === parsed.projectId) ?? null;
        setActiveProject(match);
      } else {
        setActiveProject(null);
      }
      if (parsed.sectionId && !parsed.projectId) {
        window.setTimeout(() => {
          document.getElementById(parsed.sectionId!)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 70);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Enable exact 1-scroll = 1-screen vertical snapping on both Projects and About views
  useEffect(() => {
    const shouldSnap =
      getRenderMode() !== 'static' &&
      (activeView === 'projects' || activeView === 'about') &&
      !activeProject &&
      !paletteOpen &&
      !resumeOpen;
    document.documentElement.classList.toggle('snap-enabled', shouldSnap);
    return () => {
      document.documentElement.classList.remove('snap-enabled');
    };
  }, [activeView, activeProject, paletteOpen, resumeOpen]);

  // Track active screen index for the right-edge dot rail
  useEffect(() => {
    if (currentScreens.length === 0) return;

    const onScroll = () => {
      setIsScrolled(window.scrollY > window.innerHeight * 0.42);

      let closestIdx = 0;
      let closestDist = Infinity;
      currentScreens.forEach((screen, idx) => {
        const el = document.getElementById(screen.id);
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const centerDist = Math.abs(rect.top + rect.height / 2 - window.innerHeight / 2);
        if (centerDist < closestDist) {
          closestDist = centerDist;
          closestIdx = idx;
        }
      });
      setActiveScreenIdx(closestIdx);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [currentScreens]);

  const scrollToScreen = useCallback((id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setHashSilently(`#${id}`);
  }, []);

  // Global shortcuts: Cmd/Ctrl+K Command Palette & arrow-key / j / k screen stepping
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
        return;
      }

      if (paletteOpen || resumeOpen || activeProject) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const target = e.target as HTMLElement | null;
      const isInteractive =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (isInteractive) return;

      if (currentScreens.length === 0) return;

      const key = e.key;
      if (key === 'ArrowDown' || key === 'PageDown' || key === 'j') {
        e.preventDefault();
        const nextIdx = Math.min(currentScreens.length - 1, activeScreenIdx + 1);
        if (nextIdx !== activeScreenIdx) {
          scrollToScreen(currentScreens[nextIdx].id);
        }
      } else if (key === 'ArrowUp' || key === 'PageUp' || key === 'k') {
        e.preventDefault();
        const prevIdx = Math.max(0, activeScreenIdx - 1);
        if (prevIdx !== activeScreenIdx) {
          scrollToScreen(currentScreens[prevIdx].id);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeProject, activeScreenIdx, currentScreens, paletteOpen, resumeOpen, scrollToScreen]);

  const handleChangeView = useCallback((view: ActiveView, sectionId?: string) => {
    setActiveProject(null);
    setActiveView(view);
    if (view === 'playground') {
      pushHash(`#playground/${playgroundTab}`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (sectionId) {
      pushHash(`#${sectionId}`);
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 90);
      return;
    }

    setActiveScreenIdx(0);
    pushHash(`#${view}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [playgroundTab]);

  const handleSelectProject = useCallback((project: FeaturedProject) => {
    setActiveView('projects');
    setActiveProject(project);
    pushHash(`#case/${project.id}`);
  }, []);

  const handleCloseProject = useCallback(() => {
    setActiveProject(null);
    setHashSilently('#projects');
  }, []);

  const handlePlaygroundTabChange = useCallback((tab: PlaygroundTab) => {
    setPlaygroundTab(tab);
    setHashSilently(`#playground/${tab}`);
  }, []);

  const handleJumpContact = useCallback(() => {
    if (activeView === 'projects' || activeView === 'about') {
      scrollToScreen('screen-contact');
      return;
    }
    setActiveView('about');
    pushHash('#screen-contact');
    window.setTimeout(() => {
      document.getElementById('screen-contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 90);
  }, [activeView, scrollToScreen]);

  const handleOpenPlayground = useCallback((tab: PlaygroundTab) => {
    setActiveProject(null);
    setPlaygroundTab(tab);
    setActiveView('playground');
    pushHash(`#playground/${tab}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div id="top" className="isolate relative min-h-screen text-slate-100">
      <CosmicBackground />
      {getRenderMode() === 'full' && <LiquidFluidOverlay />}
      {getRenderMode() === 'full' && <CustomCursor />}

      <Navbar
        activeView={activeView}
        onChangeView={handleChangeView}
        onJumpContact={handleJumpContact}
        onOpenPalette={() => setPaletteOpen(true)}
      />

      {activeView === 'projects' && (
        <main className="relative z-10">
          <ParticleTunerHero isScrolled={isScrolled} />
          <ProjectShowcase onSelectProject={handleSelectProject} />
          <ArchiveSection />
          <ContactSection fullScreen onOpenResume={() => setResumeOpen(true)} />
        </main>
      )}

      {activeView === 'about' && (
        <main className="relative z-10">
          <AboutSection />
          <ContactSection fullScreen onOpenResume={() => setResumeOpen(true)} />
        </main>
      )}

      {activeView === 'playground' && (
        <main className="playground-main relative z-10 min-h-screen pb-16 pt-20 md:pt-24">
          <PlaygroundSection activeTab={playgroundTab} onTabChange={handlePlaygroundTabChange} />
          <div className="mx-auto max-w-7xl px-5 pb-4 md:px-10">
            <button
              type="button"
              onClick={() => handleChangeView('projects')}
              className="frosted-dock inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-sky-300/40 hover:text-white"
            >
              ← Return to Particle Tuner hero
            </button>
          </div>
        </main>
      )}

      {/* Dynamic right-edge vertical screen dot pagination for Projects & About */}
      {currentScreens.length > 0 && (
        <nav
          aria-label="Screen pagination"
          className="screen-dot-rail no-print fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col gap-4 md:right-8 md:flex"
        >
          {currentScreens.map((screen, idx) => {
            const active = idx === activeScreenIdx;
            return (
              <button
                key={screen.id}
                type="button"
                onClick={() => scrollToScreen(screen.id)}
                aria-label={`Jump to ${screen.label}`}
                aria-current={active ? 'true' : undefined}
                data-cursor-label={screen.label}
                title={screen.label}
                className={`relative h-[7px] w-[7px] rounded-full bg-slate-100 transition-opacity duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/80 ${
                  active ? 'work-dot-ring opacity-100' : 'opacity-28 hover:opacity-75'
                }`}
              />
            );
          })}
        </nav>
      )}

      <SiteFooter />

      <CaseStudyDrawer
        project={activeProject}
        onSelectProject={handleSelectProject}
        onClose={handleCloseProject}
        onOpenPlayground={handleOpenPlayground}
      />

      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />

      <CommandPalette
        open={paletteOpen}
        activeHash={activeHash}
        onClose={() => setPaletteOpen(false)}
        onNavigateView={handleChangeView}
        onOpenProject={handleSelectProject}
        onOpenPlayground={handleOpenPlayground}
        onOpenResume={() => setResumeOpen(true)}
        onNotify={notify}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-14 left-1/2 z-50 -translate-x-1/2 rounded-lg border border-sky-300/30 bg-[#07142b]/95 px-4 py-2.5 text-xs font-medium text-sky-100 shadow-lg backdrop-blur-md sm:bottom-10"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
