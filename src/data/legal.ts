export interface AppLegalSpec {
  slug: 'cifro' | 'payspeak';
  name: string;
  tagline: string;
  status: string;
  packageId: string;
  packageIdWarning?: string;
  platforms: string;
  developerName: string;
  supportEmail: string;
  websiteUrl: string;
  hasAccounts: boolean;
  hasAds: boolean;
  lastUpdated: string;
  overviewSummary: string;
  keyCapabilities: string[];
  permissionsAndroid: { name: string; purpose: string }[];
  permissionsIos?: { name: string; purpose: string }[];
  sdksAndServices: { name: string; category: string; dataShared: string }[];
  dataFlows: {
    localOnly: string[];
    outboundOptional: string[];
    retentionAndDeletion: string[];
  };
  termsClauses: { title: string; body: string }[];
  supportFaqs: { q: string; a: string }[];
  verificationChecklist: string[];
}

export const LEGAL_APPS: Record<'cifro' | 'payspeak', AppLegalSpec> = {
  cifro: {
    slug: 'cifro',
    name: 'Cifro',
    tagline: 'Zero-Knowledge Offline-First Privacy Ecosystem (Media, Drive, BYOS & Self-Hosted)',
    status: 'In Development',
    packageId: 'com.pp.cifro',
    platforms: 'Android (Primary) · iOS (In Development) · Desktop & Self-Hosted (Planned)',
    developerName: 'Jaydip Bhagwan Pawar',
    supportEmail: 'mrpawar@zohomail.in',
    websiteUrl: '',
    hasAccounts: false,
    hasAds: false,
    lastUpdated: 'December 14, 2026 (Code-Audited Draft — Pending Author Sign-Off)',
    overviewSummary:
      'Cifro is an offline-first encrypted photo, video, and document vault built with Flutter and a native Rust cryptography SDK (Argon2id + XChaCha20-Poly1305). Protected files are sealed in `.cifro` containers and decrypted strictly in memory for viewing or streaming, with optional on-device AI organization and optional Bring-Your-Own-Storage (S3/R2/B2/MinIO) encrypted sync.',
    keyCapabilities: [
      'Client-side Argon2id KDF & XChaCha20-Poly1305 AEAD container encryption (Rust `cifro-core`).',
      'Zero plaintext written to disk: 64 KiB Rogaway STREAM chunks served via localhost-only HTTP 206 Range streaming.',
      '3 segregated encrypted SQLite databases (`sqlite3mc`), with `vault_catalog.db` keyed from the unlocked Vault Master Key and closed on lock.',
      'Opt-in on-device AI indexing (face clustering, semantic search, OCR) via local ONNX Runtime (`CoreML` / `QNN` / `XNNPACK`).',
      'Opt-in Bring-Your-Own-Storage cloud sync directly to user-controlled S3-compatible buckets with zero Cifro servers.',
    ],
    permissionsAndroid: [
      {
        name: 'READ_MEDIA_IMAGES, READ_MEDIA_VIDEO, READ_MEDIA_AUDIO, READ_MEDIA_VISUAL_USER_SELECTED (and legacy READ/WRITE_EXTERNAL_STORAGE)',
        purpose: 'Display device gallery media and import user-selected photos, videos, and audio into encrypted `.cifro` containers.',
      },
      {
        name: 'MANAGE_EXTERNAL_STORAGE (All Files Access)',
        purpose: 'Drive/Explorer Lens file vaulting, watched-folder auto-protection, and scanning `.cifro` containers across user directories.',
      },
      {
        name: 'MANAGE_MEDIA',
        purpose: 'Optional user-initiated cleanup of unencrypted original files after verified encryption ("Free Up Space").',
      },
      {
        name: 'ACCESS_MEDIA_LOCATION',
        purpose: 'Read EXIF GPS coordinates strictly on-device for offline Places grouping (never transmitted).',
      },
      {
        name: 'USE_BIOMETRIC, USE_FINGERPRINT',
        purpose: 'Unlock the vault using hardware-backed Android Keystore StrongBox/TEE AES-256-GCM key wrapping.',
      },
      {
        name: 'POST_NOTIFICATIONS, RUN_USER_INITIATED_JOBS, RECEIVE_BOOT_COMPLETED',
        purpose: 'Show progress notifications and resume user-initiated AI model downloads, background encryption/indexing, and BYOS sync jobs.',
      },
      {
        name: 'INTERNET, ACCESS_NETWORK_STATE',
        purpose: 'Used ONLY for localhost loopback (`127.0.0.1`) streaming decryption, optional user-initiated AI model downloads, optional BYOS S3 sync, and (currently flagged below) runtime font fetching.',
      },
    ],
    permissionsIos: [
      {
        name: 'NSPhotoLibraryUsageDescription / NSPhotoLibraryAddUsageDescription',
        purpose: 'Import media to encrypt into the vault and export decrypted copies back to the photo library when explicitly requested by the user.',
      },
      {
        name: 'NSFaceIDUsageDescription',
        purpose: 'Securely unlock the encrypted vault via iOS Secure Enclave Keychain (`kSecAttrAccessibleWhenPasscodeSetThisDeviceOnly`).',
      },
      {
        name: 'UIBackgroundModes (processing) / BGTaskScheduler',
        purpose: 'Run scheduled on-device AI indexing, file index reconciliation, and opt-in BYOS cloud sync while charging.',
      },
      {
        name: 'NSAllowsLocalNetworking',
        purpose: 'Permit AVPlayer to read decrypted chunks from the in-memory `127.0.0.1` loopback streaming server.',
      },
    ],
    sdksAndServices: [
      {
        name: 'Analytics, Crash Reporting & Advertising SDKs',
        category: 'None',
        dataShared: 'ZERO. No Firebase, Crashlytics, AdMob, Sentry, Mixpanel, Amplitude, or ad trackers exist in the codebase.',
      },
      {
        name: 'HuggingFace / models.cifro.app (Opt-in AI Models)',
        category: 'Model Artifact Download',
        dataShared: 'Only standard HTTPS GET request metadata (IP address, User-Agent) when the user explicitly chooses to download SHA-256-verified ONNX model weights.',
      },
      {
        name: 'User-Supplied S3-Compatible Storage (Opt-in BYOS Sync)',
        category: 'User-Controlled Cloud Bucket',
        dataShared: 'Client-side AEAD-encrypted blobs (`.cifro`, `.cthb`, `.cjrn`, `.csnp`) sent directly from the device to the user’s chosen Cloudflare R2, AWS S3, Backblaze B2, or MinIO bucket. Cifro operates no intermediate server.',
      },
      {
        name: 'Google Fonts (`google_fonts` package — AUDIT FLAG)',
        category: 'Typography (Pending Fix)',
        dataShared: 'Code audit found `GoogleFonts.inter()` is currently invoked without bundled font assets or `allowRuntimeFetching = false`, which may fetch font files from `fonts.gstatic.com`. Recommended fix: bundle Inter TTFs locally and disable runtime fetching before launch.',
      },
    ],
    dataFlows: {
      localOnly: [
        'All photos, videos, PDFs, documents, `.cifro` containers, passkeys, recovery keys, face embeddings, semantic search indexes, and OCR text stay strictly on your device.',
        'Android `allowBackup="false"`, `backup_rules.xml`, `data_extraction_rules.xml`, and iOS `isExcludedFromBackup = true` exclude vault directories, databases, and keys from OS cloud backups.',
        'Native screen protection (`FLAG_SECURE` on Android, capture blur shield on iOS) and sensitive/expiring clipboard flags protect decrypted views.',
      ],
      outboundOptional: [
        'No network traffic is required for core offline vault use (once `google_fonts` runtime fetching is disabled).',
        'Opt-in AI model downloads fetch pinned SHA-256-verified ONNX files from `models.cifro.app` or `huggingface.co`.',
        'Opt-in BYOS Cloud Sync communicates directly with the S3 endpoint configured by the user, storing credentials solely in local OS Keystore / Keychain.',
        'Explicit user-triggered Share/Export stages decrypted files temporarily via OS share sheets (`FileProvider` / `UIActivityViewController`).',
      ],
      retentionAndDeletion: [
        'Cifro has NO user accounts, logins, or developer-hosted servers containing user data. Therefore, a web Account Deletion portal is not required under Google Play or Apple App Store account deletion policies.',
        'Users can permanently wipe all local databases, cached ciphertexts, cloud credentials, and OS Keystore keys at any time inside the app via Full Reset, or by uninstalling the app.',
        'Users who enabled BYOS S3 sync control retention and deletion directly in their own S3/R2/B2/MinIO bucket.',
      ],
    },
    termsClauses: [
      {
        title: '1. Zero-Knowledge Responsibility & Recovery Keys',
        body: 'Because Cifro encrypts your vault locally using keys derived from your passkey and never transmits keys to the developer, we cannot reset your passkey or recover encrypted files if you lose both your passkey and your emergency recovery key. Keep your recovery key backed up offline.',
      },
      {
        title: '2. Bring-Your-Own-Storage (BYOS) Cloud Sync',
        body: 'When you connect a third-party S3-compatible bucket (such as Cloudflare R2, AWS S3, Backblaze B2, or MinIO), your relationship, storage fees, uptime, and data retention for that bucket are governed by your chosen storage provider.',
      },
      {
        title: '3. Software In Development & Local Backups',
        body: 'Cifro is currently in active development. While engineered with extensive automated test coverage and crash-safe journals, you remain responsible for maintaining independent backups of irreplaceable media.',
      },
      {
        title: '4. Acceptable Use & Intellectual Property',
        body: 'You retain 100% ownership of all files encrypted with Cifro. You agree not to use the application in violation of applicable laws.',
      },
    ],
    supportFaqs: [
      {
        q: 'Does Cifro upload my photos or face data to any server?',
        a: 'No. By default Cifro operates 100% locally. Face clustering, semantic search, and OCR run on-device via ONNX Runtime. If you opt in to BYOS Sync, only client-side encrypted blobs are uploaded directly to your own S3 bucket.',
      },
      {
        q: 'I forgot my passkey. Can support recover my vault?',
        a: 'No — Cifro is zero-knowledge. You can only restore access using the emergency recovery key generated during vault setup.',
      },
      {
        q: 'How do I delete all my data from Cifro?',
        a: 'Use the in-app Reset option to wipe all local encrypted databases, caches, and Keystore keys, then uninstall Cifro. If you enabled BYOS sync, delete the objects directly in your own S3/R2/B2 bucket.',
      },
      {
        q: 'Do you support desktop or iOS?',
        a: 'Android (`com.pp.cifro`) is the primary active development target today. The native iOS Swift + XCFramework build is in progress, and a native desktop client (macOS/Windows/Linux with FUSE) plus self-hosted Docker sync node are planned on the ecosystem roadmap.',
      },
    ],
    verificationChecklist: [
      'Confirm `com.pp.cifro` is applied in Android `build.gradle.kts` and iOS `project.pbxproj` before Play/App Store submission.',
      'Bundle Inter `.ttf` font files locally and set `GoogleFonts.config.allowRuntimeFetching = false` so offline zero-network claims hold 100% strictly.',
      'Create iOS `PrivacyInfo.xcprivacy` privacy manifest before App Store Connect submission.',
      'Prepare Google Play All Files Access (`MANAGE_EXTERNAL_STORAGE`) and `MANAGE_MEDIA` policy declarations explaining Drive Lens & encrypted vault management.',
      'Redirect portfolio store/privacy buttons to the official Cifro website once the site is launched.',
    ],
  },

  payspeak: {
    slug: 'payspeak',
    name: 'PaySpeak',
    tagline: 'Offline Neural UPI & Bank SMS Voice Soundbox + Private Ledger',
    status: 'Release Candidate (v1.0 · Play Store Pre-Launch)',
    packageId: 'com.pp.payspeak',
    platforms: 'Android (minSdk 26 · targetSdk 36 · Play Store & Direct APK)',
    developerName: 'Jaydip Bhagwan Pawar',
    supportEmail: 'support@payspeak.in',
    websiteUrl: 'https://payspeak.in',
    hasAccounts: false,
    hasAds: true,
    lastUpdated: 'December 14, 2026 (Code-Audited Draft — Pending Author Sign-Off)',
    overviewSummary:
      'PaySpeak converts an Android phone into a portable UPI and Bank SMS voice soundbox with a private on-device payment ledger. Payment parsing, fraud/spam filtering, and voice announcements across 7 Indian languages run 100% locally via quantized ONNX neural models — with optional zero-PII Shop Team live relay, voluntary rewarded ads (Free tier), and Google Play Billing (PaySpeak Pro).',
    keyCapabilities: [
      'Detects verified UPI & bank payment alerts across 164+ Indian apps and optional Bank SMS fallback.',
      'On-device 668 KB INT8 ONNX Joint Intent + BIO NER parser + TRAI DLT & WhatsApp anti-spoof guardrails.',
      '13 self-hosted offline neural voice packs across 7 Indian languages (`en`, `hi`, `mr`, `gu`, `bn`, `kn`, `te`) — zero dependency on Android system TTS.',
      'Symmetric 4-scenario Notification↔SMS deduplication engine and private local Room payment ledger.',
      'Optional zero-PII Shop Owner → Staff live relay over WebSockets (Cloudflare Durable Objects).',
    ],
    permissionsAndroid: [
      {
        name: 'BIND_NOTIFICATION_LISTENER_SERVICE',
        purpose: 'Read incoming UPI/payment app notifications on-device to detect and announce verified received/sent payments with 0ms latency.',
      },
      {
        name: 'RECEIVE_SMS (Optional fallback — Play review note below)',
        purpose: 'Optional fallback to detect Bank SMS payment credits/debits when a UPI app notification does not fire. PaySpeak NEVER requests `READ_SMS` (inbox history) or `SEND_SMS`.',
      },
      {
        name: 'POST_NOTIFICATIONS',
        purpose: 'Display status notifications, free-pass reminders, and Worker On-Duty shift indicators.',
      },
      {
        name: 'FOREGROUND_SERVICE, FOREGROUND_SERVICE_REMOTE_MESSAGING',
        purpose: 'Used strictly when a linked Shop Staff phone is actively toggled "On Duty" to maintain the live WebSocket relay (`WorkerOnDutyService`), plus short-lived Expedited WorkManager `shortService` fallback for cold SMS speech.',
      },
      {
        name: 'WAKE_LOCK, RECEIVE_BOOT_COMPLETED, MODIFY_AUDIO_SETTINGS',
        purpose: 'Keep CPU awake briefly during audio synthesis, restore listeners after reboot, and manage AudioFocus/ducking cleanly during announcements.',
      },
      {
        name: 'INTERNET, ACCESS_NETWORK_STATE',
        purpose: 'Download OTA voice/NER model updates, sync server UTC time for tamper-proof free pass accounting, load voluntary rewarded ads (Free tier), process Play Billing (Pro), send optional scrubbed detection feedback, and run optional Shop Team relay.',
      },
      {
        name: 'AD_ID & AdServices / BILLING (Merged by AdMob, AppLovin MAX, InMobi & Play Billing SDKs)',
        purpose: 'Serve voluntary rewarded video ads to unlock free days and process PaySpeak Pro subscriptions via Google Play.',
      },
      {
        name: 'REQUEST_INSTALL_PACKAGES, REQUEST_IGNORE_BATTERY_OPTIMIZATIONS (Direct APK flavor ONLY)',
        purpose: 'Declared exclusively in the non-Play `directApk` distribution flavor for SHA-256 self-updates and OEM battery-kill mitigation; absent from Play Store builds.',
      },
    ],
    sdksAndServices: [
      {
        name: 'Analytics & Crashlytics SDKs',
        category: 'None',
        dataShared: 'ZERO. No Firebase, Crashlytics, Sentry, Mixpanel, or third-party behavioral analytics SDKs are included.',
      },
      {
        name: 'Google AdMob, AppLovin MAX & InMobi (Rewarded Ads — Free Tier Only)',
        category: 'Advertising Mediation',
        dataShared: 'When Free-tier users load or watch voluntary rewarded video ads, these ad SDKs may collect Android Advertising ID (`AD_ID`), IP address, coarse region, device model, and ad interaction diagnostics under their respective privacy policies. Disabled for PaySpeak Pro subscribers.',
      },
      {
        name: 'Google Play Billing (`billing-ktx`) & Play In-App Updates',
        category: 'Subscriptions & Updates',
        dataShared: 'Handled directly by Google Play to verify `payspeak_pro` subscriptions (monthly/yearly, including UPI AutoPay pending states) and deliver Play Store updates.',
      },
      {
        name: 'PaySpeak Cloudflare Edge Backend (`payspeak-api.payspeak-in.workers.dev`)',
        category: 'OTA Models, Time Sync, Optional Feedback & Shop Relay',
        dataShared: 'Serves OTA ONNX model/voice ZIPs, UTC clock time, optional scrubbed detection feedback (with random `anon_install_id`), and optional zero-PII Shop Team relay payloads.',
      },
    ],
    dataFlows: {
      localOnly: [
        'All raw payment notifications, raw SMS text, Room ledger (`announced_payments`), and rejected-alert buffers (`captured_messages`) are processed and stored exclusively on-device.',
        'Payment extraction (ONNX NER) and neural voice synthesis (KittenTTS / SYSPIN VITS) run 100% locally on the device CPU.',
        'Android Auto Backup & Device-to-Device transfer explicitly exclude `payspeak_database*`, `pass_store.xml`, `shop_team.xml`, `preferences.xml`, and downloaded models.',
        'Explicitly NOT requested: no `READ_SMS`, `SEND_SMS`, `BIND_ACCESSIBILITY_SERVICE`, `QUERY_ALL_PACKAGES`, Location, Contacts, Camera, or Microphone.',
      ],
      outboundOptional: [
        'Detection Feedback (`Improve detection` toggle, ON by default and opt-outable in Settings): runs on-device `PrivacyScrubber` (stripping names, exact amounts, balances, accounts, phones, OTPs, UTRs, dates, IFSCs, URLs; skipping WhatsApp/OTPs/promos; capped at 5/day) plus server-side re-scrubbing before saving structural templates tagged with a random `anon_install_id`. Manual user-submitted false/missed reports preserve the numeric amount for parser debugging while scrubbing PII.',
        'Optional Shop Team Relay (`ShopChannelDO`): transmits strictly a zero-PII allowlist (`amount_paise`, `txn_type`, `app_name`, `source_package`, `bank_label`, `event_id`, timestamp) — never raw notification/SMS text, customer names, VPAs, or account balances — buffered for up to 200 events / 24 hours.',
        'Voluntary Rewarded Ads (Free tier): ad networks receive standard ad telemetry only when ads are requested.',
      ],
      retentionAndDeletion: [
        'PaySpeak has NO user accounts, emails, phone numbers, or passwords. A web Account Deletion form is therefore not required under Google Play’s Account Deletion policy.',
        'Delete local payment history anytime inside the app (`Settings → Clear payment history`) or uninstall the app.',
        'Revoke linked Shop Staff devices anytime in Shop Team settings; Shop relay ring buffers retain only the latest 200 zero-PII events / 24h catch-up.',
        'To request deletion of any feedback templates tied to your installation or relay channel IDs, email `support@payspeak.in`.',
      ],
    },
    termsClauses: [
      {
        title: '1. Merchant Verification Responsibility',
        body: 'PaySpeak is an audio convenience assistant that parses local device notifications and optional SMS messages. Network delays, OEM background restrictions, or modified bank formats can delay or omit announcements. Merchants should always verify high-value settlements directly inside their official UPI or banking app.',
      },
      {
        title: '2. Free Tier (Voluntary Rewarded Ads) & PaySpeak Pro Subscriptions',
        body: 'PaySpeak may be used free via voluntary rewarded video ad passes or ad-free via PaySpeak Pro (`payspeak_pro`, billed monthly or yearly through Google Play). Subscriptions renew automatically unless cancelled in Google Play → Subscriptions prior to renewal.',
      },
      {
        title: '3. Shop Team Live Relay',
        body: 'Shop Owners are responsible for managing authorized Staff devices paired via QR code and revoking lost or former-staff devices promptly.',
      },
      {
        title: '4. No Banking or Financial Advice',
        body: 'PaySpeak is an independent utility not affiliated with NPCI, PhonePe, Google Pay, Paytm, BharatPe, BHIM, WhatsApp, or any bank.',
      },
    ],
    supportFaqs: [
      {
        q: 'Why did PaySpeak stop speaking after my phone screen turned off?',
        a: 'Some OEMs (Xiaomi/HyperOS, Vivo, Oppo, Realme, Samsung) aggressively kill background apps. Open PaySpeak’s built-in Reliability Guide to enable Unrestricted Battery & Auto-Start for PaySpeak.',
      },
      {
        q: 'Does PaySpeak read my old SMS inbox or personal chats?',
        a: 'No. PaySpeak does not request `READ_SMS` and ignores personal chats and OTPs. Only live incoming payment alerts from recognized UPI apps (and optional live bank SMS credits) are checked locally on-device.',
      },
      {
        q: 'How do I cancel or restore PaySpeak Pro?',
        a: 'Manage or cancel subscriptions directly in Google Play Store → Payments & subscriptions → Subscriptions. Reinstalling PaySpeak automatically restores active Play Billing purchases.',
      },
      {
        q: 'How do I disable automatic detection feedback?',
        a: 'Open Settings in PaySpeak and toggle off "Improve detection". Core payment detection and offline voices continue working identically.',
      },
    ],
    verificationChecklist: [
      'Confirm `RECEIVE_SMS` strategy for Google Play submission: it is currently declared in `main/AndroidManifest.xml` (inherited by `playStoreRelease`). Either obtain Google Play SMS Permissions Declaration approval OR move `RECEIVE_SMS` strictly to `directApk/AndroidManifest.xml` if Play rejects it.',
      'Verify `website/app-ads.txt` / `/app-ads.txt`: the `# applovin.com` line is currently commented out while AppLovin MAX is configured in `gradle.properties` — confirm required AppLovin publisher entries before launch.',
      'Implement a scheduled Cloudflare Worker Cron Trigger to actually auto-purge D1 feedback rows older than 90 days (matching the 90-day retention statement in `PaySpeak/website/privacy.html`).',
      'Prepare Play Console FGS justification video demonstrating `WorkerOnDutyService` (`FOREGROUND_SERVICE_REMOTE_MESSAGING`) for Shop Team live relay.',
      'Confirm whether Play Console "Developer Website" will point to this portfolio domain or `https://payspeak.in` (remember Google AdMob crawls `<developer-website>/app-ads.txt`).',
    ],
  },
};
