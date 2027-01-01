import { Download, Printer, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import {
  CERTIFICATIONS,
  EDUCATION,
  EXPERIENCE,
  FEATURED_PROJECTS,
  PROFILE,
  SKILL_GROUPS,
} from '../data/portfolio';

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
}

function buildPlainTextResume(): string {
  const lines: string[] = [
    PROFILE.name.toUpperCase(),
    PROFILE.role,
    `${PROFILE.location} | ${PROFILE.email} | ${PROFILE.phone}`,
    `GitHub: ${PROFILE.github} | LinkedIn: ${PROFILE.linkedin}`,
    'Portfolio: https://periyannan35.github.io/Periyannan35/',
    '',
    'SUMMARY',
    '-------',
    PROFILE.positioning,
    '',
    'EXPERIENCE',
    '----------',
  ];

  EXPERIENCE.forEach((item) => {
    lines.push(`${item.role} — ${item.company} (${item.period}, ${item.location})`);
    lines.push(`  - ${item.description}`);
  });

  lines.push('', 'SELECTED PROJECTS', '-----------------');
  FEATURED_PROJECTS.forEach((project) => {
    lines.push(`${project.title} (${project.subtitle}, ${project.year}) — ${project.highlightMetric}`);
    lines.push(`  Tech: ${project.tech.join(', ')}`);
    lines.push(`  ${project.summary}`);
    lines.push(`  Live: ${project.liveUrl} | Source: ${project.repoUrl}`);
  });

  lines.push('', 'EDUCATION', '---------');
  EDUCATION.forEach((item) => {
    lines.push(`${item.degree} — ${item.institution} (${item.period}) | ${item.score}`);
  });

  lines.push('', 'SKILLS', '------');
  SKILL_GROUPS.forEach((group) => {
    lines.push(`${group.group}: ${group.items.join(', ')}`);
  });

  lines.push('', 'CERTIFICATIONS', '--------------');
  CERTIFICATIONS.forEach((cert) => {
    lines.push(
      `- ${cert.title} — ${cert.issuer}${cert.detail ? ` (${cert.detail})` : ''}`,
    );
  });

  return lines.join('\n');
}

export function ResumeModal({ open, onClose }: ResumeModalProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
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
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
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

  if (!open) return null;

  const handleDownloadTxt = () => {
    const content = buildPlainTextResume();
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Periyannan_M_Resume.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-modal-title"
      className="resume-print-root fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 md:p-8"
    >
      <div
        onClick={onClose}
        className="modal-backdrop no-print fixed inset-0 bg-[#01030b]/78 backdrop-blur-md"
      />

      <div className="modal-window relative z-10 flex h-[min(92dvh,920px)] w-full max-w-[900px] flex-col">
        {/* Modal toolbar */}
        <div className="no-print mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2
              id="resume-modal-title"
              className="rounded-full border border-slate-300/16 bg-[#050c1d]/90 px-4 py-2 text-xs font-medium text-slate-200 sm:text-[13px]"
            >
              Resume · {PROFILE.name}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-sky-400 px-3.5 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / Save PDF
            </button>

            <button
              type="button"
              onClick={handleDownloadTxt}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-slate-300/20 bg-[#050c1d]/90 px-3.5 py-2 text-xs font-medium text-slate-100 transition-colors hover:border-sky-300/45 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
            >
              <Download className="h-3.5 w-3.5" />
              Download .txt
            </button>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Close resume preview"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-300/20 bg-[#050c1d]/90 text-slate-200 transition-colors hover:border-sky-300/45 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable white ATS-friendly sheet */}
        <div className="min-h-0 flex-1 overflow-y-auto rounded-[20px] border border-slate-300/20 bg-white shadow-[0_30px_90px_rgba(0,0,0,0.65)]">
          <article className="resume-print-sheet mx-auto max-w-[820px] bg-white px-6 py-8 text-slate-900 sm:px-10 sm:py-10">
            <header className="border-b border-slate-300 pb-4">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                  {PROFILE.name}
                </h1>
                <p className="text-xs font-medium text-slate-600">{PROFILE.location}</p>
              </div>
              <p className="mt-1 text-sm font-medium text-slate-700">{PROFILE.role}</p>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                <a href={`mailto:${PROFILE.email}`} className="hover:underline">
                  {PROFILE.email}
                </a>
                <span>{PROFILE.phone}</span>
                <a href={PROFILE.github} target="_blank" rel="noopener noreferrer" className="hover:underline">
                  github.com/Periyannan35
                </a>
                <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer" className="hover:underline">
                  linkedin.com/in/periy35
                </a>
              </div>
            </header>

            <section className="mt-5">
              <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-slate-900">
                Summary
              </h2>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-700">
                {PROFILE.positioning}
              </p>
            </section>

            <section className="mt-5">
              <h2 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-[0.14em] text-slate-900">
                Experience
              </h2>
              <ul className="mt-2.5 space-y-3">
                {EXPERIENCE.map((item) => (
                  <li key={`${item.company}-${item.role}`}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="text-[13px] font-semibold text-slate-900">
                        {item.role} <span className="font-normal text-slate-600">· {item.company}</span>
                      </p>
                      <span className="font-mono text-[11px] text-slate-500">
                        {item.period} · {item.location}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[12px] leading-relaxed text-slate-700">
                      {item.description}
                    </p>
                  </li>
                ))}
              </ul>
            </section>

            <section className="mt-5">
              <h2 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-[0.14em] text-slate-900">
                Selected Projects
              </h2>
              <ul className="mt-2.5 space-y-3">
                {FEATURED_PROJECTS.map((project) => (
                  <li key={project.id}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="text-[13px] font-semibold text-slate-900">
                        {project.title}{' '}
                        <span className="font-normal text-slate-600">— {project.subtitle}</span>
                      </p>
                      <span className="font-mono text-[11px] text-slate-500">
                        {project.highlightMetric} · {project.year}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[12px] leading-relaxed text-slate-700">
                      {project.summary}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {project.tech.join(' · ')}
                    </p>
                  </li>
                ))}
              </ul>
            </section>

            <section className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <h2 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-[0.14em] text-slate-900">
                  Education
                </h2>
                <ul className="mt-2.5 space-y-2.5">
                  {EDUCATION.map((item) => (
                    <li key={item.degree}>
                      <p className="text-[12.5px] font-semibold text-slate-900">{item.degree}</p>
                      <p className="text-[11.5px] text-slate-700">{item.institution}</p>
                      <p className="font-mono text-[11px] text-slate-500">
                        {item.period} · {item.score}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h2 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-[0.14em] text-slate-900">
                  Technical Skills
                </h2>
                <dl className="mt-2.5 space-y-2 text-[12px]">
                  {SKILL_GROUPS.map((group) => (
                    <div key={group.group}>
                      <dt className="font-semibold text-slate-900">{group.group}</dt>
                      <dd className="text-slate-700">{group.items.join(', ')}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </section>

            <section className="mt-5">
              <h2 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-[0.14em] text-slate-900">
                Certifications
              </h2>
              <ul className="mt-2 grid grid-cols-1 gap-x-6 gap-y-1.5 text-[11.5px] text-slate-700 sm:grid-cols-2">
                {CERTIFICATIONS.map((cert) => (
                  <li key={cert.title}>
                    <span className="font-medium text-slate-900">{cert.title}</span> — {cert.issuer}
                    {cert.detail ? ` (${cert.detail})` : ''}
                  </li>
                ))}
              </ul>
            </section>
          </article>
        </div>
      </div>
    </div>
  );
}
