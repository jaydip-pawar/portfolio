export interface EcosystemModule {
  title: string;
  stage: string;
  detail: string;
}

export interface ProductCaseStudy {
  id: 'cifro' | 'payspeak';
  name: string;
  tagline: string;
  category: string;
  status: string;
  statusTone: 'early' | 'rc' | 'live';
  packageId: string;
  version: string;
  icon: string;
  accent: string;
  platforms: string[];
  stack: string[];
  summary: string;
  problem: string;
  whoItIsFor: string;
  ecosystemModules?: EcosystemModule[];
  decisions: string[];
  architectureSummary: string;
  hardestProblems: {
    title: string;
    detail: string;
  }[];
  privacyHighlights: string[];
  /** Set once the original product website hosts its official Store / Privacy section. Leave blank to show storePrivacyToast. */
  storePrivacyUrl?: string;
  storePrivacyToast: string;
  /** Set when the product's own website is live. Leave blank to show siteToast. */
  externalUrl?: string;
  siteToast?: string;
  mockup: {
    screenTitle: string;
    statusChip: string;
    metrics: { k: string; v: string }[];
    rows: { title: string; sub: string; badge: string }[];
  };
}

export const FOUNDED_PRODUCTS: ProductCaseStudy[] = [
  {
    id: 'cifro',
    name: 'Cifro',
    tagline: 'Encrypt once. Own forever.',
    category: 'Zero-Knowledge Privacy Ecosystem',
    status: 'In Development',
    statusTone: 'early',
    packageId: 'com.pp.cifro',
    version: 'In Development · Android (com.pp.cifro) · iOS, Desktop & Self-Hosted Ecosystem',
    icon: '/brand/cifro.png',
    accent: '#1AD2FF',
    platforms: [
      'Android (com.pp.cifro)',
      'iOS (In Development)',
      '5-Crate Rust Core SDK',
      'Native Desktop & Self-Hosted Node (Planned)',
    ],
    stack: [
      'Flutter & Dart FFI',
      '5-Crate Rust SDK',
      'Encrypted SQLite (Drift)',
      'On-Device ONNX AI',
      'BYOS S3 / R2 / B2 / MinIO',
      'Zero-Knowledge Sharing',
    ],
    summary:
      'A universal zero-knowledge privacy ecosystem currently in active development — combining a Dual-Lens mobile app (Media Gallery + Drive Explorer), a shared 5-crate Rust cryptographic SDK, on-device ONNX AI, Bring-Your-Own-Cloud sync, zero-knowledge sharing protocols, and a native desktop + self-hosted sync roadmap where plaintext never touches disk or remote servers.',
    problem:
      'Big Tech clouds deliver great media UX at the cost of zero privacy; traditional encryption vaults protect files with painful gallery UX; and popular self-hosted photo servers store plaintext on disk without client-side E2EE.',
    whoItIsFor:
      'Privacy-conscious individuals moving away from cloud photo and file scanning, self-hosters who want true client-side E2EE across every file type, and teams needing verifiable zero-knowledge vaults.',
    ecosystemModules: [
      {
        title: '5-Crate Rust Cryptographic & Storage SDK',
        stage: 'In Development',
        detail:
          'Single source of truth across all platforms (`cifro-core`, `cifro-media`, `cifro-ai`, `cifro-storage`, `cifro-ffi`) — Argon2id KDF, BIP-39 24-word recovery, XChaCha20-Poly1305 `.cifro v0.3` containers, `O(1)` passkey rotation (`VaultEnvelope`), zeroizing memory pipelines, and C ABI FFI. Zero cryptography lives in Dart.',
      },
      {
        title: 'Dual-Lens Mobile Vault (com.pp.cifro)',
        stage: 'In Development · Android & iOS',
        detail:
          'Separates a Google Photos-grade Media Lens (masonry grid, 120 FPS pinch-zoom, progressive layers, in-memory 4K streaming, albums, EXIF timeline, editor) from a Drive & Explorer Lens (PDFs, documents, audio, archives, full-text local search), plus Auto-Protect watched folders, MAC-verified Free Up Space, and Private Space.',
      },
      {
        title: 'Private On-Device AI Engine',
        stage: 'In Development',
        detail:
          'Opt-in face clustering, semantic search, and OCR running entirely locally via ONNX Runtime (`CoreML` / `QNN` / `XNNPACK`) with short-lived keystore sub-keys so background indexing runs safely while the vault stays locked.',
      },
      {
        title: 'Universal BYOS Cloud Bridge & Zero-Knowledge Sharing',
        stage: 'In Development / Roadmap',
        detail:
          'Pluggable Rust `StorageDriver` turning Cloudflare R2, AWS S3, Backblaze B2, and MinIO (plus planned Google Drive & WebDAV/NAS) into blind encrypted targets, alongside offline X25519 recipient key slots, `#k=` RFC 3986 native deep links, and planned `H1 ⊕ H2` revocable time-limited grants.',
      },
      {
        title: 'Native Desktop Client & Self-Hosted Sync Node',
        stage: 'Planned Roadmap',
        detail:
          'Native macOS, Windows, and Linux client sharing the exact same Rust SDK (FUSE virtual drive + folder-watch sync) paired with a 1-click Docker blind sync relay (`Cifro-Server`). Browser decryption clients are intentionally excluded to preserve hardware enclave and RAM zeroization guarantees.',
      },
    ],
    decisions: [
      'Engineered all cryptography, `.cifro v0.3` container serialization, multi-layer image processing, ONNX AI orchestration, and S3 sync transport inside a modular 5-crate Rust workspace bridged into Flutter via C ABI FFI (`u64` session handles).',
      'Adopted a Dual-Lens architecture (Media Lens + Drive Lens) backed by 3 segregated encrypted SQLite (`sqlite3mc`) databases where the vault catalog is keyed directly from the unlocked master key and closed immediately on lock.',
      'Designed remote storage around a dumb, blind `StorageDriver` contract so users can run 100% offline locally or connect their own S3/R2/B2/MinIO bucket (and future Google Drive, WebDAV, or self-hosted Docker relay) without any server holding keys.',
      'Enforced a native-only client security boundary (Android, iOS, and planned native Desktop — zero browser decryptor) so hardware enclaves (StrongBox / Secure Enclave) and deterministic memory zeroization hold end to end.',
    ],
    architectureSummary:
      'Dual-Lens Flutter UI (Media + Drive) with GPU-accelerated transitions → reactive Signals & DDD use cases → bounded worker isolates → 3 segregated encrypted SQLite databases → 5-crate Rust FFI SDK & hardware biometric enclaves → Local / BYOS S3 / planned Self-Hosted Sync Node.',
    hardestProblems: [
      {
        title: 'Seekable 4K Encrypted Video Streaming With Zero Disk Plaintext',
        detail:
          'Native players like ExoPlayer and AVPlayer require random byte-range seeking. Implemented 64 KiB chunked AEAD encryption behind a hardened localhost HTTP 206 streaming bridge with bounded in-memory buffers — supporting instant scrubbing both locally and directly over encrypted S3 ranges without ever unpacking plaintext to disk.',
      },
      {
        title: 'Private Background AI Indexing While the Vault Stays Locked',
        detail:
          'To let face and semantic indexing run while charging without keeping the master key exposed, the app issues short-lived read-only sub-keys sealed in the OS keystore so native background tasks process thumbnails directly in Rust and write encrypted staging journals ingested on next unlock.',
      },
      {
        title: '120 FPS Zero-Flicker Pinch-Zoom Gallery Transitions',
        detail:
          'Clones live resident GPU textures on the first frame of a pinch gesture and animates column-density changes directly inside a custom FlowDelegate without widget rebuilds or scroll drift.',
      },
    ],
    privacyHighlights: [
      'Client-side E2EE invariant: zero plaintext on disk, zero keys on any remote server, zero browser decryption',
      'Zero analytics, zero ad trackers, and offline-first local use with zero mandatory accounts',
      'Excluded from Android & iOS cloud backups with hardware StrongBox / Secure Enclave wrapping & screen-capture defense',
    ],
    storePrivacyToast:
      'Cifro (com.pp.cifro) is currently in development — store & privacy links will redirect to the official Cifro website once launched.',
    siteToast: 'Cifro official website is currently in development — coming soon.',
    mockup: {
      screenTitle: 'CIFRO · PRIVACY ECOSYSTEM',
      statusChip: 'IN DEVELOPMENT · COM.PP.CIFRO',
      metrics: [
        { k: 'Rust SDK', v: '5 Crates · 16KB' },
        { k: 'Encryption', v: '64 KiB AEAD' },
        { k: 'Passkey', v: 'O(1) Rotate' },
      ],
      rows: [
        {
          title: 'Dual-Lens Mobile Vault',
          sub: 'Encrypted gallery, 4K RAM video, Drive explorer & auto-protect',
          badge: 'MOBILE',
        },
        {
          title: '5-Crate Rust SDK & On-Device AI',
          sub: 'XChaCha20, Argon2id, face grouping, semantic search & OCR',
          badge: 'RUST FFI',
        },
        {
          title: 'BYOS Cloud, ZK Sharing & Desktop',
          sub: 'S3/R2/B2 E2EE sync, X25519/#k= sharing & Docker relay roadmap',
          badge: 'ECOSYSTEM',
        },
      ],
    },
  },
  {
    id: 'payspeak',
    name: 'PaySpeak',
    tagline: 'Zero-hardware neural UPI voice soundbox.',
    category: 'Offline Merchant Fintech & On-Device ML',
    status: 'Pre-Launch · v1.0',
    statusTone: 'rc',
    packageId: 'com.pp.payspeak',
    version: 'v1.0 · Android Native (com.pp.payspeak) + Cloudflare Edge',
    icon: '/brand/payspeak.svg',
    accent: '#FFB020',
    platforms: ['Android Native (Kotlin)', 'Cloudflare Workers + R2 + Durable Objects'],
    stack: [
      'Native Kotlin & Material 3',
      'On-Device ONNX Runtime',
      '7-Language Offline Neural TTS',
      'Room SQLite & WorkManager',
      'Pure-Kotlin TLS WebSockets',
      'Cloudflare Edge Infrastructure',
    ],
    summary:
      'Turns any Android phone into a portable UPI & Bank SMS voice soundbox with a private local payment ledger, on-device spam and fraud filtering, 7-language offline neural voices, and live multi-phone shop staff relay.',
    problem:
      'Small shopkeepers pay recurring monthly hardware rentals for physical payment soundboxes, while typical alert apps struggle with false positives, robotic system TTS, and OEM background kills.',
    whoItIsFor:
      'Indian kirana stores, street vendors, auto/cab drivers, delivery partners, and multi-counter shop teams.',
    decisions: [
      'Engineered 100% in native Kotlin with zero heavy third-party networking or analytics SDKs for fast wakeups and small footprint.',
      'Trained a compact quantized ONNX intent & entity classifier paired with deterministic sender/anti-spoof rules so fake payment alerts, OTPs, and collect requests are filtered out on-device.',
      'Eliminated unreliable Android system TTS completely by shipping 13 self-hosted offline neural voice packs across 7 Indian languages (English, Hindi, Marathi, Gujarati, Bengali, Kannada, Telugu).',
      'Designed an Android 14–16 compliant background execution path without always-on foreground services, plus a zero-PII WebSocket shop relay running on hibernating Cloudflare Durable Objects.',
    ],
    architectureSummary:
      'Notification & optional Bank SMS capture → anti-spoof & ONNX intent/NER extraction → cross-source deduplication engine → local Room ledger + overlapped streaming neural voice playback → optional zero-PII Shop Team relay.',
    hardestProblems: [
      {
        title: 'Cross-Source UPI Notification & Bank SMS Deduplication',
        detail:
          'A single UPI payment frequently triggers both an app notification and a bank SMS seconds apart in either order — while busy counters legitimately receive consecutive identical ₹20 payments. Built a 1-to-1 cross-source pairing engine with UTR sanitization, burst detection, a preemption grace window, and fallback recovery if audio fails.',
      },
      {
        title: 'Offline 7-Language Neural Speech Without System TTS',
        detail:
          'Implemented a pure-Kotlin grapheme-to-phoneme and Indian numbering engine driving quantized ONNX neural voice models, overlapping an instant pre-announcement chime with concurrent PCM audio streaming and shop-noise presence EQ.',
      },
      {
        title: 'Zero-PII Multi-Phone Shop Relay on Edge Durable Objects',
        detail:
          'Built a lightweight pure-Kotlin TLS WebSocket client connected to hibernating Cloudflare SQLite Durable Objects so staff devices announce live counter payments without ever transmitting raw SMS text or customer names.',
      },
    ],
    privacyHighlights: [
      'Raw notifications, SMS alerts, and payment history remain strictly on-device (local Room SQLite)',
      'Zero user accounts, zero Firebase/Crashlytics, zero SMS inbox reading; Free tier funded by voluntary rewarded ads + ad-free Pro tier',
      'Optional Shop Team relay sends only amount and payment app label (never customer PII); scrubbed detection feedback is opt-outable in Settings',
    ],
    storePrivacyToast:
      'PaySpeak store & privacy section redirect to the official PaySpeak website is currently under development — coming soon.',
    externalUrl: 'https://payspeak.in',
    mockup: {
      screenTitle: 'PAYSPEAK · VOICE SOUNDBOX',
      statusChip: '7 LANGUAGES · OFFLINE ONNX',
      metrics: [
        { k: 'AI Parser', v: '668 KB ONNX' },
        { k: 'Voices', v: '13 Neural' },
        { k: 'Coverage', v: '164+ UPI Apps' },
      ],
      rows: [
        { title: 'Instant Payment Alerts', sub: '164+ UPI apps + Bank SMS deduplication', badge: 'LIVE' },
        { title: 'Offline Indic Neural Voices', sub: 'EN · HI · MR · GU · BN · KN · TE', badge: 'OFFLINE' },
        { title: 'Shop Owner → Staff Relay', sub: 'Multi-phone sync with zero customer PII', badge: 'EDGE' },
      ],
    },
  },
];

export const SHIVMUDRA_PROJECT = {
  nameEn: 'Maratha Shivmudra Pratishthan',
  nameMr: 'मराठा शिवमुद्रा प्रतिष्ठान',
  registration: 'नोंदणी क्र: एफ ७८३७२/मुंबई',
  shloka: '॥ प्रतिपच्चंद्रलेखेव वर्धिष्णुर्विश्ववंदिता शाहसूनोः शिवस्यैषा मुद्रा भद्राय राजते ॥',
  shlokaNote: 'Historic Rajmudra inscription of Chhatrapati Shivaji Maharaj',
  status: 'Live on Web',
  liveUrl: 'https://marathashivmudra.in',
  icon: '/brand/maratha-shivmudra.png',
  summary:
    'Official bilingual (Marathi & English) digital membership, verified QR identity card, referral campaign, and 4-tier governance portal for Maratha Shivmudra Pratishthan — a registered Maharashtra public trust dedicated to healthcare, education, Gad-Kille (hill-fort) conservation, authentic history, and social service.',
  platforms: ['Flutter Web PWA', 'Firebase Firestore & Auth', 'Mobile Ready'],
  pillars: [
    'Health & Medical Aid',
    'Child Education Support',
    'Gad-Kille (Fort) Conservation',
    'Cultural Preservation',
    'Authentic History',
    'Youth Entrepreneurship',
    'Social Service & Relief',
  ],
  engineeringHighlights: [
    {
      title: 'Custom Devanagari Syllable-Cluster Virtual Keyboard',
      detail:
        'Built a custom Marathi virtual keyboard supporting live conjuncts (क्ष, ज्ञ, श्र, त्र), dynamic barakhadi suggestions, canonical Unicode matra ordering, and phonetic hardware typing.',
    },
    {
      title: 'Live Marathi Transliteration & Offline Phonetic Fallback',
      detail:
        'Implemented real-time English-to-Marathi phonetic suggestions with strict Marathi orthography ranking plus an algorithmic offline transliteration fallback.',
    },
    {
      title: 'Atomic District ID Minting & Public QR Verification',
      detail:
        'Automated unique district-coded membership ID issuance across 727 districts and 2,430 talukas upon full profile completion, verifiable publicly by scanning each member’s QR card.',
    },
    {
      title: 'Browser WebRTC Camera & 4-Tier Governance Console',
      detail:
        'Added live browser selfie capture for ID cards, remote session synchronization, and a hierarchical dashboard managing State, Divisional, District, and Taluka committees.',
    },
  ],
} as const;

export interface PersonalAppItem {
  id: string;
  name: string;
  tagline: string;
  category: string;
  status: string;
  summary: string;
  highlights: string[];
  stack: string[];
}

export interface OpenSourceItem {
  name: string;
  kind: 'pub.dev Package' | 'Architecture Repo';
  badge: string;
  description: string;
  highlights: string[];
  primaryUrl: string;
  primaryLabel: string;
  secondaryUrl?: string;
  secondaryLabel?: string;
}

export const OTHER_PERSONAL_APPS: PersonalAppItem[] = [
  {
    id: 'samagra-launcher',
    name: 'Samagra Launcher',
    tagline: 'Minimalist, gesture-aware Android home screen launcher built in Flutter + Kotlin.',
    category: 'Personal Android App',
    status: 'In Development',
    summary:
      'A fast custom Android home launcher pairing a clean Flutter UI with native Kotlin platform channels for installed app indexing, icon packs, and frictionless A–Z edge navigation.',
    highlights: [
      'Custom edge-only Alphabet Slider integrated with Android System Gesture Exclusion so A–Z scrubbing never conflicts with OS back gestures.',
      'Native Kotlin channels for live app install/uninstall broadcasts, custom icon packs, and Device Admin shortcuts.',
      'Off-main-thread wallpaper dominant-color & palette extraction isolate with Riverpod 3 state and Hive persistence.',
    ],
    stack: ['Flutter', 'Riverpod 3', 'AutoRoute', 'Native Kotlin Channels', 'Hive', 'Isolates'],
  },
];

export const OPEN_SOURCE_WORK: OpenSourceItem[] = [
  {
    name: 'expandable_column',
    kind: 'pub.dev Package',
    badge: 'pub.dev · v0.0.1',
    description:
      'An expandable Flutter column widget that supports scrolling while still allowing Expanded and Spacer widgets — solving classic unbounded-height overflow issues in responsive layouts.',
    highlights: ['Scrollable + Expanded/Spacer support', 'Responsive layout friendly', 'Published on pub.dev'],
    primaryUrl: 'https://pub.dev/packages/expandable_column',
    primaryLabel: 'View on pub.dev ↗',
    secondaryUrl: 'https://github.com/Wing-Works/expandable_column',
    secondaryLabel: 'GitHub ↗',
  },
  {
    name: 'twofold',
    kind: 'pub.dev Package',
    badge: 'pub.dev · v0.2.0',
    description:
      'A lightweight, explicit Dart utility for representing dual-outcome values (failure or success) cleanly across repositories, use cases, and Flutter state layers.',
    highlights: ['Explicit Failure / Success typing', 'Zero-boilerplate functional handling', 'Published on pub.dev'],
    primaryUrl: 'https://pub.dev/packages/twofold',
    primaryLabel: 'View on pub.dev ↗',
    secondaryUrl: 'https://github.com/Wing-Works/twofold',
    secondaryLabel: 'GitHub ↗',
  },
  {
    name: 'flutter_bloc_architecture',
    kind: 'Architecture Repo',
    badge: 'GitHub · Clean + BLoC',
    description:
      'Reference Flutter architecture implementing Clean Architecture principles with BLoC state management organized in a scalable, testable modular structure.',
    highlights: ['Layered Clean Architecture', 'BLoC state orchestration', 'Modular feature boundaries'],
    primaryUrl: 'https://github.com/Wing-Works/flutter_bloc_architecture',
    primaryLabel: 'View Repo ↗',
  },
  {
    name: 'flutter-modular-architecture',
    kind: 'Architecture Repo',
    badge: 'GitHub · Modular BLoC',
    description:
      'Modular Flutter blueprint demonstrating clean package/module separation with BLoC state management for growing multi-engineer mobile teams.',
    highlights: ['Multi-module isolation', 'Scalable team structure', 'BLoC pattern reference'],
    primaryUrl: 'https://github.com/Wing-Works/flutter-modular-architecture',
    primaryLabel: 'View Repo ↗',
  },
];
