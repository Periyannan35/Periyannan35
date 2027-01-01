import { useEffect, useState } from 'react';
import { PROFILE } from '../data/portfolio';

function formatIST(): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
      timeZoneName: 'short',
    }).format(new Date());
  } catch {
    return new Date().toLocaleTimeString();
  }
}

export function SiteFooter() {
  const [time, setTime] = useState<string>(() => formatIST());

  useEffect(() => {
    const id = window.setInterval(() => {
      setTime(formatIST());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="site-footer pointer-events-none fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-2 bg-gradient-to-t from-[#01030a]/85 via-[#01030a]/45 to-transparent px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-5 text-[10px] tracking-[0.03em] text-slate-400/85 sm:text-[11px] sm:tracking-[0.04em] md:px-12 md:pb-5">
      <span className="inline-flex min-w-0 items-baseline gap-1.5 whitespace-nowrap sm:gap-2">
        <span className="hidden sm:inline">My local time</span>
        <span className="font-mono tabular-nums text-slate-300/90">{time}</span>
      </span>
      <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap sm:gap-2">
        <a
          href={`mailto:${PROFILE.designEmail}?subject=${encodeURIComponent('Design Inquiry — Vaelqir')}`}
          aria-label={`Email ${PROFILE.designStudio} at ${PROFILE.designEmail}`}
          title={PROFILE.designEmail}
          className="pointer-events-auto transition-colors hover:text-sky-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
        >
          Designed by {PROFILE.designStudio}
        </a>
        <span aria-hidden="true" className="opacity-45">·</span>
        <span className="hidden sm:inline">© {new Date().getFullYear()} {PROFILE.name}</span>
        <span className="sm:hidden">© {new Date().getFullYear()}</span>
      </span>
    </div>
  );
}
