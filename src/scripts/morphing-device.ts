import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SITE } from '../data/site';

type DeviceForm = 'phone' | 'tablet' | 'desktop' | 'browser';

const FORMS: DeviceForm[] = ['phone', 'tablet', 'desktop', 'browser'];

const FORM_COPY: Record<
  DeviceForm,
  {
    counter: string;
    chromeTitle: string;
    url: string;
    kicker: string;
    headline: string;
    sub: string;
    s1k: string;
    s1v: string;
    s2k: string;
    s2v: string;
    inspectorTag: string;
  }
> = {
  phone: {
    counter: '01 / 04 · PHONE',
    chromeTitle: 'Android / iOS · 390×844',
    url: 'app://mobile-shell',
    kicker: 'MOBILE TARGET · ANDROID & IOS',
    headline: 'Compact Touch-First Shell',
    sub: 'Bottom navigation, fluid gesture physics, hardware-backed storage, and native platform channels.',
    s1k: 'Frame Budget',
    s1v: '60 / 120 FPS',
    s2k: 'Architecture',
    s2v: 'Clean + DDD',
    inspectorTag: 'PhoneScaffold',
  },
  tablet: {
    counter: '02 / 04 · TABLET',
    chromeTitle: 'Tablet Adaptive · 1024×768',
    url: 'app://adaptive-master-detail',
    kicker: 'TABLET TARGET · ADAPTIVE LAYOUTBUILDER',
    headline: 'Master-Detail Split Workspace',
    sub: 'Navigation rail + side-by-side detail panes sharing the exact same business logic and state layer.',
    s1k: 'Navigation',
    s1v: 'Adaptive Rail',
    s2k: 'State Layer',
    s2v: 'Bloc / Signals',
    inspectorTag: 'TabletSplitScaffold',
  },
  desktop: {
    counter: '03 / 04 · DESKTOP',
    chromeTitle: 'Desktop Window · macOS / Win / Linux',
    url: 'desktop://native-workspace',
    kicker: 'DESKTOP TARGET · MULTI-PANE SHELL',
    headline: '3-Column Productivity Window',
    sub: 'Keyboard shortcuts, inspector panels, and native FFI / systems bridges built for desktop ergonomics.',
    s1k: 'Targets',
    s1v: 'Mac · Win · Linux',
    s2k: 'Core Layer',
    s2v: 'Native FFI',
    inspectorTag: 'DesktopShellWindow',
  },
  browser: {
    counter: '04 / 04 · BROWSER',
    chromeTitle: 'Web Production · Chrome / Safari',
    url: SITE.siteUrl,
    kicker: 'WEB TARGET · FLUTTER WEB & STATIC EDGE',
    headline: 'Responsive Browser Viewport',
    sub: 'Deep-linked routing, responsive grids, PWA capabilities, and fast edge delivery across every viewport.',
    s1k: 'Delivery',
    s1v: 'Static Edge + PWA',
    s2k: 'Runtime',
    s2v: 'Zero-Bloat DOM',
    inspectorTag: 'WebViewportShell',
  },
};

export function initMorphingDevice(
  scrollToY?: (y: number) => void,
  onFlutterThemeChange?: (themeId: string) => void,
) {
  const runway = document.getElementById('morph-runway');
  const chassis = document.getElementById('morph-device-chassis');
  const stepBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-morph-step]'));
  if (!runway || !chassis || stepBtns.length === 0) return;

  const chromeTitle = document.getElementById('device-chrome-title');
  const urlBar = document.getElementById('device-url-bar');
  const kicker = document.getElementById('device-screen-kicker');
  const headline = document.getElementById('device-screen-headline');
  const sub = document.getElementById('device-screen-sub');
  const s1k = document.getElementById('device-stat1-k');
  const s1v = document.getElementById('device-stat1-v');
  const s2k = document.getElementById('device-stat2-k');
  const s2v = document.getElementById('device-stat2-v');
  const counterEl = document.getElementById('morph-stage-counter');
  const progressFill = document.getElementById('morph-progress-fill');
  const dimW = document.getElementById('device-dim-w');
  const dimH = document.getElementById('device-dim-h');
  const cadBadge = document.getElementById('device-cad-badge');
  const resizeHandle = document.getElementById('device-resize-handle');

  let activeForm: DeviceForm = 'phone';
  let manualLockUntil = 0;
  let flutterIframe: HTMLIFrameElement | null = null;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const postSyncToFlutter = () => {
    if (!flutterIframe?.contentWindow) return;
    const theme = document.documentElement.dataset.theme || 'obsidian';
    try {
      flutterIframe.contentWindow.postMessage(
        { type: 'jp:sync', theme, form: activeForm },
        window.location.origin,
      );
    } catch {}
  };

  window.addEventListener('theme:changed', () => {
    postSyncToFlutter();
  });

  window.addEventListener('message', (e) => {
    if (e.origin !== window.location.origin) return;
    const data = e.data as { type?: string; theme?: string } | null;
    if (!data || typeof data !== 'object') return;
    if (data.type === 'jp:flutter-ready') {
      const loader = document.getElementById('flutter-boot-loader');
      loader?.classList.add('is-hidden');
      postSyncToFlutter();
    } else if (data.type === 'jp:flutter-theme' && data.theme && onFlutterThemeChange) {
      onFlutterThemeChange(data.theme);
    }
  });

  // Live CAD Blueprint Dimension Readout via ResizeObserver
  const updateDimensions = () => {
    const r = chassis.getBoundingClientRect();
    const w = Math.round(r.width);
    const h = Math.round(r.height);
    if (w === 0 || h === 0) return;
    if (dimW) dimW.textContent = `← ${w}px →`;
    if (dimH) dimH.textContent = `↕ ${h}px`;
    if (cadBadge) cadBadge.textContent = `${w} × ${h}px`;
  };
  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(updateDimensions);
    ro.observe(chassis);
  }
  updateDimensions();

  const setForm = (form: DeviceForm, progressPct?: number, skipScaleBounce = false) => {
    const idx = FORMS.indexOf(form);
    if (progressFill) {
      const pct = progressPct !== undefined ? progressPct : ((idx + 1) / FORMS.length) * 100;
      progressFill.style.width = `${Math.max(12, Math.min(100, pct)).toFixed(1)}%`;
    }
    if (activeForm === form) return;
    activeForm = form;
    chassis.dataset.form = form;
    const screenEl = document.getElementById('device-native-screen');
    if (screenEl) screenEl.dataset.form = form;
    const copy = FORM_COPY[form];
    chassis.dataset.widget = copy.inspectorTag;

    if (counterEl) counterEl.textContent = copy.counter;
    if (chromeTitle) chromeTitle.textContent = copy.chromeTitle;
    if (urlBar) urlBar.textContent = copy.url;
    if (kicker) kicker.textContent = copy.kicker;
    if (headline) headline.textContent = copy.headline;
    if (sub) sub.textContent = copy.sub;
    if (s1k) s1k.textContent = copy.s1k;
    if (s1v) s1v.textContent = copy.s1v;
    if (s2k) s2k.textContent = copy.s2k;
    if (s2v) s2v.textContent = copy.s2v;

    stepBtns.forEach((btn) => {
      const match = btn.dataset.morphStep === form;
      btn.classList.toggle('is-active', match);
      btn.setAttribute('aria-pressed', String(match));
    });

    postSyncToFlutter();

    if (!reduced && !skipScaleBounce) {
      chassis.animate(
        [
          { transform: 'scale(0.98)' },
          { transform: 'scale(1.012)' },
          { transform: 'scale(1)' },
        ],
        { duration: 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      );
    }
  };

  let runwayTrigger: ScrollTrigger | null = null;
  const TARGET_PROGRESS: Record<DeviceForm, number> = {
    phone: 0.08,
    tablet: 0.33,
    desktop: 0.59,
    browser: 0.86,
  };

  stepBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.morphStep as DeviceForm;
      if (!FORMS.includes(target)) return;
      chassis.style.width = '';
      manualLockUntil = performance.now() + 900;
      const pct = TARGET_PROGRESS[target] * 100;
      setForm(target, pct);

      if (runwayTrigger) {
        const destY = runwayTrigger.start + (runwayTrigger.end - runwayTrigger.start) * TARGET_PROGRESS[target];
        if (scrollToY) scrollToY(destY);
        else window.scrollTo({ top: destY, behavior: reduced ? 'auto' : 'smooth' });
      }
    });
  });

  // Tactile Right-Bezel Drag Resize (Desktop + Touch)
  if (resizeHandle) {
    let draggingBezel = false;
    let startX = 0;
    let startW = 0;
    let maxW = 640;

    const finishBezelDrag = () => {
      if (!draggingBezel) return;
      draggingBezel = false;
      chassis.classList.remove('is-resizing');
      const curW = chassis.getBoundingClientRect().width;
      const snapped: DeviceForm =
        curW < 365 ? 'phone' : curW < 525 ? 'tablet' : curW < 610 ? 'desktop' : 'browser';
      chassis.style.width = '';
      manualLockUntil = performance.now() + 1400;
      setForm(snapped, TARGET_PROGRESS[snapped] * 100, false);
      if (runwayTrigger) {
        const destY = runwayTrigger.start + (runwayTrigger.end - runwayTrigger.start) * TARGET_PROGRESS[snapped];
        if (scrollToY) scrollToY(destY);
      }
    };

    resizeHandle.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      draggingBezel = true;
      startX = e.clientX;
      startW = chassis.getBoundingClientRect().width;
      const stageRect = document.getElementById('morph-stage')?.getBoundingClientRect();
      maxW = stageRect ? Math.min(640, stageRect.width - 36) : 640;
      chassis.classList.add('is-resizing');
      try {
        resizeHandle.setPointerCapture(e.pointerId);
      } catch {}
    });

    resizeHandle.addEventListener('pointermove', (e) => {
      if (!draggingBezel) return;
      // Centered chassis grows symmetrically, so 2x delta feels locked to the pointer
      const nextW = Math.max(248, Math.min(maxW, startW + (e.clientX - startX) * 2));
      chassis.style.width = `${Math.round(nextW)}px`;
      const liveForm: DeviceForm =
        nextW < 365 ? 'phone' : nextW < 525 ? 'tablet' : nextW < 610 ? 'desktop' : 'browser';
      const pct = ((nextW - 248) / Math.max(1, maxW - 248)) * 100;
      setForm(liveForm, pct, true);
      updateDimensions();
    });

    resizeHandle.addEventListener('pointerup', finishBezelDrag);
    resizeHandle.addEventListener('pointercancel', finishBezelDrag);
  }

  const stage = document.getElementById('morph-stage');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (stage && !reduced && finePointer) {
    stage.addEventListener(
      'pointermove',
      (e) => {
        if (document.documentElement.dataset.mode === 'recruiter' || chassis.classList.contains('is-resizing')) return;
        const r = stage.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        chassis.style.transform = `rotateY(${(nx * 8).toFixed(2)}deg) rotateX(${(-ny * 6).toFixed(2)}deg)`;
      },
      { passive: true },
    );
    stage.addEventListener('pointerleave', () => {
      chassis.style.transform = 'rotateY(0deg) rotateX(0deg)';
    });
  }

  // Unified Sticky Scroll Runway Choreography (Desktop, Tablet & Mobile)
  if (!reduced) {
    runwayTrigger = ScrollTrigger.create({
      trigger: runway,
      start: 'top top+=90',
      end: 'bottom bottom-=40',
      onUpdate: (self) => {
        if (performance.now() < manualLockUntil || chassis.classList.contains('is-resizing')) return;
        if (document.documentElement.dataset.mode === 'recruiter') return;
        const p = self.progress;
        let form: DeviceForm = 'phone';
        if (p >= 0.72) form = 'browser';
        else if (p >= 0.46) form = 'desktop';
        else if (p >= 0.2) form = 'tablet';
        setForm(form, p * 100);
      },
    });
  }

  // On-Demand Real Flutter 3.47 Web Mini-Widget Loader (Theme & Form Synced)
  const bootFlutterBtn = document.getElementById('boot-flutter-demo-btn') as HTMLButtonElement | null;
  const flutterWrap = document.getElementById('flutter-iframe-wrap');
  const nativeScreen = document.getElementById('device-native-screen');
  let flutterMounted = false;

  bootFlutterBtn?.addEventListener('click', () => {
    if (!flutterWrap || !nativeScreen) return;
    if (!flutterMounted) {
      flutterMounted = true;
      const curTheme = encodeURIComponent(document.documentElement.dataset.theme || 'obsidian');
      const curForm = encodeURIComponent(activeForm);

      flutterWrap.innerHTML = `
        <div id="flutter-boot-loader" class="flutter-boot-loader" role="status" aria-live="polite">
          <div class="flutter-boot-loader__spinner" aria-hidden="true"></div>
          <span class="mono">Booting Flutter 3.47 CanvasKit…</span>
        </div>`;

      const iframe = document.createElement('iframe');
      iframe.src = `/flutter-demo/index.html?theme=${curTheme}&form=${curForm}`;
      iframe.title = 'Live Flutter 3.47 Interactive Runtime Sandbox';
      iframe.loading = 'eager';
      iframe.addEventListener('load', () => {
        // Fallback hide in case first-frame postMessage arrives later
        window.setTimeout(() => {
          document.getElementById('flutter-boot-loader')?.classList.add('is-hidden');
          postSyncToFlutter();
        }, 700);
      });

      flutterIframe = iframe;
      flutterWrap.appendChild(iframe);
      flutterWrap.classList.add('is-mounted');
      nativeScreen.style.display = 'none';
      bootFlutterBtn.textContent = 'Close Flutter Runtime';
    } else {
      flutterMounted = false;
      flutterIframe = null;
      flutterWrap.innerHTML = '';
      flutterWrap.classList.remove('is-mounted');
      nativeScreen.style.display = '';
      bootFlutterBtn.textContent = 'Boot Live Flutter 3.47 Widget';
    }
  });
}
