export type SkillGroupId =
  | 'flutter'
  | 'architecture'
  | 'native'
  | 'performance'
  | 'cicd'
  | 'cloud';

export interface SkillNode {
  id: string;
  label: string;
  group: SkillGroupId;
  x: number;
  y: number;
  summary: string;
  evidence: {
    context: 'Industry' | 'Founded Product' | 'Personal';
    project: string;
    detail: string;
  }[];
}

export interface SkillGroupMeta {
  id: SkillGroupId;
  label: string;
  color: string;
}

export const SKILL_GROUPS: SkillGroupMeta[] = [
  { id: 'flutter', label: 'Flutter & Dart', color: '#1AD2FF' },
  { id: 'architecture', label: 'Architecture & State', color: '#38F5A6' },
  { id: 'native', label: 'Native & Systems', color: '#FFB020' },
  { id: 'performance', label: 'Data & Performance', color: '#FF7A45' },
  { id: 'cicd', label: 'CI/CD & Tooling', color: '#60A5FA' },
  { id: 'cloud', label: 'Cloud & Edge', color: '#F472B6' },
];

export const SKILL_NODES: SkillNode[] = [
  // Flutter & Dart
  {
    id: 'flutter-multiplatform',
    label: 'Flutter (Android · iOS · Web)',
    group: 'flutter',
    x: 175,
    y: 120,
    summary: '6+ years shipping enterprise banking web & mobile platforms alongside independent cross-platform apps.',
    evidence: [
      { context: 'Industry', project: 'Skillmine · ICICI Bank Web', detail: 'Developing scalable, responsive internal enterprise Flutter Web banking applications.' },
      { context: 'Industry', project: 'Snapwork · iMobile Global & iGlobal', detail: 'Led multi-country banking mobile and web+mobile fintech engineering across 6 geographies.' },
      { context: 'Founded Product', project: 'Cifro & Maratha Shivmudra', detail: 'Mobile encrypted media vault and live bilingual Flutter Web civic portal.' },
    ],
  },
  {
    id: 'dart-isolates',
    label: 'Dart 3 & Isolate Pools',
    group: 'flutter',
    x: 92,
    y: 205,
    summary: 'Bounded isolate pools, FFI memory bindings, and non-blocking computation off the UI thread.',
    evidence: [
      { context: 'Founded Product', project: 'Cifro', detail: 'Offloads heavy key derivation and container cryptography onto bounded background isolates.' },
      { context: 'Personal', project: 'Maratha Shivmudra', detail: 'Web JS interop bridges for live Marathi transliteration and browser WebRTC capture.' },
    ],
  },
  {
    id: 'custom-rendering',
    label: 'Custom Rendering & Motion',
    group: 'flutter',
    x: 218,
    y: 238,
    summary: 'Low-level FlowDelegate choreography, GPU texture caching, and custom Android Canvas widgets.',
    evidence: [
      { context: 'Founded Product', project: 'Cifro', detail: '120 FPS zero-flicker pinch-zoom gallery morphing across 2–5 columns.' },
      { context: 'Founded Product', project: 'PaySpeak', detail: 'Custom Canvas acoustic wave, revenue bar, and breakdown visualizations.' },
    ],
  },
  {
    id: 'auto-route',
    label: 'Declarative & Guarded Routing',
    group: 'flutter',
    x: 148,
    y: 312,
    summary: 'Deep-linked declarative navigation with auth, permission, and session guards.',
    evidence: [
      { context: 'Founded Product', project: 'Cifro', detail: 'Centralized vault authentication, onboarding, and storage permission route guards.' },
      { context: 'Personal', project: 'Maratha Shivmudra', detail: 'Protected member profiles, public QR verification links, and role-gated admin console.' },
    ],
  },

  // Architecture & State
  {
    id: 'clean-ddd',
    label: 'Clean Architecture & DDD',
    group: 'architecture',
    x: 425,
    y: 95,
    summary: 'Layered, feature-first modular systems enforced by automated boundary validation.',
    evidence: [
      { context: 'Industry', project: 'Snapwork · iMobile Global & iGlobal', detail: 'Architected reusable Clean + DDD modular structure adopted across multiple banking apps.' },
      { context: 'Personal', project: 'Maratha Shivmudra', detail: 'Multi-package domain/data/app workspace with dependency injection.' },
    ],
  },
  {
    id: 'bloc-riverpod',
    label: 'Bloc · Riverpod · Provider',
    group: 'architecture',
    x: 344,
    y: 168,
    summary: 'Predictable state orchestration across enterprise fintech and consumer apps.',
    evidence: [
      { context: 'Industry', project: 'Enterprise Fintech & Consumer Apps', detail: 'Structured state management across iMobile Global, MMA Fightout Global, and client apps.' },
      { context: 'Personal', project: 'Maratha Shivmudra', detail: 'Bloc-driven authentication and bilingual registration workflows.' },
    ],
  },
  {
    id: 'signals',
    label: 'Signals & Fine-Grained Reactivity',
    group: 'architecture',
    x: 534,
    y: 198,
    summary: 'Atomic reactive primitives minimizing widget rebuild scope in media-heavy interfaces.',
    evidence: [
      { context: 'Founded Product', project: 'Cifro', detail: 'Drives vault unlock state, gallery filtering, and cloud sync progress cleanly.' },
    ],
  },
  {
    id: 'mvvm-modular',
    label: 'Feature-First Modularization',
    group: 'architecture',
    x: 422,
    y: 290,
    summary: 'Keeping core business logic decoupled from UI for fast host unit testing and parallel teams.',
    evidence: [
      { context: 'Industry', project: 'Snapwork Technologies', detail: 'Modular architecture reused across multiple client projects and 5-engineer teams.' },
      { context: 'Founded Product', project: 'PaySpeak', detail: 'Pure Kotlin core decoupled from Android views for fast host-JVM test suites.' },
    ],
  },

  // Native & Systems
  {
    id: 'rust-ffi',
    label: 'Rust FFI (C ABI)',
    group: 'native',
    x: 685,
    y: 108,
    summary: 'Cross-OS Rust SDK bridged cleanly into Flutter Android & iOS with automated symbol verification.',
    evidence: [
      { context: 'Founded Product', project: 'Cifro', detail: 'Multi-crate Rust core handling Argon2id, XChaCha20-Poly1305, streaming decrypt, local AI & S3 sync.' },
    ],
  },
  {
    id: 'kotlin-android',
    label: 'Native Android (Kotlin · M3)',
    group: 'native',
    x: 825,
    y: 145,
    summary: 'Deep OS integration: NotificationListener, WorkManager, AudioTrack streaming, and StrongBox.',
    evidence: [
      { context: 'Founded Product', project: 'PaySpeak', detail: '100% Native Kotlin soundbox app targeting Android 16 with custom WebSocket and audio pipeline.' },
      { context: 'Founded Product', project: 'Cifro', detail: 'Native Kotlin plugins for StrongBox biometrics, ExoPlayer viewer, and fast file indexing.' },
    ],
  },
  {
    id: 'platform-channels',
    label: 'Platform & Event Channels',
    group: 'native',
    x: 740,
    y: 222,
    summary: 'Bidirectional MethodChannels and EventChannels across Android Kotlin and iOS Swift.',
    evidence: [
      { context: 'Industry', project: 'Enterprise Fintech Apps', detail: 'Native platform and event channel integration for banking security and OS APIs.' },
      { context: 'Founded Product', project: 'Cifro', detail: 'Custom Android & iOS channels for biometrics, screen defense, native playback, and background indexing.' },
    ],
  },
  {
    id: 'onnx-ml',
    label: 'On-Device ONNX Runtime',
    group: 'native',
    x: 878,
    y: 252,
    summary: 'Quantized INT8 neural inference for NLP, face clustering, semantic search, and offline speech.',
    evidence: [
      { context: 'Founded Product', project: 'PaySpeak', detail: 'Compact INT8 payment intent/NER model plus 13 offline Indic neural voice models.' },
      { context: 'Founded Product', project: 'Cifro', detail: 'Local face clustering, semantic photo search, and OCR via CoreML, QNN, and XNNPACK.' },
    ],
  },

  // Data & Performance
  {
    id: 'perf-tuning',
    label: 'Auth & Cold-Start Profiling',
    group: 'performance',
    x: 210,
    y: 418,
    summary: 'Measured latency optimization, staged boot pipelines, and RAM-tiered image caching.',
    evidence: [
      { context: 'Industry', project: 'iMobile Global', detail: 'Profiled and optimized authentication flow, reducing login time from ~6s down to ~2s.' },
      { context: 'Founded Product', project: 'Cifro', detail: 'Staged boot initialization and partitioned GPU/RAM texture caching.' },
    ],
  },
  {
    id: 'encrypted-sql',
    label: 'Drift · Room · SQLite · Hive',
    group: 'performance',
    x: 365,
    y: 448,
    summary: 'Schema-migrated local SQLite databases, FTS5 search, encrypted ciphers, and secure storage.',
    evidence: [
      { context: 'Industry', project: 'Fintech & Healthcare Apps', detail: 'Offline caching, secure local storage, SQLite, and Hive across production deployments.' },
      { context: 'Founded Product', project: 'Cifro & PaySpeak', detail: 'Segregated encrypted Drift SQLite vaults and schema-migrated Room payment ledgers.' },
    ],
  },
  {
    id: 'security-crypto',
    label: 'Mobile Security & Keystore',
    group: 'performance',
    x: 525,
    y: 392,
    summary: 'Hardware keystores, AEAD streaming, anti-spoof validation, and cloud-backup hardening.',
    evidence: [
      { context: 'Founded Product', project: 'Cifro', detail: 'Argon2id + XChaCha20-Poly1305 containers, StrongBox/Secure Enclave wrapping, and RAM-only decryption.' },
      { context: 'Founded Product', project: 'PaySpeak', detail: 'Sender trust gates, privacy scrubbing, tamper-resistant pass timing, and backup exclusion.' },
    ],
  },

  // CI/CD & Tooling
  {
    id: 'ci-cd',
    label: 'GitLab CI/CD & GitHub Actions',
    group: 'cicd',
    x: 648,
    y: 468,
    summary: 'Automated cross-platform builds, security checks, binary alignment checks, and release pipelines.',
    evidence: [
      { context: 'Industry', project: 'Snapwork Technologies', detail: 'Built GitLab CI/CD pipelines and pre-commit workflows for multi-geo banking teams.' },
      { context: 'Founded Product', project: 'Cifro', detail: 'Multi-OS Rust CI, security audits, Android 16 KB ELF verification, and rolling APK builds.' },
    ],
  },
  {
    id: 'automation-tooling',
    label: 'Python & Architecture Validation',
    group: 'cicd',
    x: 502,
    y: 500,
    summary: 'Custom build scripts, dependency boundary checkers, and ML/media automation pipelines.',
    evidence: [
      { context: 'Industry', project: 'Snapwork · iGlobal / RIB', detail: 'Built Python build automation and automated architecture validation tooling.' },
      { context: 'Founded Product', project: 'PaySpeak', detail: 'Automated ONNX training, voice model packaging, and multilingual onboarding pipelines.' },
    ],
  },

  // Cloud & Edge
  {
    id: 'cloudflare-edge',
    label: 'Cloudflare Workers · R2 · D1 · DO',
    group: 'cloud',
    x: 822,
    y: 388,
    summary: 'Serverless edge APIs, HTTP Range model CDNs, and hibernating WebSocket Durable Objects.',
    evidence: [
      { context: 'Founded Product', project: 'PaySpeak', detail: 'Edge OTA voice/model CDN, D1 feedback pipeline, and hibernating Shop Relay Durable Objects.' },
      { context: 'Personal', project: 'Maratha Shivmudra', detail: 'Edge static asset hosting and SPA routing configuration.' },
    ],
  },
  {
    id: 'firebase-gcp',
    label: 'Firebase · GCP · S3 Storage',
    group: 'cloud',
    x: 865,
    y: 486,
    summary: 'Realtime Firestore governance, atomic transactions, GCP tooling, and S3 SigV4 sync.',
    evidence: [
      { context: 'Industry', project: 'Enterprise & Contract Apps', detail: 'Firebase and Google Cloud Platform integration across production mobile apps.' },
      { context: 'Personal', project: 'Maratha Shivmudra', detail: 'Firestore atomic ID transactions, server aggregations, and admin authentication.' },
      { context: 'Founded Product', project: 'Cifro', detail: 'Custom Rust S3 SigV4 sync supporting Cloudflare R2, AWS S3, Backblaze B2, and MinIO.' },
    ],
  },
];

export const SKILL_EDGES: [string, string][] = [
  ['flutter-multiplatform', 'dart-isolates'],
  ['flutter-multiplatform', 'custom-rendering'],
  ['flutter-multiplatform', 'auto-route'],
  ['flutter-multiplatform', 'clean-ddd'],
  ['flutter-multiplatform', 'bloc-riverpod'],
  ['custom-rendering', 'signals'],
  ['custom-rendering', 'perf-tuning'],
  ['clean-ddd', 'bloc-riverpod'],
  ['clean-ddd', 'signals'],
  ['clean-ddd', 'mvvm-modular'],
  ['clean-ddd', 'automation-tooling'],
  ['dart-isolates', 'rust-ffi'],
  ['rust-ffi', 'kotlin-android'],
  ['rust-ffi', 'platform-channels'],
  ['rust-ffi', 'onnx-ml'],
  ['rust-ffi', 'security-crypto'],
  ['kotlin-android', 'platform-channels'],
  ['kotlin-android', 'onnx-ml'],
  ['kotlin-android', 'cloudflare-edge'],
  ['mvvm-modular', 'encrypted-sql'],
  ['perf-tuning', 'encrypted-sql'],
  ['encrypted-sql', 'security-crypto'],
  ['security-crypto', 'ci-cd'],
  ['ci-cd', 'automation-tooling'],
  ['cloudflare-edge', 'firebase-gcp'],
  ['onnx-ml', 'cloudflare-edge'],
  ['signals', 'perf-tuning'],
];
