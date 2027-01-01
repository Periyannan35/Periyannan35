import gitupxImg from '../assets/images/project_gitupx_security_1798564552537.jpg';
import kaalamSakhiImg from '../assets/images/project_kaalamsakhi_agri_1798564552769.jpg';
import peritImg from '../assets/images/project_perit_audio_1798564552256.jpg';
import pycMindImg from '../assets/images/project_pycmind_wellness_1798564553456.jpg';

export interface FeaturedProject {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  year: string;
  category: string;
  summary: string;
  tech: string[];
  liveUrl: string;
  repoUrl: string;
  image: string;
  imageAlt: string;
  highlightMetric: string;
  challenge: string;
  architecture: string[];
  outcomes: string[];
  playgroundLink?: 'audio' | 'entropy' | 'agronomy' | 'pycmind' | 'tinygpt' | 'blogmart' | 'ecommerce';
}

export type ArchiveCategory = 'All' | 'AI/ML' | 'Full-Stack' | 'CLI';

export interface ArchiveProject {
  id: string;
  title: string;
  year: string;
  category: Exclude<ArchiveCategory, 'All'>;
  tech: string;
  repoUrl: string;
  note: string;
}

export interface ExperienceItem {
  role: string;
  company: string;
  period: string;
  location: string;
  description: string;
}

export interface EducationItem {
  degree: string;
  institution: string;
  period: string;
  score: string;
}

export interface CertificationItem {
  title: string;
  issuer: string;
  detail?: string;
}

export interface SkillGroup {
  group: string;
  items: string[];
}

export const PROFILE = {
  name: 'Periyannan M',
  role: 'AI/ML Engineer · Data Science · Full-Stack',
  location: 'Tamil Nadu, India',
  positioning:
    'B.Tech AI & Data Science student building production neural networks with 90%+ accuracy, zero-dependency Web Audio DSP, and deterministic FastAPI & Next.js systems. Focused on fast, verifiable software with clean architecture and live deployments.',
  bio: 'AI & Data Science undergraduate at V. S. B. Engineering College, Karur (2024–2028) with hands-on internship experience across AI/ML, Data Science, and Full-Stack engineering — from TensorFlow/Keras CNNs for agricultural disease classification to 6,300+ line zero-dependency Web Audio DSP pipelines and full-stack TypeScript applications.',
  email: 'periyannanmarch@gmail.com',
  designStudio: 'Vaelqir',
  designEmail: 'vaelqir.designs@gmail.com',
  phone: '+91 8870224782',
  github: 'https://github.com/Periyannan35',
  linkedin: 'https://www.linkedin.com/in/periy35',
} as const;

export const PROOF_METRICS = [
  { value: '90%+', label: 'CNN leaf disease test accuracy' },
  { value: '6,300+', label: 'Lines of zero-dependency audio DSP' },
  { value: '25+', label: 'Deterministic crop models engineered' },
  { value: '4', label: 'Engineering internships completed & active' },
] as const;

export const FEATURED_PROJECTS: FeaturedProject[] = [
  {
    id: 'perit',
    index: '01',
    title: 'PeRit',
    subtitle: 'Browser Audio Studio',
    year: '2026',
    category: 'Web Audio DSP',
    summary:
      'Zero-dependency browser audio studio with a 6,300+ line Web Audio DSP graph, offline WAV export, and 4 Canvas visualizers.',
    tech: ['Vanilla JS', 'Web Audio API', 'Canvas', 'PWA'],
    liveUrl: 'https://periyannan35.github.io/Perit/',
    repoUrl: 'https://github.com/Periyannan35/Perit',
    image: peritImg,
    imageAlt: 'Matte-black anodized aluminum audio DSP controller beside a glowing ice-blue oscilloscope waveform display',
    highlightMetric: '6,300+ lines zero-dep DSP',
    challenge:
      'Modern browser audio tools routinely ship megabytes of framework overhead and still drop frames under real-time spectral rendering. PeRit explores how far raw browser standards can go without a single runtime package.',
    architecture: [
      'Modular Web Audio routing graph handling multi-stage filtering, dynamics compression, stereo panning, and dry/wet buses.',
      'OfflineAudioContext export pipeline encoding lossless RIFF/WAV files directly in memory on the client.',
      'Four decoupled Canvas visualizers driven by AnalyserNode FFT/time-domain buffers inside a single animation scheduler.',
      'Installable Progressive Web App manifest and offline asset caching for zero-latency studio launch.',
    ],
    outcomes: [
      'Zero third-party dependencies in production bundle.',
      'Lossless client-side WAV rendering without server upload latency.',
      'Smooth multi-mode visualization synchronized to live audio transport.',
    ],
    playgroundLink: 'audio',
  },
  {
    id: 'kaalamsakhi',
    index: '02',
    title: 'KaalamSakhi',
    subtitle: 'Precision Agri Engine',
    year: '2026',
    category: 'Deterministic Systems',
    summary:
      'Deterministic FastAPI agronomic engine implementing FAO-56 ET₀, 25+ crop models, and safety guardrails for farm prescriptions.',
    tech: ['Python', 'FastAPI', 'Pydantic', 'React 18', 'Tailwind'],
    liveUrl: 'https://kaalam-sakhi.vercel.app',
    repoUrl: 'https://github.com/Periyannan35/KaalamSakhi',
    image: kaalamSakhiImg,
    imageAlt: 'Geometric rice paddy irrigation terraces illuminated by moonlight beneath a deep midnight navy sky',
    highlightMetric: '25+ crop models · FAO-56 ET₀',
    challenge:
      'Unconstrained generative recommendations risk unsafe irrigation or chemical dosage guidance in agriculture. KaalamSakhi enforces verifiable agronomic math and strict schema boundaries before presenting any prescription.',
    architecture: [
      'Reference evapotranspiration solver aligned with FAO-56 equations for repeatable daily water balance estimates.',
      'Typed Pydantic domain models validating soil, weather, phenology stage, and geographic constraints before calculation.',
      'Safety guardrail layer rejecting out-of-range dosage or threshold inputs with explicit, auditable error messages.',
      'React 18 + Tailwind interface rendering transparent calculation traces alongside actionable field summaries.',
    ],
    outcomes: [
      '100% deterministic outputs across identical field and climate inputs.',
      'Coverage for 25+ distinct crop profiles and growth coefficients.',
      'Live Vercel deployment with responsive mobile field ergonomics.',
    ],
    playgroundLink: 'agronomy',
  },
  {
    id: 'gitupx',
    index: '03',
    title: 'GitUpX',
    subtitle: 'AST Secret Sanitizer',
    year: '2026',
    category: 'Security & ML',
    summary:
      'Pre-publish security pipeline combining Shannon entropy, tree-sitter AST extraction, and a scikit-learn classifier to mask real secrets.',
    tech: ['TypeScript', 'React 19', 'FastAPI', 'tree-sitter', 'scikit-learn'],
    liveUrl: 'https://gitupx.vercel.app',
    repoUrl: 'https://github.com/Periyannan35/GitUpX',
    image: gitupxImg,
    imageAlt: 'Layered dark smoked-obsidian glass plates etched with branching geometric ice-blue light paths',
    highlightMetric: 'AST + entropy + ML scoring',
    challenge:
      'Regex-only secret scanners either leak obfuscated tokens or bury developers in false positives from hashes, UUIDs, and sample fixtures. GitUpX layers syntactic context with information theory and statistical classification.',
    architecture: [
      'tree-sitter parser extracting string literals, assignments, and environment keys with exact source spans.',
      'Shannon entropy scoring and character-class analysis filtering predictable identifiers from high-entropy credentials.',
      'scikit-learn classification stage weighing AST context, token length, and entropy features to rank true secret risk.',
      'React 19 + TypeScript inspection workspace highlighting flagged spans and generating clean masked diffs.',
    ],
    outcomes: [
      'Multi-signal detection balancing recall against noisy false alarms.',
      'Span-preserving masking keeps surrounding source syntax intact.',
      'Fast pre-publish triage directly in a live web interface.',
    ],
    playgroundLink: 'entropy',
  },
  {
    id: 'pycmind',
    index: '04',
    title: 'PycMind',
    subtitle: 'Mental Wellness Platform',
    year: '2026',
    category: 'Full-Stack Web',
    summary:
      'Full-stack mental wellness platform with Prisma (SQLite), NextAuth v4, server-side PHQ-9/GAD-7 clinical scoring, and a Three.js orb.',
    tech: ['Next.js 14', 'TypeScript', 'Prisma', 'NextAuth v4', 'Three.js'],
    liveUrl: 'https://pycmind.vercel.app',
    repoUrl: 'https://github.com/Periyannan35/PycMind',
    image: pycMindImg,
    imageAlt: 'Translucent smoked-glass orb suspended above still dark mirror water radiating a calm pale blue halo',
    highlightMetric: 'PHQ-9 / GAD-7 server scoring',
    challenge:
      'Mental health check-ins demand both emotional calm in the interface and strict integrity in how clinical scores and user sessions are computed and stored.',
    architecture: [
      'Next.js 14 App Router full-stack architecture backed by Prisma ORM on SQLite for structured longitudinal history.',
      'NextAuth v4 authenticated sessions isolating personal check-in records per account.',
      'Server-side PHQ-9 and GAD-7 clinical scoring functions ensuring tamper-resistant severity thresholds.',
      'Custom Three.js ambient orb reacting softly to user interaction to anchor calm breathing and reflection states.',
    ],
    outcomes: [
      'End-to-end authenticated wellness journal and assessment tracking.',
      'Deterministic server-computed scoring aligned with clinical bands.',
      'Calm, uncluttered spatial interface deployed live on Vercel.',
    ],
    playgroundLink: 'pycmind',
  },
];

export const ARCHIVE_PROJECTS: ArchiveProject[] = [
  {
    id: 'skyfusionx',
    title: 'SkyFusionX',
    year: '2026',
    category: 'AI/ML',
    tech: 'TypeScript, Python, PostgreSQL, CSS, JavaScript',
    repoUrl: 'https://github.com/Sabesh1/SkyFusionX',
    note: 'Advanced weather data platform fusing heterogeneous meteorological sources with a TypeScript and Python architecture.',
  },
  {
    id: 'rice-leaf-cnn',
    title: 'Rice Leaf Disease Detection (CNN)',
    year: '2026',
    category: 'AI/ML',
    tech: 'TensorFlow, Keras, Streamlit',
    repoUrl: 'https://github.com/Periyannan35/Issue_rice_leaf',
    note: 'Multi-class agricultural disease classifier with 90%+ test accuracy and config-driven Streamlit app.',
  },
  {
    id: 'dayflow-hrms',
    title: 'Dayflow HRMS',
    year: '2026',
    category: 'Full-Stack',
    tech: 'Next.js 16, TypeScript, Tailwind, jsPDF',
    repoUrl: 'https://github.com/Periyannan35/Human_resouce_development',
    note: 'Human resource management workflow with employee records and client-side PDF report generation.',
  },
  {
    id: 'deep-ml',
    title: 'Deep-ML Solutions (20 Solved)',
    year: '2026',
    category: 'AI/ML',
    tech: 'Python, NumPy',
    repoUrl: 'https://github.com/Periyannan35/deep-ml',
    note: 'Twenty implemented machine learning and linear algebra fundamentals built strictly with NumPy.',
  },
  {
    id: 'tiny-shakespeare-gpt',
    title: 'Tiny Shakespeare GPT (From Scratch)',
    year: '2026',
    category: 'AI/ML',
    tech: 'PyTorch, NumPy',
    repoUrl: 'https://github.com/Periyannan35/gpt-from-your-own-layers-tiny-shakespeare',
    note: 'Decoder-only transformer with custom self-attention, layer norms, and autoregressive sampling.',
  },
  {
    id: 'task-management-app',
    title: 'Task Management App',
    year: '2025',
    category: 'Full-Stack',
    tech: 'React 18, Express, MongoDB, Socket.IO',
    repoUrl: 'https://github.com/Periyannan35/task-management-app',
    note: 'Real-time collaborative task board synchronizing updates over Socket.IO and MongoDB.',
  },
  {
    id: 'ecommerce-management',
    title: 'E-Commerce Management',
    year: '2025',
    category: 'Full-Stack',
    tech: 'React, Vite, Tailwind, Express',
    repoUrl: 'https://github.com/Periyannan35/E-Commerce-management',
    note: 'Catalog, inventory, and order administration console built with React and Express APIs.',
  },
  {
    id: 'blog-mart',
    title: 'Blog-Mart',
    year: '2025',
    category: 'Full-Stack',
    tech: 'React, Vite, Express, MongoDB',
    repoUrl: 'https://github.com/Periyannan35/Blog-mart',
    note: 'Full-stack publishing platform supporting article authoring, feeds, and MongoDB persistence.',
  },
  {
    id: 'python-story-generator',
    title: 'Python Story Generator',
    year: '2025',
    category: 'CLI',
    tech: 'Python',
    repoUrl: 'https://github.com/Periyannan35/python-story-generator',
    note: 'Lightweight command-line narrative assembly utility written in standard Python.',
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    role: 'Data Science & AI Intern',
    company: 'InternCircle',
    period: 'Dec 2026 – Present',
    location: 'Virtual',
    description:
      'End-to-end data science and applied AI deliverables across 5 milestone sprints.',
  },
  {
    role: 'Data Science Intern',
    company: 'Novitech',
    period: 'Jun 2026 – Jul 2026',
    location: 'Remote',
    description:
      'Data analysis and visualization workflows with Python, pandas, and React.',
  },
  {
    role: 'Full Stack Development Intern',
    company: 'Thiranex',
    period: 'May 2026 – Jun 2026',
    location: 'Remote',
    description:
      'Full-stack web components integrating UI with backend APIs.',
  },
  {
    role: 'Artificial Intelligence Intern',
    company: 'Infosys Springboard',
    period: 'Sep 2025 – Nov 2025',
    location: 'Remote',
    description:
      'Built a CNN leaf disease detection system with 90%+ test accuracy (TensorFlow/Keras) and a SOLID, config-driven Streamlit app.',
  },
];

export const EDUCATION: EducationItem[] = [
  {
    degree: 'B.Tech in Artificial Intelligence and Data Science',
    institution: 'V. S. B. Engineering College, Karur',
    period: '2024 – 2028',
    score: 'CGPA: 8.32',
  },
  {
    degree: 'Higher Secondary (12th), Mathematics & Computer Science',
    institution: 'Swami Vivekananda Vidyalaya Hr. Sec. School',
    period: '2024',
    score: '80.5%',
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  {
    title: 'Cloud Computing',
    issuer: 'NPTEL / IIT Kharagpur',
    detail: 'Elite + Top 5%, 90% score',
  },
  {
    title: 'Claude Academy: Claude Code 101',
    issuer: 'Anthropic',
  },
  {
    title: 'Computer Networks and Internet Protocol',
    issuer: 'NPTEL',
  },
  {
    title: 'Cloud Technical Series: AI in Action',
    issuer: 'Google Cloud Skills Boost',
  },
  {
    title: 'MongoDB Overview: Core Concepts & Architecture',
    issuer: 'MongoDB',
  },
  {
    title: 'Data Analytics & Data Visualisation Job Simulations',
    issuer: 'Deloitte & Tata (Forage)',
  },
  {
    title: 'Agentforce Champion & Administrator Explorer',
    issuer: 'Salesforce · NASSCOM',
  },
  {
    title: 'Introduction to IoT and Digital Transformation',
    issuer: 'Cisco Networking Academy',
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    group: 'Languages',
    items: ['Python', 'TypeScript', 'JavaScript', 'Java', 'C', 'SQL', 'HTML5', 'CSS3'],
  },
  {
    group: 'AI/ML & Data',
    items: ['TensorFlow', 'Keras', 'CNN', 'PyTorch', 'scikit-learn', 'pandas', 'NumPy'],
  },
  {
    group: 'Frameworks & Tools',
    items: [
      'Next.js',
      'React',
      'FastAPI',
      'Tailwind CSS',
      'Node.js / Express',
      'Prisma',
      'PostgreSQL',
      'MongoDB',
      'SQLite',
      'Streamlit',
      'Git & GitHub Actions',
      'Vercel',
    ],
  },
];
