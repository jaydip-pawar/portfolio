# Jaydip Pawar — Portfolio

Built with **Astro**, **TypeScript**, **GSAP (ScrollTrigger)**, **Lenis**, and **OGL** (WebGL shaders), plus an optional on-demand compiled **Flutter 3.47 Web mini-widget** that loads **0 bytes** until clicked.

- **Interactive Portfolio (`/`)** — Designed around *"One developer, every screen"* with a calm one-page **Recruiter Mode** toggle, 4 Hot Reload themes (`R`), Widget Inspector cursor, 3D Morphing Device, Exploded 5-Layer Architecture, draggable/zoomable Skills Constellation, Command Center (`⌘K`), and Hidden Terminal (`` ` ``).
- **Static Store & Developer Assets (`/app-ads.txt`, `/apps/*`)** — Lightweight static endpoints alongside clean external-redirect hooks for **Cifro** (`com.pp.cifro`) and **PaySpeak** (`com.pp.payspeak`).

---

## Quick Start (Local Development)

Requires **Node.js 20+**.

```bash
npm install
npm run dev      # Start local dev server (http://localhost:4321)
npm run build    # Typecheck (astro check) + build static site to dist/
npm run preview  # Preview the production static build locally
```

---

## Where to Edit Content

All portfolio copy, projects, experience, skills, and links live in typed data files inside **`src/data/`**:

| File | What to edit there |
| :--- | :--- |
| `src/data/site.ts` | Name, tagline, email, GitHub/LinkedIn links, `contactFormEndpoint`, Hot Reload theme presets, Hero metrics, About story |
| `src/data/experience.ts` | Experience timeline (Skillmine, Snapwork, SalesJinni, Smusy GmbH), industry apps (iMobile Global, iGlobal/RIB, CAGL, ABCD, MMA Fightout, AFHC), Education |
| `src/data/products.ts` | **Cifro** (`com.pp.cifro`, Zero-Knowledge Privacy Ecosystem) & **PaySpeak** (`com.pp.payspeak`) case studies, `storePrivacyUrl` / `externalUrl` redirect hooks, **Maratha Shivmudra**, **Samagra Launcher**, `pub.dev` packages, and open-source repos |
| `src/data/architecture.ts` | 5-layer universal Clean + DDD production app architecture blueprint |
| `src/data/skills.ts` | Interactive Skills Constellation nodes, edges, discipline groups, and production usage |
| `src/data/workflow.ts` | 6-stage AI-assisted engineering workflow |
| `src/data/legal.ts` | Static store/privacy reference metadata for Cifro & PaySpeak |

### Static Public Assets (`public/`)
- `public/jaydip-pawar-resume.pdf` — Web-safe 2-page ATS resume PDF (phone number & home address omitted).
- `public/app-ads.txt` — Authorized Digital Sellers file for PaySpeak.
- `public/brand/` — Product and project icons.
- `public/og-image.png` — 1200×630 Open Graph social preview image.
- `public/flutter-demo/` — Compiled output of `flutter_showcase/` (loaded strictly on click inside the Morphing Device).

---

## Folder Structure

```text
portfolio/
├── astro.config.mjs            # Update `site: 'https://your-domain.com'` before deploy
├── public/                     # Static files served from site root
├── flutter_showcase/           # Standalone Flutter 3.47 mini-widget for the live demo
└── src/
    ├── data/                   # Edit all copy, projects, skills, experience & links here
    ├── layouts/
    │   ├── BaseLayout.astro    # Interactive portfolio shell + SEO + JSON-LD
    │   └── LegalLayout.astro   # Plain zero-JS static page layout
    ├── styles/
    │   ├── tokens.css          # 4 Hot Reload themes + Recruiter Mode palette
    │   ├── global.css          # Base layout, typography, reduced-motion, print styles
    │   └── components.css      # Morphing device, physics deck, 3D stack, skills map, overlays
    ├── scripts/                # Modular TypeScript interactive modules
    │   ├── shader-bg.ts        # OGL WebGL living background shader
    │   ├── inspector-cursor.ts # Flutter Widget Inspector cursor + magnetic snap + trail
    │   ├── hot-reload.ts       # Circular shockwave theme repaint
    │   ├── morphing-device.ts  # 3D Phone -> Tablet -> Desktop -> Browser morph + Flutter trigger
    │   ├── physics-cards.ts    # 3D tilt, Stack/Fan/Grid physics, Case Study modal
    │   ├── exploded-arch.ts    # Scroll-driven 5-layer isometric stack + live SVG pulses
    │   ├── skills-map.ts       # Draggable, pinch-zoomable glowing skill constellation
    │   ├── fps-meter.ts        # Live FPS sparkline
    │   ├── easter-eggs.ts      # Cmd/Ctrl+K Command Center, ` Terminal, Shift+G Dev Grid
    │   └── main.ts             # Orchestrator, Lenis, GSAP, Recruiter Mode, Contact Form
    ├── components/             # Section components
    └── pages/
        ├── index.astro         # Main portfolio
        ├── resume-print.astro  # Print-ready HTML source for web-safe resume PDF
        └── apps/
            ├── cifro/{index,privacy,terms,support}.astro
            └── payspeak/{index,privacy,terms,support}.astro
```

---

## Rebuilding the Optional Flutter 3.47 Web Mini-Widget

```bash
cd flutter_showcase
flutter build web --release --base-href /flutter-demo/
rm -rf ../public/flutter-demo
cp -R build/web ../public/flutter-demo
```

---

## Static Hosting & Custom Domain Deployment

Builds to pure static HTML/CSS/JS in `dist/` and deploys free on **Cloudflare Pages**, **Vercel**, **Netlify**, or **GitHub Pages**:

1. Update `site: 'https://your-domain.com'` in `astro.config.mjs`.
2. Update `siteUrl` in `src/data/site.ts` and the `Sitemap:` URL in `public/robots.txt`.
3. Optional: Set `contactFormEndpoint` in `src/data/site.ts` for silent form submissions (until set, the form validates spam protection and opens a prefilled email draft).
4. Set `storePrivacyUrl` (and `externalUrl` for Cifro) in `src/data/products.ts` once your product sites are live.
