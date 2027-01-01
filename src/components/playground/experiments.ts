export type PlaygroundTab =
  | 'audio'
  | 'entropy'
  | 'pycmind'
  | 'tinygpt'
  | 'agronomy'
  | 'blogmart'
  | 'ecommerce';

export interface GitHubRepoInfo {
  name: string;
  description: string | null;
  language: string | null;
  pushed_at: string;
  html_url: string;
  homepage: string | null;
  stargazers_count: number;
}

export interface ExperimentDef {
  id: PlaygroundTab;
  label: string;
  title: string;
  repoName: string;
  repoUrl: string;
  liveUrl: string;
  embeddable: boolean;
  defaultMode: 'live' | 'lab';
  hasLab: boolean;
  fallbackLanguage: string;
  fallbackUpdated: string;
  fallbackDesc: string;
  embedNote?: string;
}

export const EXPERIMENTS: ExperimentDef[] = [
  {
    id: 'audio',
    label: 'PeRit',
    title: 'PeRit — Browser Audio Studio',
    repoName: 'Perit',
    repoUrl: 'https://github.com/Periyannan35/Perit',
    liveUrl: 'https://periyannan35.github.io/Perit/',
    embeddable: true,
    defaultMode: 'live',
    hasLab: true,
    fallbackLanguage: 'JavaScript',
    fallbackUpdated: '2026-12-29',
    fallbackDesc: 'Zero-dependency Web Audio studio with real-time DSP and Canvas visualizers.',
  },
  {
    id: 'entropy',
    label: 'GitUpX',
    title: 'GitUpX — AST Secret Sanitizer',
    repoName: 'GitUpX',
    repoUrl: 'https://github.com/Periyannan35/GitUpX',
    liveUrl: 'https://gitupx.vercel.app',
    embeddable: true,
    defaultMode: 'live',
    hasLab: true,
    fallbackLanguage: 'TypeScript',
    fallbackUpdated: '2026-07-19',
    fallbackDesc: 'AI-powered tool to scan, sanitize, and safely publish code to GitHub.',
  },
  {
    id: 'pycmind',
    label: 'PycMind',
    title: 'PycMind — Mental Wellness Platform',
    repoName: 'PycMind',
    repoUrl: 'https://github.com/Periyannan35/PycMind',
    liveUrl: 'https://pycmind.vercel.app',
    embeddable: true,
    defaultMode: 'live',
    hasLab: false,
    fallbackLanguage: 'TypeScript',
    fallbackUpdated: '2026-08-20',
    fallbackDesc: 'Full-stack mental wellness platform with PHQ-9/GAD-7 scoring and a Three.js orb.',
  },
  {
    id: 'tinygpt',
    label: 'Tiny GPT',
    title: 'Tiny Shakespeare GPT — Built from Scratch',
    repoName: 'gpt-from-your-own-layers-tiny-shakespeare',
    repoUrl: 'https://github.com/Periyannan35/gpt-from-your-own-layers-tiny-shakespeare',
    liveUrl: 'https://periyannan35.github.io/gpt-from-your-own-layers-tiny-shakespeare/',
    embeddable: true,
    defaultMode: 'live',
    hasLab: false,
    fallbackLanguage: 'Python',
    fallbackUpdated: '2026-11-17',
    fallbackDesc: 'Character-level GPT implemented layer by layer in PyTorch on Tiny Shakespeare.',
  },
  {
    id: 'agronomy',
    label: 'KaalamSakhi',
    title: 'KaalamSakhi — FAO-56 ET₀ Engine',
    repoName: 'KaalamSakhi',
    repoUrl: 'https://github.com/Periyannan35/KaalamSakhi',
    liveUrl: 'https://kaalam-sakhi.vercel.app',
    embeddable: false,
    defaultMode: 'lab',
    hasLab: true,
    fallbackLanguage: 'JavaScript',
    fallbackUpdated: '2026-08-08',
    fallbackDesc: 'Deterministic precision agriculture DSP implementing FAO-56 ET₀ crop models.',
    embedNote:
      'kaalam-sakhi.vercel.app sets X-Frame-Options: DENY, so its interactive ET₀ engine runs locally right here.',
  },
  {
    id: 'blogmart',
    label: 'Blog-Mart',
    title: 'Blog-Mart — Publishing Platform',
    repoName: 'Blog-mart',
    repoUrl: 'https://github.com/Periyannan35/Blog-mart',
    liveUrl: 'https://blog-mart.vercel.app',
    embeddable: true,
    defaultMode: 'live',
    hasLab: false,
    fallbackLanguage: 'JavaScript',
    fallbackUpdated: '2026-05-30',
    fallbackDesc: 'Full-stack blog publishing workflow with authoring and MongoDB persistence.',
  },
  {
    id: 'ecommerce',
    label: 'E-Commerce',
    title: 'E-Commerce Management',
    repoName: 'E-Commerce-management',
    repoUrl: 'https://github.com/Periyannan35/E-Commerce-management',
    liveUrl: 'https://ecommerce-web-theta-three.vercel.app',
    embeddable: true,
    defaultMode: 'live',
    hasLab: false,
    fallbackLanguage: 'JavaScript',
    fallbackUpdated: '2026-05-30',
    fallbackDesc: 'Catalog, cart, and order management storefront built with React & Express.',
  },
];

export const SAMPLE_SNIPPETS = {
  secret: `const config = {\n  env: "production",\n  STRIPE_SECRET: "sk_test_EXAMPLE_4x9QmP2vL8nR5wK7yT3bZ1",\n  DB_HOST: "db.internal.local"\n};`,
  safe: `const settings = {\n  appName: "kaalam-sakhi",\n  defaultLocale: "en-IN",\n  maxRetries: "three-attempts-only"\n};`,
  mixed: `export const AUTH = {\n  region: "ap-south-1",\n  API_TOKEN: "ghp_ExampleToken9kP2xLm4Qw8Rz7Vn3Bc6",\n  timeoutMs: 5000\n};`,
};

export function shannonEntropy(value: string): number {
  if (!value) return 0;
  const freq = new Map<string, number>();
  for (const ch of value) {
    freq.set(ch, (freq.get(ch) || 0) + 1);
  }
  let entropy = 0;
  const len = value.length;
  for (const count of freq.values()) {
    const p = count / len;
    entropy -= p * Math.log2(p);
  }
  return entropy;
}

export function analyzeSecrets(code: string) {
  const regex = /(['"])([^'"\n]{8,})\1/g;
  const findings: Array<{
    value: string;
    entropy: number;
    risk: 'High' | 'Review' | 'Safe';
    reason: string;
  }> = [];

  let match: RegExpExecArray | null;
  let masked = code;

  while ((match = regex.exec(code)) !== null) {
    const token = match[2];
    const entropy = shannonEntropy(token);
    const hasPrefix = /^(sk_|pk_|ghp_|AKIA|AIza|xoxb-)/i.test(token);
    const hasMixedClasses =
      /[a-z]/.test(token) && /[A-Z]/.test(token) && /\d/.test(token);

    let risk: 'High' | 'Review' | 'Safe' = 'Safe';
    let reason = 'Predictable identifier or low entropy string';

    if ((hasPrefix && token.length >= 16) || (entropy >= 4.0 && token.length >= 18 && hasMixedClasses)) {
      risk = 'High';
      reason = hasPrefix ? 'Known key prefix + high complexity' : 'High Shannon entropy with mixed character classes';
    } else if (entropy >= 3.45 && token.length >= 14) {
      risk = 'Review';
      reason = 'Elevated entropy — verify before commit';
    }

    findings.push({ value: token, entropy, risk, reason });

    if (risk === 'High') {
      const visible = token.slice(0, 4);
      const redacted = `${visible}${'•'.repeat(Math.min(18, Math.max(6, token.length - 4)))}`;
      masked = masked.replace(token, redacted);
    }
  }

  return { findings, masked };
}
