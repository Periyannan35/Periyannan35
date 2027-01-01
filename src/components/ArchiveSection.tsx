import { ArrowUpRight, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ARCHIVE_PROJECTS, PROOF_METRICS, type ArchiveCategory } from '../data/portfolio';

const CATEGORIES: ArchiveCategory[] = ['All', 'AI/ML', 'Full-Stack', 'CLI'];

export function ArchiveSection() {
  const [filter, setFilter] = useState<ArchiveCategory>('All');
  const [query, setQuery] = useState('');

  const categoryCounts = useMemo(() => {
    const counts: Record<ArchiveCategory, number> = {
      All: ARCHIVE_PROJECTS.length,
      'AI/ML': 0,
      'Full-Stack': 0,
      CLI: 0,
    };
    for (const item of ARCHIVE_PROJECTS) {
      counts[item.category] += 1;
    }
    return counts;
  }, []);

  const visibleProjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ARCHIVE_PROJECTS.filter((item) => {
      if (filter !== 'All' && item.category !== filter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.tech.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.year.toLowerCase().includes(q) ||
        item.note.toLowerCase().includes(q)
      );
    });
  }, [filter, query]);

  const hasActiveFilter = filter !== 'All' || query.trim().length > 0;

  return (
    <section
      id="screen-archive"
      className="archive-screen snap-screen mx-auto flex min-h-[100svh] w-full max-w-7xl flex-col justify-center px-4 py-16 pb-20 sm:px-6 sm:py-20 md:px-14 lg:pr-28"
    >
      {/* Prominent proof metrics row anchored across the Archive screen */}
      <div className="archive-metrics mb-6 grid grid-cols-2 gap-4 border-b border-slate-300/12 pb-6 sm:mb-10 sm:gap-6 sm:pb-8 lg:grid-cols-4 lg:gap-10">
        {PROOF_METRICS.map((metric) => (
          <div key={metric.label} className="min-w-0">
            <p className="font-mono text-2xl font-medium tabular-nums text-slate-50 sm:text-4xl">
              {metric.value}
            </p>
            <p className="mt-1 text-[11px] leading-snug text-slate-400 sm:mt-1.5 sm:text-sm">
              {metric.label}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-4 border-b border-slate-300/12 pb-5 sm:gap-5 sm:pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-medium tracking-wide text-sky-300/90 sm:text-sm">Project Archive</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-50 sm:mt-1.5 sm:text-4xl lg:text-5xl">
            Experiments &amp; Earlier Builds
          </h2>
          <p className="mt-1.5 font-mono text-xs tabular-nums text-slate-400 sm:mt-2 sm:text-sm">
            Showing {visibleProjects.length} of {ARCHIVE_PROJECTS.length} repositories
          </p>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center lg:justify-end">
          {/* Live search input */}
          <div className="relative w-full sm:w-56">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search project or stack..."
              aria-label="Search archive repositories"
              className="w-full rounded-full border border-slate-300/14 bg-[#040a18]/75 py-1.5 pl-8 pr-8 text-xs text-slate-100 placeholder:text-slate-500 transition-colors focus:border-sky-400/55 focus:outline-none focus:ring-2 focus:ring-sky-400/25 sm:py-2 sm:text-sm"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear archive search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-slate-400 transition-colors hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div
            role="group"
            aria-label="Filter archive by category"
            className="inline-flex max-w-full flex-wrap items-center gap-1 self-start rounded-full border border-slate-300/14 bg-[#040a18]/75 p-1 sm:p-1.5"
          >
            {CATEGORIES.map((category) => {
              const active = filter === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setFilter(category)}
                  aria-pressed={active}
                  className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 sm:px-3.5 sm:text-sm ${
                    active
                      ? 'bg-sky-400/20 text-sky-100'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {category}{' '}
                  <span className="font-mono text-[11px] tabular-nums opacity-65">
                    {categoryCounts[category]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {visibleProjects.length === 0 ? (
        <div className="flex flex-col items-start justify-center gap-3 py-12 text-sm text-slate-400 sm:items-center sm:py-16 sm:text-center">
          <p>
            No repositories match{' '}
            <span className="font-mono text-slate-200">
              {query.trim() ? `"${query.trim()}"` : filter}
            </span>
            .
          </p>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={() => {
                setFilter('All');
                setQuery('');
              }}
              className="rounded-full border border-slate-300/20 px-4 py-1.5 text-xs font-medium text-sky-200 transition-colors hover:border-sky-300/45 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
            >
              Reset filters
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Mobile: clean vertical tappable list — zero horizontal scrolling */}
          <ul className="archive-list mt-4 max-h-[50svh] divide-y divide-slate-300/10 overflow-y-auto pr-1 md:hidden">
            {visibleProjects.map((project) => (
              <li key={project.id}>
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-start justify-between gap-3 py-3.5 transition-colors active:bg-sky-400/[0.06]"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium leading-snug text-slate-100 group-hover:text-sky-200">
                      {project.title}
                    </p>
                    <p className="mt-1 font-mono text-[11px] tabular-nums text-sky-300/85">
                      {project.year}
                      <span aria-hidden="true" className="mx-1.5 text-slate-500">·</span>
                      <span className="font-sans text-slate-300">{project.category}</span>
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">
                      {project.tech}
                    </p>
                  </div>
                  <span className="mt-0.5 inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-slate-400 group-hover:text-sky-200">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </a>
              </li>
            ))}
          </ul>

          {/* Desktop / Tablet: full sticky-header ledger table */}
          <div className="archive-list hidden max-h-[54vh] overflow-x-auto overflow-y-auto pr-1 md:block">
            <table className="w-full min-w-[660px] border-collapse text-left">
              <thead className="sticky top-0 z-10 bg-[#040918]/88 backdrop-blur-md">
                <tr className="border-b border-slate-300/12 text-xs font-medium text-slate-400 sm:text-sm">
                  <th className="py-3.5 pr-6 font-medium">Year</th>
                  <th className="py-3.5 pr-8 font-medium">Project</th>
                  <th className="py-3.5 pr-8 font-medium">Category</th>
                  <th className="py-3.5 pr-8 font-medium">Stack</th>
                  <th className="py-3.5 text-right font-medium">Repository</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-300/10">
                {visibleProjects.map((project) => (
                  <tr
                    key={project.id}
                    className="group transition-colors hover:bg-sky-400/[0.04]"
                  >
                    <td className="py-4 pr-6 align-middle font-mono text-xs tabular-nums text-slate-400 sm:text-sm">
                      {project.year}
                    </td>
                    <td className="py-4 pr-8 align-middle">
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-medium text-slate-100 transition-colors hover:text-sky-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 sm:text-base"
                      >
                        {project.title}
                      </a>
                    </td>
                    <td className="py-4 pr-8 align-middle whitespace-nowrap text-xs text-slate-300 sm:text-sm">
                      {project.category}
                    </td>
                    <td className="py-4 pr-8 align-middle text-xs text-slate-400 sm:text-sm">
                      {project.tech}
                    </td>
                    <td className="py-4 text-right align-middle">
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${project.title} on GitHub`}
                        className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium text-slate-300 transition-colors hover:text-sky-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 sm:text-sm"
                      >
                        GitHub
                        <ArrowUpRight className="h-4 w-4" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
