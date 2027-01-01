import { ArrowUpRight, Check, Copy, FileText, Github, Linkedin, Mail } from 'lucide-react';
import { useState } from 'react';
import { PROFILE } from '../data/portfolio';
import { copyTextSafely } from '../lib/clipboard';
import { buildDesignMailto, buildRecruiterMailto } from '../lib/hashRoute';

interface ContactSectionProps {
  fullScreen?: boolean;
  onOpenResume?: () => void;
}

type CopyField = 'email' | 'designEmail' | 'phone';

export function ContactSection({ fullScreen = false, onOpenResume }: ContactSectionProps) {
  const [copiedField, setCopiedField] = useState<CopyField | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleCopy = async (field: CopyField, value: string) => {
    const ok = await copyTextSafely(value);
    if (ok) {
      setCopiedField(field);
      const label =
        field === 'email'
          ? 'Personal email copied to clipboard'
          : field === 'designEmail'
            ? 'Vaelqir design email copied to clipboard'
            : 'Phone number copied to clipboard';
      setToastMessage(label);
      window.setTimeout(() => {
        setCopiedField((curr) => (curr === field ? null : curr));
      }, 2200);
    } else {
      setToastMessage(`Copy blocked by browser — please copy ${value}`);
    }
    window.setTimeout(() => {
      setToastMessage(null);
    }, ok ? 2600 : 3800);
  };

  return (
    <footer
      id={fullScreen ? 'screen-contact' : 'contact'}
      className={
        fullScreen
          ? 'contact-screen snap-screen flex min-h-[100svh] w-full flex-col justify-center border-t border-slate-300/10'
          : 'border-t border-slate-300/10'
      }
    >
      <div className="contact-inner mx-auto w-full max-w-7xl px-5 py-16 pb-24 sm:px-6 sm:py-20 md:px-14 lg:pr-28">
        <div className="contact-grid grid grid-cols-1 items-center gap-8 sm:gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <p className="text-xs font-medium tracking-wide text-sky-300/90 sm:text-sm">Contact</p>
            <h2 className="mt-2.5 text-balance text-3xl font-semibold tracking-tight text-slate-50 sm:mt-3 sm:text-5xl xl:text-6xl xl:leading-[1.06]">
              Let&apos;s build something fast and verifiable.
            </h2>
            <p className="mt-3.5 max-w-lg text-sm leading-relaxed text-slate-300 sm:mt-5 sm:text-lg">
              Open to AI/ML, Data Science, and Full-Stack engineering internships, research collaborations, and product builds. For design &amp; web studio work, reach {PROFILE.designStudio}. Based in {PROFILE.location}.
            </p>
          </div>

          <div className="flex flex-col justify-center gap-3.5 lg:col-span-6">
            {/* One-click copy Personal Email */}
            <button
              type="button"
              onClick={() => handleCopy('email', PROFILE.email)}
              data-cursor-label="Copy personal email"
              className="contact-card group flex min-h-[68px] w-full items-center justify-between gap-4 rounded-2xl border border-slate-300/14 bg-[#040a18]/68 px-5 py-4 text-left transition-colors hover:border-sky-300/40 hover:bg-[#061126]/82 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 sm:px-6"
            >
              <div className="min-w-0">
                <span className="block text-xs text-slate-400">Personal &amp; roles (click to copy)</span>
                <span className="mt-0.5 block truncate font-mono text-sm text-slate-100 sm:text-base">
                  {PROFILE.email}
                </span>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-sky-200">
                {copiedField === 'email' ? (
                  <>
                    <Check className="h-4 w-4" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 text-slate-400 transition-colors group-hover:text-sky-200" />
                    Copy
                  </>
                )}
              </span>
            </button>

            {/* One-click copy Vaelqir Design Studio Email */}
            <button
              type="button"
              onClick={() => handleCopy('designEmail', PROFILE.designEmail)}
              data-cursor-label="Copy Vaelqir email"
              className="contact-card group flex min-h-[68px] w-full items-center justify-between gap-4 rounded-2xl border border-slate-300/14 bg-[#040a18]/68 px-5 py-4 text-left transition-colors hover:border-sky-300/40 hover:bg-[#061126]/82 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 sm:px-6"
            >
              <div className="min-w-0">
                <span className="block text-xs text-sky-300/85">Design &amp; studio · {PROFILE.designStudio} (click to copy)</span>
                <span className="mt-0.5 block truncate font-mono text-sm text-slate-100 sm:text-base">
                  {PROFILE.designEmail}
                </span>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-sky-200">
                {copiedField === 'designEmail' ? (
                  <>
                    <Check className="h-4 w-4" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 text-slate-400 transition-colors group-hover:text-sky-200" />
                    Copy
                  </>
                )}
              </span>
            </button>

            {/* One-click copy Phone */}
            <button
              type="button"
              onClick={() => handleCopy('phone', PROFILE.phone)}
              data-cursor-label="Copy phone"
              className="contact-card group flex min-h-[68px] w-full items-center justify-between gap-4 rounded-2xl border border-slate-300/14 bg-[#040a18]/68 px-5 py-4 text-left transition-colors hover:border-sky-300/40 hover:bg-[#061126]/82 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 sm:px-6"
            >
              <div className="min-w-0">
                <span className="block text-xs text-slate-400">Phone (click to copy)</span>
                <span className="mt-0.5 block truncate font-mono text-sm tabular-nums text-slate-100 sm:text-base">
                  {PROFILE.phone}
                </span>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-sky-200">
                {copiedField === 'phone' ? (
                  <>
                    <Check className="h-4 w-4" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 text-slate-400 transition-colors group-hover:text-sky-200" />
                    Copy
                  </>
                )}
              </span>
            </button>

            {/* Quick actions */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1.5">
              <a
                href={buildRecruiterMailto()}
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-sky-400 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
              >
                <Mail className="h-4 w-4" />
                Email Periyannan
              </a>

              <a
                href={buildDesignMailto()}
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-sky-300/30 bg-sky-400/12 px-4 py-2.5 text-sm font-medium text-sky-100 transition-colors hover:bg-sky-400/22 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
              >
                <Mail className="h-4 w-4 text-sky-300" />
                Email {PROFILE.designStudio}
              </a>

              {onOpenResume && (
                <button
                  type="button"
                  onClick={onOpenResume}
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-slate-300/22 bg-[#040a18]/78 px-4 py-2.5 text-sm font-medium text-slate-100 transition-colors hover:border-sky-300/45 hover:bg-[#061126]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
                >
                  <FileText className="h-4 w-4 text-sky-300" />
                  Resume (PDF / TXT)
                </button>
              )}
            </div>

            {/* Social links */}
            <div className="mt-1 flex flex-wrap items-center gap-8 px-1 text-base">
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 whitespace-nowrap text-slate-200 transition-colors hover:text-sky-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
              >
                <Github className="h-4.5 w-4.5" />
                GitHub
                <ArrowUpRight className="h-4 w-4 text-slate-500" />
              </a>

              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 whitespace-nowrap text-slate-200 transition-colors hover:text-sky-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
              >
                <Linkedin className="h-4.5 w-4.5" />
                LinkedIn
                <ArrowUpRight className="h-4 w-4 text-slate-500" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle polite clipboard toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-14 left-1/2 z-50 -translate-x-1/2 rounded-lg border border-sky-300/30 bg-[#07142b]/95 px-4 py-2.5 text-xs font-medium text-sky-100 shadow-lg backdrop-blur-md sm:bottom-10"
        >
          {toastMessage}
        </div>
      )}
    </footer>
  );
}
