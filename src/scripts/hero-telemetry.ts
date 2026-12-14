export function initHeroTelemetry() {
  const hero = document.getElementById('hero');
  const canvas = document.getElementById('hero-frame-scope') as HTMLCanvasElement | null;
  const readout = document.getElementById('hero-scope-readout');
  const rows = Array.from(document.querySelectorAll<HTMLElement>('[data-link-metric]'));
  const metrics = Array.from(document.querySelectorAll<HTMLElement>('.metric-card[data-metric-idx]'));

  // Cross-highlight matching capability row <-> hero metric card
  rows.forEach((row) => {
    const idx = row.dataset.linkMetric;
    const setLinked = (on: boolean) => {
      metrics.forEach((m) => {
        m.classList.toggle('is-linked', on && m.dataset.metricIdx === idx);
      });
    };
    row.addEventListener('pointerenter', () => setLinked(true));
    row.addEventListener('pointerleave', () => setLinked(false));
    row.addEventListener('focus', () => setLinked(true));
    row.addEventListener('blur', () => setLinked(false));
  });

  if (!hero || !canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#1AD2FF';
  let okColor = getComputedStyle(document.documentElement).getPropertyValue('--ok').trim() || '#2BD999';

  const refreshColors = () => {
    const cs = getComputedStyle(document.documentElement);
    accent = cs.getPropertyValue('--accent').trim() || '#1AD2FF';
    okColor = cs.getPropertyValue('--ok').trim() || '#2BD999';
  };
  window.addEventListener('theme:changed', refreshColors);

  const samples = new Array<number>(56).fill(16.6);
  let lastTs = performance.now();
  let lastTextTs = 0;
  let inView = true;
  let rafId = 0;

  const draw = () => {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // 16.6ms (60 FPS) & 8.3ms (120 FPS) target rails
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(0, h * 0.42);
    ctx.lineTo(w, h * 0.42);
    ctx.moveTo(0, h * 0.72);
    ctx.lineTo(w, h * 0.72);
    ctx.stroke();
    ctx.setLineDash([]);

    // Frame-time bars
    const barW = w / samples.length;
    for (let i = 0; i < samples.length; i++) {
      const ms = Math.min(28, Math.max(4, samples[i]));
      const norm = ms / 28;
      const barH = Math.max(3, norm * (h - 4));
      ctx.fillStyle = ms <= 17.5 ? accent : okColor;
      ctx.globalAlpha = 0.28 + (i / samples.length) * 0.68;
      ctx.fillRect(i * barW + 1, h - barH, Math.max(2, barW - 2), barH);
    }
    ctx.globalAlpha = 1;
  };

  if (reduced) {
    draw();
    return;
  }

  const loop = (ts: number) => {
    rafId = 0;
    if (!inView || document.hidden || document.documentElement.dataset.mode === 'recruiter') return;

    const dt = ts - lastTs;
    lastTs = ts;
    if (dt > 2 && dt < 120) {
      samples.push(dt);
      if (samples.length > 56) samples.shift();
      if (readout && ts - lastTextTs > 420) {
        lastTextTs = ts;
        const avg = samples.slice(-12).reduce((a, b) => a + b, 0) / 12;
        const fps = Math.min(144, Math.max(1, Math.round(1000 / avg)));
        readout.textContent = `${avg.toFixed(1)}ms · ${fps} FPS`;
      }
      draw();
    }

    rafId = requestAnimationFrame(loop);
  };

  const obs = new IntersectionObserver(
    (entries) => {
      inView = entries.some((e) => e.isIntersecting);
      if (inView && !rafId) {
        lastTs = performance.now();
        rafId = requestAnimationFrame(loop);
      }
    },
    { threshold: 0.05 },
  );
  obs.observe(hero);
}
