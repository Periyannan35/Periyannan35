import { Search } from 'lucide-react';
import { PROFILE } from '../data/portfolio';

export type ActiveView = 'projects' | 'playground' | 'about';

interface NavbarProps {
  activeView: ActiveView;
  onChangeView: (view: ActiveView) => void;
  onJumpContact: () => void;
  onOpenPalette?: () => void;
}

export function Navbar({ activeView, onChangeView, onJumpContact, onOpenPalette }: NavbarProps) {
  const navItems: Array<{ id: ActiveView; label: string }> = [
    { id: 'projects', label: 'Projects' },
    { id: 'playground', label: 'Playground' },
    { id: 'about', label: 'About' },
  ];

  return (
    <header className="site-header no-print pointer-events-none fixed inset-x-0 top-0 z-40 px-4 pt-3.5 sm:px-5 sm:pt-5 md:px-12 md:pt-8">
      <div className="flex items-center justify-between gap-2 sm:gap-6">
        {/* Zone 1: Minimal single-element brand wordmark */}
        <button
          type="button"
          onClick={() => onChangeView('projects')}
          className="pointer-events-auto whitespace-nowrap shrink-0 font-serif text-[16px] font-normal tracking-tight text-slate-50 transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 focus-visible:ring-offset-4 focus-visible:ring-offset-[#02050f] sm:text-[19px]"
        >
          {PROFILE.name}
        </button>

        {/* Zone 2 & 3: Frosted floating dock mirroring yichenxie.com */}
        <nav
          aria-label="Primary"
          className="frosted-dock pointer-events-auto flex items-center gap-0.5 rounded-full px-1 py-1 sm:gap-1 sm:px-1.5 sm:py-1.5"
        >
          {navItems.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeView(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`whitespace-nowrap shrink-0 rounded-full px-2.5 py-1.5 text-[11px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 sm:px-4 sm:text-[13px] ${
                  active
                    ? 'bg-sky-400/18 text-sky-50'
                    : 'text-slate-300 hover:bg-slate-200/8 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}

          <button
            type="button"
            onClick={onJumpContact}
            className="hidden whitespace-nowrap shrink-0 rounded-full px-4 py-1.5 text-[13px] font-medium text-sky-200 transition-colors duration-150 hover:bg-sky-400/16 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 sm:inline-flex"
          >
            Contact
          </button>

          {onOpenPalette && (
            <button
              type="button"
              onClick={onOpenPalette}
              aria-label="Open command palette (Ctrl+K or Command+K)"
              title="Search & jump (⌘K)"
              className="ml-0.5 inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-slate-300/16 bg-slate-900/50 px-2.5 py-1.5 text-[11px] font-medium text-slate-300 transition-colors duration-150 hover:border-sky-300/40 hover:bg-sky-400/12 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 sm:px-3"
            >
              <Search className="h-3.5 w-3.5 text-sky-300/85" />
              <span className="hidden font-mono text-[10px] tracking-wide text-slate-400 md:inline">
                ⌘K
              </span>
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
