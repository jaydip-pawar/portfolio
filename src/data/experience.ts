export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  period: string;
  kind: 'Enterprise Banking Web' | 'Leadership & Architecture' | 'Product Engineering' | 'International Contract';
  ownership: string;
  bullets: string[];
  tags: string[];
}

export interface EnterpriseContribution {
  name: string;
  availability: string;
  domain: string;
  contributions: string[];
}

export interface EducationItem {
  degree: string;
  institution: string;
  year: string;
  score: string;
}

export const EXPERIENCE_TIMELINE: ExperienceItem[] = [
  {
    id: 'skillmine',
    role: 'Sr. Flutter Developer',
    company: 'Skillmine Technology',
    location: 'Thane, Maharashtra, India',
    period: 'Jul 2026 – Present',
    kind: 'Enterprise Banking Web',
    ownership: 'ICICI Bank engagement — internal enterprise Flutter Web banking applications',
    bullets: [
      'Building and enhancing internal enterprise web applications for an ICICI Bank engagement using Flutter Web and Dart.',
      'Implementing complex application features, REST API integrations, and business data flows with scalable, responsive design.',
      'Collaborating across client-side and engineering teams to resolve production issues and improve architecture, performance, and code quality.',
    ],
    tags: ['Flutter Web', 'ICICI Bank', 'Enterprise Banking', 'REST APIs', 'Architecture'],
  },
  {
    id: 'snapwork',
    role: 'Flutter Developer (Architecture & Technical Lead)',
    company: 'Snapwork Technologies',
    location: 'Mumbai, India',
    period: 'Dec 2023 – Jul 2026',
    kind: 'Leadership & Architecture',
    ownership: 'Multi-country banking architecture, team mentorship, performance tuning & CI/CD',
    bullets: [
      'Led architecture and development of iMobile Global, a multi-country fintech banking platform serving 6 geographies.',
      'Designed a modular mobile architecture adopted across multiple production banking projects.',
      'Mentored a team of 5 engineers and established code review practices, engineering standards, and GitLab CI/CD workflows.',
      'Optimized authentication performance, cutting login latency from ~6s to ~2s while enforcing performance-first engineering.',
      'Built Python build automation and automated architecture validation tooling to streamline releases.',
      'Drove architecture and delivery of the iGlobal / RIB multi-platform web and mobile fintech ecosystem, leading a 4-engineer team.',
    ],
    tags: ['Clean + DDD', 'Multi-Geo Fintech', 'Team Lead (5 Devs)', 'Auth 6s → 2s', 'GitLab CI/CD', 'Python Tooling'],
  },
  {
    id: 'salesjinni',
    role: 'Flutter Designer & Developer',
    company: 'SalesJinni',
    location: 'Navi Mumbai, India',
    period: 'Aug 2023 – Nov 2023',
    kind: 'Product Engineering',
    ownership: 'End-to-end feature ownership from UI architecture to API integration',
    bullets: [
      'Delivered production mobile features end to end, from responsive UI architecture through REST API integration.',
    ],
    tags: ['Flutter', 'UI Architecture', 'REST Integration'],
  },
  {
    id: 'smusy',
    role: 'Flutter Developer (Freelancer / Contract)',
    company: 'Smusy GmbH',
    location: 'Remote (Germany)',
    period: 'Sep 2020 – Jul 2023',
    kind: 'International Contract',
    ownership: 'Cross-platform scaling, architecture evolution & international release cycles',
    bullets: [
      'Developed and scaled a cross-platform mobile product for international users over nearly three years.',
      'Drove ongoing architecture evolution, runtime performance improvements, and production store releases.',
    ],
    tags: ['Cross-Platform Flutter', 'International Product', 'Performance', 'Releases'],
  },
];

// Industrial / company apps delivered — easy to expand when adding more company apps!
export const ENTERPRISE_CONTRIBUTIONS: EnterpriseContribution[] = [
  {
    name: 'iMobile Global — ICICI International Banking',
    availability: 'Google Play & App Store',
    domain: 'Multi-Country Fintech Banking',
    contributions: [
      'Architected a modular layered mobile system deployed across 6 international geographies.',
      'Led engineering standards and reviews across a 5-member team.',
      'Reduced production login time from ~6s down to ~2s.',
    ],
  },
  {
    name: 'iGlobal / RIB Platforms (Web + Mobile)',
    availability: 'Enterprise Multi-Platform Fintech',
    domain: 'Web + Mobile Banking Ecosystem',
    contributions: [
      'Designed unified multi-platform fintech architecture spanning web and mobile.',
      'Implemented modular Clean + DDD boundaries backed by CI/CD and architecture validation.',
      'Led a 4-engineer team across a 4-month delivery roadmap.',
    ],
  },
  {
    name: 'CAGL',
    availability: 'Optimization & Audit Engagement',
    domain: 'App Performance, Memory & Size Optimization',
    contributions: [
      'Audited an existing production application built by external teams to identify bottlenecks across app size, runtime frame performance, memory consumption, and API usage.',
      'Delivered targeted optimization recommendations and engineering improvements across rendering, asset footprint, and network efficiency.',
    ],
  },
  {
    name: 'ABCD',
    availability: 'Optimization & Audit Engagement',
    domain: 'App Performance, Memory & API Optimization',
    contributions: [
      'Reviewed a completed production codebase across multiple technical dimensions including binary/app size, memory leaks, UI smoothness, and API call patterns.',
      'Drove concrete performance and architecture refinements to improve stability and responsiveness in production.',
    ],
  },
  {
    name: 'MMA Fightout Global',
    availability: 'Google Play & App Store',
    domain: 'Sports Engagement',
    contributions: [
      'Built a scalable sports engagement mobile experience with structured state management.',
      'Focused on modular feature design and smooth UI rendering performance.',
    ],
  },
  {
    name: 'Adolescent Friendly Health Clinic (AFHC)',
    availability: 'Government Healthcare',
    domain: 'Public Health Surveys & Analytics',
    contributions: [
      'Built survey capture and analytics workflows supporting government healthcare operations.',
      'Implemented secure REST API integrations and structured local data handling.',
    ],
  },
];

export const EDUCATION: EducationItem[] = [
  {
    degree: 'B.E. in Computer Engineering',
    institution: 'University of Mumbai',
    year: '2023',
    score: 'CGPA 8.67',
  },
  {
    degree: 'Diploma in Computer Engineering',
    institution: 'MSBTE · Mumbai',
    year: '2020',
    score: '92.63%',
  },
  {
    degree: 'Class 10th',
    institution: 'Maharashtra State Board',
    year: '2017',
    score: '80.60%',
  },
];
