import { ChevronDown } from 'lucide-react';
import {
  CERTIFICATIONS,
  EDUCATION,
  EXPERIENCE,
  PROFILE,
  SKILL_GROUPS,
} from '../data/portfolio';

const ABOUT_SNAPSHOT = [
  { value: '8.32', label: 'B.Tech AI & DS CGPA' },
  { value: '2024–28', label: 'V. S. B. Engineering College' },
  { value: String(EXPERIENCE.length), label: 'AI/ML & Full-Stack internships' },
  { value: String(CERTIFICATIONS.length), label: 'Verified certifications' },
] as const;

export function AboutSection() {
  return (
    <div id="about">
      {/* About Screen 1: Bio & Positioning */}
      <section
        id="about-intro"
        className="about-screen snap-screen mx-auto flex min-h-[100svh] w-full max-w-7xl flex-col justify-center px-5 py-16 pb-20 sm:px-6 sm:py-24 md:px-14 lg:pr-28"
      >
        <p className="text-xs font-medium tracking-wide text-sky-300/90 sm:text-sm">About</p>
        <div className="mt-4 grid grid-cols-1 gap-6 sm:mt-5 sm:gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <h1 className="text-balance text-3xl font-semibold tracking-tight text-slate-50 sm:text-5xl xl:text-6xl xl:leading-[1.06]">
              Engineering reliable intelligence from model layers to live UI.
            </h1>
            <p className="mt-3 font-serif text-xl italic text-slate-300 sm:mt-4 sm:text-3xl">
              {PROFILE.name} · {PROFILE.location}
            </p>
          </div>

          <p className="max-w-2xl text-sm leading-relaxed text-slate-200 sm:text-lg lg:col-span-6">
            {PROFILE.bio}
          </p>
        </div>

        <div className="about-snapshot mt-10 grid grid-cols-2 gap-6 border-y border-slate-300/12 py-7 sm:mt-16 sm:gap-8 sm:py-10 lg:grid-cols-4 lg:gap-10">
          {ABOUT_SNAPSHOT.map((metric) => (
            <div key={metric.label} className="min-w-0">
              <p className="font-mono text-3xl font-medium tabular-nums text-slate-50 sm:text-4xl xl:text-5xl">
                {metric.value}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-400 sm:text-sm">
                {metric.label}
              </p>
            </div>
          ))}
        </div>

        <div className="about-next-cue mt-12">
          <a
            href="#about-experience"
            className="inline-flex items-center gap-2.5 text-sm font-medium tracking-[0.14em] text-slate-300 transition-colors hover:text-sky-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
          >
            <ChevronDown className="chevron-bob h-4 w-4 text-sky-300" />
            <span>experience</span>
          </a>
        </div>
      </section>

      {/* About Screen 2: Experience */}
      <section
        id="about-experience"
        className="about-screen snap-screen mx-auto flex min-h-[100svh] w-full max-w-7xl items-center px-5 py-16 pb-20 sm:px-6 sm:py-24 md:px-14 lg:pr-28"
      >
        <div className="about-two-col grid w-full grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="text-sm font-medium tracking-wide text-sky-300/90">01 · Timeline</p>
            <h2 className="mt-2 text-4xl font-semibold tracking-tight text-slate-50 sm:text-5xl">
              Experience
            </h2>
            <p className="mt-4 max-w-xs text-base leading-relaxed text-slate-400">
              Hands-on internships across AI/ML, Data Science, and Full-Stack engineering.
            </p>
          </div>

          <ol className="about-list divide-y divide-slate-300/12 lg:col-span-8">
            {EXPERIENCE.map((item) => (
              <li key={`${item.company}-${item.period}`} className="py-7 first:pt-0 last:pb-0">
                <div className="flex flex-col gap-1.5 sm:flex-row sm:items-baseline sm:justify-between">
                  <h3 className="text-lg font-medium text-slate-100 sm:text-xl">
                    {item.role}{' '}
                    <span className="text-slate-400">· {item.company}</span>
                  </h3>
                  <span className="whitespace-nowrap font-mono text-xs tabular-nums text-slate-400 sm:text-sm">
                    {item.period}
                  </span>
                </div>
                <p className="mt-1 text-xs text-sky-300/85 sm:text-sm">{item.location}</p>
                <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                  {item.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* About Screen 3: Education & Technical Stack */}
      <section
        id="about-stack"
        className="about-screen snap-screen mx-auto flex min-h-[100svh] w-full max-w-7xl items-center px-5 py-16 pb-20 sm:px-6 sm:py-24 md:px-14 lg:pr-28"
      >
        <div className="about-two-col grid w-full grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="text-sm font-medium tracking-wide text-sky-300/90">02 · Academics</p>
            <h2 className="mt-2 text-4xl font-semibold tracking-tight text-slate-50 sm:text-5xl">
              Education
            </h2>
            <ul className="about-list mt-10 space-y-10">
              {EDUCATION.map((edu) => (
                <li key={edu.degree} className="border-t border-slate-300/12 pt-6 first:border-t-0 first:pt-0">
                  <p className="font-mono text-xs tabular-nums text-slate-400 sm:text-sm">
                    {edu.period} · <span className="text-sky-200">{edu.score}</span>
                  </p>
                  <h3 className="mt-2 text-lg font-medium text-slate-100 sm:text-xl">{edu.degree}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-400 sm:text-base">{edu.institution}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-7">
            <p className="text-sm font-medium tracking-wide text-sky-300/90">03 · Capabilities</p>
            <h2 className="mt-2 text-4xl font-semibold tracking-tight text-slate-50 sm:text-5xl">
              Technical Stack
            </h2>
            <div className="mt-10 space-y-8">
              {SKILL_GROUPS.map((group) => (
                <div
                  key={group.group}
                  className="border-t border-slate-300/12 pt-6 first:border-t-0 first:pt-0"
                >
                  <h3 className="text-sm font-medium text-sky-300/90">{group.group}</h3>
                  <p className="mt-3 text-base leading-relaxed text-slate-100 sm:text-lg">
                    {group.items.join(' · ')}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* About Screen 4: Certifications */}
      <section
        id="about-certifications"
        className="about-screen snap-screen mx-auto flex min-h-[100svh] w-full max-w-7xl items-center px-5 py-16 pb-20 sm:px-6 sm:py-24 md:px-14 lg:pr-28"
      >
        <div className="about-two-col grid w-full grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="text-sm font-medium tracking-wide text-sky-300/90">04 · Credentials</p>
            <h2 className="mt-2 text-4xl font-semibold tracking-tight text-slate-50 sm:text-5xl">
              Certifications
            </h2>
            <p className="mt-4 max-w-xs text-base leading-relaxed text-slate-400">
              Verified coursework, cloud credentials, and applied analytics simulations.
            </p>
          </div>

          <ul className="about-list grid grid-cols-1 gap-x-10 gap-y-8 sm:grid-cols-2 lg:col-span-8">
            {CERTIFICATIONS.map((cert) => (
              <li key={cert.title} className="border-t border-slate-300/12 pt-5">
                <h3 className="text-base font-medium leading-snug text-slate-100 sm:text-lg">
                  {cert.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-400 sm:text-sm">
                  <span>{cert.issuer}</span>
                  {cert.detail && (
                    <>
                      <span aria-hidden="true"> · </span>
                      <span className="font-mono tabular-nums text-sky-200">{cert.detail}</span>
                    </>
                  )}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
