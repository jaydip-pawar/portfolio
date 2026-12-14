interface TrailPoint {
  x: number;
  y: number;
  life: number;
}

export function initInspectorCursor() {
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!finePointer || reduced) {
    return {
      setEnabled: (_on: boolean) => {},
      isEnabled: () => false,
      clearBox: () => {},
    };
  }

  const root = document.getElementById('inspector-cursor');
  const reticle = document.getElementById('inspector-reticle');
  const box = document.getElementById('inspector-box');
  const badge = document.getElementById('inspector-badge');
  const trailCanvas = document.getElementById('inspector-trail') as HTMLCanvasElement | null;
  if (!root || !reticle || !box || !badge || !trailCanvas) {
    return {
      setEnabled: (_on: boolean) => {},
      isEnabled: () => false,
      clearBox: () => {},
    };
  }

  const ctx = trailCanvas.getContext('2d');
  let userPrefEnabled = true;
  try {
    if (localStorage.getItem('jp_inspector') === 'off') userPrefEnabled = false;
  } catch {}

  let enabled = userPrefEnabled && document.documentElement.dataset.mode !== 'recruiter';
  let visible = false;

  let rawX = -100;
  let rawY = -100;
  let mx = -100;
  let my = -100;
  let rx = -100;
  let ry = -100;
  let lastX = -100;
  let lastY = -100;
  let lockedEl: HTMLElement | null = null;
  let activeMagnet: HTMLElement | null = null;
  let suppressBoxUntil = 0;
  let rafId = 0;
  let cachedAccent =
    getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#1AD2FF';
  const trail: TrailPoint[] = [];

  window.addEventListener('theme:changed', () => {
    cachedAccent =
      getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#1AD2FF';
  });

  const isModalOpen = () =>
    Boolean(document.querySelector('.case-modal-backdrop.is-open, .overlay-modal.is-open'));

  const clearBox = () => {
    lockedEl = null;
    box.classList.remove('is-locked', 'is-badge-inside', 'is-clipped-top');
  };

  const resetMagnet = () => {
    if (activeMagnet) {
      activeMagnet.style.transform = '';
      activeMagnet = null;
    }
  };

  const syncClass = () => {
    document.documentElement.classList.toggle('inspector-cursor-active', enabled);
    if (!enabled) {
      visible = false;
      root.classList.remove('is-visible');
      clearBox();
      resetMagnet();
      trail.length = 0;
      if (ctx) ctx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);
    }
  };
  syncClass();

  const resizeCanvas = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    trailCanvas.width = Math.floor(window.innerWidth * dpr);
    trailCanvas.height = Math.floor(window.innerHeight * dpr);
    trailCanvas.style.width = `${window.innerWidth}px`;
    trailCanvas.style.height = `${window.innerHeight}px`;
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resizeCanvas();
  window.addEventListener('resize', () => {
    clearBox();
    resizeCanvas();
  }, { passive: true });

  const updateBox = () => {
    if (
      !lockedEl ||
      !enabled ||
      !document.body.contains(lockedEl) ||
      isModalOpen() ||
      performance.now() < suppressBoxUntil
    ) {
      clearBox();
      return;
    }

    // Verify the element is genuinely the unobstructed hit target under the true pointer
    // (auto-clears if a modal opens over it, a stacked card swaps, or the header covers it).
    const hit = document.elementFromPoint(rawX, rawY);
    if (!hit || !lockedEl.contains(hit)) {
      clearBox();
      return;
    }

    const r = lockedEl.getBoundingClientRect();
    const headerEl = document.querySelector<HTMLElement>('.site-header');
    const minTop = headerEl ? Math.max(0, headerEl.getBoundingClientRect().bottom) : 0;

    const visTop = Math.max(r.top, minTop);
    const visBottom = Math.min(r.bottom, window.innerHeight);
    const visLeft = Math.max(r.left, 0);
    const visRight = Math.min(r.right, window.innerWidth);
    const visW = visRight - visLeft;
    const visH = visBottom - visTop;

    if (r.width === 0 || r.height === 0 || visW < 24 || visH < 24) {
      clearBox();
      return;
    }

    box.style.transform = `translate3d(${visLeft}px, ${visTop}px, 0)`;
    box.style.width = `${visW}px`;
    box.style.height = `${visH}px`;
    const wName = lockedEl.dataset.widget || 'Widget';
    badge.textContent = `${wName} · ${Math.round(r.width)}×${Math.round(r.height)}px`;
    box.classList.toggle('is-clipped-top', r.top < minTop);
    box.classList.toggle('is-badge-inside', visTop < minTop + 28);
    box.classList.add('is-locked');
  };

  const tick = () => {
    rafId = 0;
    if (!enabled) return;

    rx += (mx - rx) * 0.36;
    ry += (my - ry) * 0.36;
    reticle.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;

    if (lockedEl) updateBox();

    if (ctx) {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      if (trail.length > 1) {
        for (let i = 1; i < trail.length; i++) {
          const p0 = trail[i - 1];
          const p1 = trail[i];
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle = cachedAccent;
          ctx.globalAlpha = Math.max(0, p1.life * 0.42);
          ctx.lineWidth = Math.max(1, p1.life * 2.8);
          ctx.lineCap = 'round';
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
      for (let i = trail.length - 1; i >= 0; i--) {
        trail[i].life -= 0.095;
        if (trail[i].life <= 0) trail.splice(i, 1);
      }
    }

    const moving = Math.hypot(mx - rx, my - ry) > 0.35 || trail.length > 0;
    if (moving) {
      rafId = requestAnimationFrame(tick);
    }
  };

  const wake = () => {
    if (!rafId && enabled) rafId = requestAnimationFrame(tick);
  };

  window.addEventListener(
    'pointermove',
    (e) => {
      if (!enabled) return;
      if (!visible) {
        visible = true;
        rx = e.clientX;
        ry = e.clientY;
        root.classList.add('is-visible');
      }

      rawX = e.clientX;
      rawY = e.clientY;

      const speed = Math.hypot(e.clientX - lastX, e.clientY - lastY);
      lastX = e.clientX;
      lastY = e.clientY;

      if (speed > 11) {
        trail.push({ x: e.clientX, y: e.clientY, life: Math.min(1, speed / 34) });
        if (trail.length > 12) trail.shift();
      }

      const target = e.target as HTMLElement | null;
      if (target?.tagName === 'IFRAME' || target?.closest('.flutter-iframe-wrap.is-mounted')) {
        visible = false;
        root.classList.remove('is-visible');
        clearBox();
        resetMagnet();
        return;
      }
      const isDraggingButton = e.buttons !== 0;
      const inCooldown = performance.now() < suppressBoxUntil;
      const modalActive = isModalOpen();
      const skipInspect = target?.closest(
        '.overlay-modal.is-open, .case-modal-backdrop.is-open, .site-header, .studio-dock, [data-no-inspect="true"]',
      );
      const widgetEl =
        isDraggingButton || inCooldown || modalActive || skipInspect
          ? null
          : (target?.closest('[data-widget]') as HTMLElement | null);

      if (widgetEl !== lockedEl) {
        lockedEl = widgetEl;
        if (!lockedEl) box.classList.remove('is-locked', 'is-badge-inside', 'is-clipped-top');
      }

      const magEl = modalActive ? null : (target?.closest('.magnetic') as HTMLElement | null);
      if (magEl !== activeMagnet) {
        resetMagnet();
        activeMagnet = magEl;
      }

      if (activeMagnet) {
        const r = activeMagnet.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const dx = (e.clientX - cx) * 0.22;
        const dy = (e.clientY - cy) * 0.22;
        activeMagnet.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
        mx = cx + dx * 0.65;
        my = cy + dy * 0.65;
      } else {
        mx = e.clientX;
        my = e.clientY;
      }

      wake();
    },
    { passive: true },
  );

  // Immediately clear the dotted bounding box on scroll, wheel, click, drag release, modal open, or blur
  // so it NEVER floats/chases elements during scroll or sticks over cards/modals!
  const dismissTransient = (cooldownMs = 0) => {
    if (cooldownMs > 0) {
      suppressBoxUntil = Math.max(suppressBoxUntil, performance.now() + cooldownMs);
    }
    clearBox();
    resetMagnet();
  };

  window.addEventListener('scroll', () => dismissTransient(120), { passive: true });
  window.addEventListener('wheel', () => dismissTransient(120), { passive: true });
  window.addEventListener('pointerdown', () => dismissTransient(260), { capture: true, passive: true });
  window.addEventListener('pointerup', () => dismissTransient(260), { capture: true, passive: true });
  window.addEventListener('click', () => dismissTransient(300), { capture: true, passive: true });
  window.addEventListener('pointercancel', () => dismissTransient(260), { passive: true });
  window.addEventListener('inspector:clear', (ev) => {
    const duration = (ev as CustomEvent<{ duration?: number }>).detail?.duration ?? 350;
    dismissTransient(duration);
  });
  window.addEventListener('blur', () => {
    visible = false;
    root.classList.remove('is-visible');
    dismissTransient();
  });
  window.addEventListener('pagehide', () => {
    visible = false;
    root.classList.remove('is-visible');
    dismissTransient();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      visible = false;
      root.classList.remove('is-visible');
      dismissTransient();
    }
  });
  document.addEventListener('pointerleave', () => {
    visible = false;
    root.classList.remove('is-visible');
    dismissTransient();
  });

  return {
    setEnabled(next: boolean, persist = false) {
      if (persist) {
        userPrefEnabled = next;
        try {
          localStorage.setItem('jp_inspector', next ? 'on' : 'off');
        } catch {}
      }
      enabled = next && userPrefEnabled && document.documentElement.dataset.mode !== 'recruiter';
      syncClass();
    },
    isEnabled: () => enabled,
    clearBox,
  };
}
