export interface ArchLayer {
  index: number;
  id: string;
  tier: string;
  title: string;
  subtitle: string;
  accent: string;
  components: string[];
  principles: string[];
  engineeringNote: string;
}

export const EXPLODED_ARCHITECTURE = {
  eyebrow: 'SYSTEM DESIGN',
  heading: 'How I Architect Production Apps, Layer by Layer',
  subheading:
    'Scroll or drag the slider to pull a modern multi-platform app apart into its five core layers — keeping UI fast, business rules testable, and platform integrations cleanly isolated.',
  pulseFlow: [
    'User interaction triggers an intent in Presentation',
    'State layer coordinates async lifecycles & invokes Domain',
    'Domain use cases execute pure business rules & contracts',
    'Data repositories fetch APIs, map DTOs & update local cache',
    'Platform layer bridges OS capabilities & native performance',
  ],
  layers: [
    {
      index: 5,
      id: 'ui',
      tier: 'LAYER 05 · PRESENTATION',
      title: 'Responsive UI & Navigation',
      subtitle: 'Adaptive layouts, design tokens & declarative routing',
      accent: '#1AD2FF',
      components: ['Design System Tokens', 'Adaptive Layouts', 'Declarative Routing', 'Frame-Safe Widgets'],
      principles: [
        'Keep presentation widgets thin and free of business rules, API schemas, or storage logic.',
        'Minimize widget rebuild scope and isolate heavy repaints to sustain smooth 60/120 FPS interactions.',
      ],
      engineeringNote:
        'Screens focus strictly on rendering and interaction — adapting cleanly across mobile, tablet, web, and desktop through shared design tokens and modular, reusable widgets.',
    },
    {
      index: 4,
      id: 'state',
      tier: 'LAYER 04 · STATE MANAGEMENT',
      title: 'Predictable State & Lifecycles',
      subtitle: 'Unidirectional data flow & explicit async states',
      accent: '#38F5A6',
      components: ['BLoC / Cubit', 'Riverpod', 'Signals', 'Scoped ViewModels'],
      principles: [
        'Model loading, empty, success, and failure states explicitly instead of juggling scattered booleans.',
        'Defer non-critical initialization past the first frame so cold starts stay fast and responsive.',
      ],
      engineeringNote:
        'State flows in one direction: UI dispatches intents, controllers orchestrate domain use cases, and immutable view states drive predictable updates without race conditions.',
    },
    {
      index: 3,
      id: 'domain',
      tier: 'LAYER 03 · DOMAIN LAYER',
      title: 'Clean + DDD Business Rules',
      subtitle: 'Framework-independent entities, use cases & contracts',
      accent: '#FFB020',
      components: ['Domain Entities', 'Use Cases', 'Repository Contracts', 'Typed Result / Either'],
      principles: [
        'Keep core logic in pure Dart with zero UI or platform imports so unit tests run in milliseconds.',
        'Return explicit failure and success types across boundaries instead of letting raw exceptions leak upward.',
      ],
      engineeringNote:
        'Strict inward dependency rules let multi-engineer teams build and test features independently without tangling core product logic into UI or backend changes.',
    },
    {
      index: 2,
      id: 'data',
      tier: 'LAYER 02 · DATA LAYER',
      title: 'Repositories, APIs & Local Storage',
      subtitle: 'Network clients, caching, DTO mapping & persistence',
      accent: '#FF7A45',
      components: ['REST & GraphQL APIs', 'Local SQLite & Cache', 'DTO ↔ Entity Mappers', 'Retry & Interceptors'],
      principles: [
        'Isolate raw JSON contracts and database tables behind mappers so backend changes stay localized.',
        'Design every network flow for timeouts, token refresh, retries, and graceful offline fallbacks.',
      ],
      engineeringNote:
        'Concrete repositories unify remote services and local storage behind clean domain interfaces — keeping serialization, caching, and error normalization testable in one place.',
    },
    {
      index: 1,
      id: 'native',
      tier: 'LAYER 01 · PLATFORM & NATIVE',
      title: 'Platform Channels & Native SDKs',
      subtitle: 'Clean OS bridges for hardware, security & background tasks',
      accent: '#A7F3D0',
      components: ['Method & Event Channels', 'Kotlin & Swift Plugins', 'FFI Native Bridges', 'OS Hardware APIs'],
      principles: [
        'Keep platform-specific code behind narrow, strongly typed interfaces rather than scattering OS checks across features.',
        'Offload heavy compute or long-running tasks off the UI isolate so animations and gestures never hitch.',
      ],
      engineeringNote:
        'When a product needs low-level OS access or native speed, clean platform channels and FFI connect Dart directly to Android, iOS, desktop, and native system libraries.',
    },
  ] as ArchLayer[],
} as const;
