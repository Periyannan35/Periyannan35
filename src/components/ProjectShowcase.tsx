import { ArrowUpRight, Github, RotateCw } from 'lucide-react';
import { type PointerEvent as ReactPointerEvent, useRef, useState } from 'react';
import { FEATURED_PROJECTS, type FeaturedProject } from '../data/portfolio';

interface ProjectShowcaseProps {
  onSelectProject: (project: FeaturedProject) => void;
}

function TiltFlipCard({
  project,
  onOpen,
}: {
  project: FeaturedProject;
  onOpen: () => void;
}) {
  const [failed, setFailed] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const cardRef = useRef<HTMLDivElement | null>(null);

  const handleMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: -py * 8,
      ry: px * 10,
    });
  };

  const resetTilt = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  const transformStyle = `rotateX(${tilt.rx}deg) rotateY(${tilt.ry + (flipped ? 180 : 0)}deg)`;

  return (
    <div className="tilt-perspective relative mx-auto w-full">
      <div
        ref={cardRef}
        onPointerMove={handleMove}
        onPointerLeave={resetTilt}
        onClick={onOpen}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpen();
          }
        }}
        aria-label={`Open ${project.title} case study`}
        data-cursor-label={`Open ${project.title}`}
        className="project-card-face tilt-preserve-3d relative aspect-[4/3] w-full cursor-pointer transition-transform duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/80 focus-visible:ring-offset-4 focus-visible:ring-offset-[#02050f] sm:aspect-[5/6]"
        style={{ transform: transformStyle }}
      >
        {/* Front Face: Bespoke visual */}
        <div className="tilt-backface-hidden absolute inset-0 overflow-hidden rounded-[24px] border border-slate-300/16 bg-[#030712] shadow-[0_24px_64px_rgba(0,0,0,0.52)]">
          {failed ? (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0b1f44] via-[#061229] to-[#02040a] p-8 text-center">
              <span className="font-mono text-xs tabular-nums text-sky-300/80">{project.index}</span>
              <span className="mt-2 font-serif text-3xl text-slate-100">{project.title}</span>
              <span className="mt-1 text-sm text-slate-400">{project.subtitle}</span>
            </div>
          ) : (
            <img
              src={project.image}
              alt={project.imageAlt}
              width={960}
              height={717}
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setFailed(true)}
              className="h-full w-full object-cover"
            />
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#02050d]/82 via-transparent to-transparent"
          />
          <div className="project-card-overlay pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between p-6">
            <div>
              <p className="font-mono text-[11px] tabular-nums text-sky-200/90">
                {project.index} · {project.year}
              </p>
              <p className="mt-1 font-serif text-2xl text-slate-50">{project.title}</p>
            </div>
            <span className="font-mono text-[11px] text-slate-300/90">Open ↗</span>
          </div>
        </div>

        {/* Back Face: Quick technical spec card */}
        <div
          className="project-card-back tilt-backface-hidden absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[24px] border border-sky-300/22 bg-[#040c1d]/95 p-7 shadow-[0_24px_64px_rgba(0,0,0,0.52)]"
          style={{ transform: 'rotateY(180deg)' }}
        >
          <div>
            <p className="font-mono text-xs tabular-nums text-sky-300/90">
              {project.index} · Specification
            </p>
            <h4 className="mt-2 text-2xl font-semibold text-slate-50">{project.title}</h4>
            <p className="mt-1 font-serif text-base italic text-slate-300">{project.subtitle}</p>
            <ul className="mt-6 space-y-2.5 text-xs leading-relaxed text-slate-300">
              {project.architecture.slice(0, 3).map((item, idx) => (
                <li key={item} className="flex gap-2.5">
                  <span className="font-mono text-sky-300/75">0{idx + 1}.</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="border-t border-slate-300/12 pt-4">
            <p className="text-xs text-slate-400">{project.tech.join(' · ')}</p>
          </div>
        </div>
      </div>

      {/* Subtle Flip Affordance */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setFlipped((prev) => !prev);
        }}
        aria-label={flipped ? `Show preview cover for ${project.title}` : `Flip card to inspect ${project.title} specs`}
        data-cursor-label={flipped ? 'Show cover' : 'Flip specs'}
        className="frosted-dock mt-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium text-slate-300 transition-colors hover:text-sky-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
      >
        <RotateCw className="h-3 w-3" />
        <span>{flipped ? 'Show cover' : 'Flip specs'}</span>
      </button>
    </div>
  );
}

export function ProjectShowcase({ onSelectProject }: ProjectShowcaseProps) {
  return (
    <section id="projects" className="work-surface-mask">
      {FEATURED_PROJECTS.map((project) => (
        <article
          key={project.id}
          id={`screen-${project.id}`}
          className="project-screen snap-screen mx-auto flex min-h-[100svh] w-full max-w-7xl items-center px-5 py-16 pb-20 sm:px-6 sm:py-20 md:px-14 md:py-16 lg:pr-28"
        >
          <div className="project-grid grid w-full grid-cols-1 items-center gap-6 sm:gap-10 lg:grid-cols-12 lg:gap-16">
            {/* Left: Large commanding 3D tilt/flip showcase card */}
            <div className="project-card-col mx-auto w-full max-w-[320px] sm:max-w-[400px] lg:col-span-6 lg:max-w-[520px] xl:max-w-[560px]">
              <TiltFlipCard project={project} onOpen={() => onSelectProject(project)} />
            </div>

            {/* Right: Scaled editorial narrative */}
            <div className="max-w-xl lg:col-span-6">
              <p className="text-xs text-slate-400 sm:text-sm">
                <span className="font-mono tabular-nums text-sky-300/90">{project.index}</span>
                <span aria-hidden="true"> · </span>
                <span>{project.category}</span>
                <span aria-hidden="true"> · </span>
                <span className="font-mono tabular-nums">{project.year}</span>
              </p>

              <h2 className="project-title mt-2 text-3xl font-semibold tracking-tight text-slate-50 sm:mt-3 sm:text-5xl xl:text-6xl">
                <button
                  type="button"
                  onClick={() => onSelectProject(project)}
                  className="text-left transition-colors hover:text-sky-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
                >
                  {project.title}
                </button>
              </h2>

              <p className="project-subtitle mt-1 font-serif text-xl italic text-slate-300 sm:mt-2 sm:text-3xl">
                {project.subtitle}
              </p>

              <p className="project-summary mt-3.5 text-sm leading-relaxed text-slate-200 sm:mt-6 sm:text-lg">
                {project.summary}
              </p>

              <p className="project-meta-stack mt-3 text-xs leading-relaxed text-slate-400 sm:mt-5 sm:text-sm">
                {project.tech.join(' · ')}
              </p>

              <p className="project-meta-stack mt-2.5 font-mono text-xs tabular-nums text-sky-200/90 sm:mt-4 sm:text-sm">
                {project.highlightMetric}
              </p>

              <div className="project-actions mt-5 flex flex-wrap items-center gap-4 text-xs font-medium sm:mt-8 sm:gap-6 sm:text-sm">
                <button
                  type="button"
                  onClick={() => onSelectProject(project)}
                  className="whitespace-nowrap rounded-full bg-sky-400 px-5 py-2.5 text-slate-950 transition-colors hover:bg-sky-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 sm:px-6 sm:py-3"
                >
                  Open case study
                </button>

                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 whitespace-nowrap text-slate-200 transition-colors hover:text-sky-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
                >
                  Live site
                  <ArrowUpRight className="h-4 w-4" />
                </a>

                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 whitespace-nowrap text-slate-400 transition-colors hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
                >
                  <Github className="h-4 w-4" />
                  GitHub
                </a>
              </div>
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}
