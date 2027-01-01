import { FEATURED_PROJECTS, PROFILE } from '../data/portfolio';
import { EXPERIMENTS, type PlaygroundTab } from '../components/playground/experiments';
import type { ActiveView } from '../components/Navbar';

export interface ParsedHashRoute {
  view: ActiveView;
  playgroundTab?: PlaygroundTab;
  projectId?: string;
  sectionId?: string;
}

const VALID_TABS = new Set<string>(EXPERIMENTS.map((item) => item.id));
const VALID_PROJECT_IDS = new Set<string>(FEATURED_PROJECTS.map((item) => item.id));
const PROJECT_SECTION_IDS = new Set<string>([
  'screen-hero',
  ...FEATURED_PROJECTS.map((item) => `screen-${item.id}`),
  'screen-archive',
  'screen-contact',
]);
const ABOUT_SECTION_IDS = new Set<string>([
  'about-intro',
  'about-experience',
  'about-stack',
  'about-certifications',
]);

export function parseHashRoute(rawHash: string): ParsedHashRoute {
  const cleaned = rawHash.replace(/^#\/?/, '').trim();
  if (!cleaned) return { view: 'projects' };

  const lower = cleaned.toLowerCase();

  if (lower === 'projects' || lower === 'top') {
    return { view: 'projects' };
  }

  if (lower === 'about') {
    return { view: 'about' };
  }

  if (lower === 'playground') {
    return { view: 'playground' };
  }

  if (lower.startsWith('playground/')) {
    const tab = lower.slice('playground/'.length);
    if (VALID_TABS.has(tab)) {
      return { view: 'playground', playgroundTab: tab as PlaygroundTab };
    }
    return { view: 'playground' };
  }

  if (lower.startsWith('case/')) {
    const id = lower.slice('case/'.length);
    if (VALID_PROJECT_IDS.has(id)) {
      return { view: 'projects', projectId: id, sectionId: `screen-${id}` };
    }
    return { view: 'projects' };
  }

  if (PROJECT_SECTION_IDS.has(lower)) {
    return { view: 'projects', sectionId: lower };
  }

  if (ABOUT_SECTION_IDS.has(lower)) {
    return { view: 'about', sectionId: lower };
  }

  return { view: 'projects' };
}

export function buildShareUrl(hash: string): string {
  const normalized = hash.startsWith('#') ? hash : `#${hash}`;
  const base = window.location.href.split('#')[0];
  return `${base}${normalized}`;
}

export function setHashSilently(hash: string): void {
  const normalized = hash.startsWith('#') ? hash : `#${hash}`;
  if (window.location.hash === normalized) return;
  try {
    window.history.replaceState(null, '', normalized);
  } catch {
    // Ignore history API restrictions in sandboxed previews
  }
}

export function pushHash(hash: string): void {
  const normalized = hash.startsWith('#') ? hash : `#${hash}`;
  if (window.location.hash === normalized) return;
  try {
    window.history.pushState(null, '', normalized);
  } catch {
    // Ignore history API restrictions in sandboxed previews
  }
}

export function buildRecruiterMailto(): string {
  const subject = encodeURIComponent(`Opportunity / Collaboration — ${PROFILE.name}`);
  const body = encodeURIComponent(
    [
      `Hi ${PROFILE.name},`,
      '',
      'I came across your portfolio and would love to connect about an opportunity or collaboration.',
      '',
      'Role / Project:',
      'Timeline:',
      'Best way to reach me:',
      '',
      'Best,',
    ].join('\n'),
  );
  return `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
}

export function buildDesignMailto(): string {
  const subject = encodeURIComponent(`Design Inquiry — ${PROFILE.designStudio}`);
  const body = encodeURIComponent(
    [
      `Hi ${PROFILE.designStudio},`,
      '',
      'I saw your work on Periyannan\'s portfolio and would love to discuss a design or web project.',
      '',
      'Project type:',
      'Timeline / Budget:',
      'Best way to reach me:',
      '',
      'Best,',
    ].join('\n'),
  );
  return `mailto:${PROFILE.designEmail}?subject=${subject}&body=${body}`;
}
