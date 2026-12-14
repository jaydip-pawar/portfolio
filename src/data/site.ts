export interface ThemePreset {
  id: 'obsidian' | 'paper' | 'phosphor' | 'clay';
  name: string;
  code: string;
  tagline: string;
  accentHex: string;
  bgHex: string;
  shaderColors: [string, string, string];
}

export const SITE = {
  fullName: 'Jaydip Bhagwan Pawar',
  shortName: 'Jaydip Pawar',
  handle: 'jaydip-pawar',
  brandLeft: 'jaydip',
  brandRight: '.dev',
  roleLine: 'Senior Flutter Engineer · Founder, Cifro & PaySpeak',
  resumeTitle: 'Senior / Lead Flutter Engineer | Mobile Architecture Specialist | Fintech Systems',
  heroHook:
    'I architect and ship production apps across mobile, web, and desktop — combining clean architecture, native performance, and disciplined AI-assisted engineering.',
  locationPublic: 'Mumbai Metropolitan Region, India',
  availability: 'Open to Senior / Lead Flutter & Mobile Architecture roles · Select app sponsorships',
  experienceYears: '6+ years',
  email: 'mrpawar@zohomail.in',
  links: {
    github: 'https://github.com/jaydip-pawar',
    linkedin: 'https://www.linkedin.com/in/jaydippawar',
    resumePdf: '/jaydip-pawar-resume.pdf',
    cifroWeb: '',
    payspeakWeb: 'https://payspeak.in',
    shivmudraWeb: 'https://marathashivmudra.in',
  },
  contactFormEndpoint: '',
  siteUrl: 'https://jaydip.dev',
  seoDescription:
    'Jaydip Pawar (Jaydip Bhagwan Pawar · JP) — Senior Flutter Engineer & Mobile Architect (6+ yrs), Founder of Cifro & PaySpeak. Mobile, web, desktop & native apps.',
} as const;

export const THEMES: ThemePreset[] = [
  {
    id: 'obsidian',
    name: 'Obsidian Telemetry',
    code: 'ThemeData.obsidian()',
    tagline: 'Carbon runtime + Dart Cyan',
    accentHex: '#1AD2FF',
    bgHex: '#090B0E',
    shaderColors: ['#090B0E', '#0D2636', '#1AD2FF'],
  },
  {
    id: 'paper',
    name: 'Architectural Paper',
    code: 'ThemeData.blueprintPaper()',
    tagline: 'Drafting ivory + Cobalt ink',
    accentHex: '#0052FF',
    bgHex: '#F5F2EB',
    shaderColors: ['#F5F2EB', '#DCE7FF', '#0052FF'],
  },
  {
    id: 'phosphor',
    name: 'Phosphor Forge',
    code: 'ThemeData.oscilloscope()',
    tagline: 'Anodized slate + Acid Mint',
    accentHex: '#38F5A6',
    bgHex: '#070D0B',
    shaderColors: ['#070D0B', '#0E2E24', '#38F5A6'],
  },
  {
    id: 'clay',
    name: 'Industrial Clay',
    code: 'ThemeData.atelierAmber()',
    tagline: 'Espresso ink + Signal Ochre',
    accentHex: '#F59E0B',
    bgHex: '#120F0D',
    shaderColors: ['#120F0D', '#332212', '#F59E0B'],
  },
];

// Clean, coherent personal capability pillars — specific project metrics stay in Products & Experience!
export const HERO_METRICS = [
  {
    value: '6+ yrs',
    label: 'Production Flutter & cross-platform engineering',
    source: 'Sep 2020 – Present',
  },
  {
    value: '4 Targets',
    label: 'Android, iOS, Web & Desktop architecture',
    source: 'Multi-platform delivery',
  },
  {
    value: 'Tech Lead',
    label: 'Modular Clean + DDD, mentorship & CI/CD',
    source: 'Engineering leadership',
  },
  {
    value: 'Full Cycle',
    label: 'Architecture, native bridges, tuning & release',
    source: 'End-to-end ownership',
  },
] as const;

export const ABOUT_STORY = {
  eyebrow: 'WHO I AM',
  heading: 'I ship complete products — not just screens.',
  paragraphs: [
    'Over 6+ years building fintech and enterprise applications, I have specialized in taking cross-platform products from initial system architecture through UI craft, native integration, performance profiling, and automated store release.',
    'Whether leading multi-engineer teams on large banking ecosystems or building independent privacy-first apps from scratch, I focus on clean modular boundaries, measurable frame-rate and latency discipline, and pragmatic AI-assisted workflows kept firmly under my own engineering judgement.',
  ],
  highlights: [
    {
      tag: 'ARCHITECTURE',
      title: 'Clean + DDD & Modular Systems',
      detail: 'Layered, feature-first codebases with strict dependency boundaries and automated validation tooling.',
    },
    {
      tag: 'PERFORMANCE',
      title: 'Frame-Budget & Latency Focus',
      detail: 'Cold-start isolation, auth latency profiling, smooth 60/120 FPS rendering, and low memory overhead.',
    },
    {
      tag: 'NATIVE DEPTH',
      title: 'Beyond the UI Framework',
      detail: 'Comfortable dropping into Rust FFI, native Kotlin/Swift channels, encrypted SQLite, and on-device ML.',
    },
    {
      tag: 'LEADERSHIP',
      title: 'Mentoring & CI/CD Rigor',
      detail: 'Guiding engineering teams through code reviews, build automation, and reliable release pipelines.',
    },
  ],
} as const;

export const NAV_LINKS = [
  { label: 'Experience', href: '#experience' },
  { label: 'Projects', href: '#products' },
  { label: 'Architecture', href: '#architecture' },
  { label: 'Skills', href: '#skills' },
  { label: 'Contact', href: '#contact' },
] as const;

export const RECRUITER_NAV_LINKS = [
  { label: 'Summary', href: '#rec-summary' },
  { label: 'Experience', href: '#rec-experience' },
  { label: 'Products', href: '#rec-products' },
  { label: 'Skills', href: '#rec-skills' },
  { label: 'Education', href: '#rec-education' },
] as const;
