export function initFpsMeter() {
  const container = document.getElementById('fps-meter');
  const canvas = document.getElementById('fps-sparkline') as HTMLCanvasElement | null;
  const readout = document.getElementById('fps-readout');
  if (!container || !canvas || !readout) return { setPaused: (_p: boolean) => {} };

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) {
    readout.textContent = 'REDUCED MOTION';
    return { setPaused: (_p: boolean) => {} };
  }

  const ctx = canvas.getContext('2d');
  const history: number[] = new Array(36).fill(60);
  let paused = document.documentElement.dataset.mode === 'recruiter';
  let rafId = 0;
  let last = performance.now();
  let frameCount = 0;
  let accum = 0;
  let showDetail = false;

  const draw = (fps: number, ms: number) => {
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // 60fps reference line
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.25);
    ctx.lineTo(w, h * 0.25);
    ctx.stroke();

    const barW = w / history.length;
    for (let i = 0; i < history.length; i++) {
      const val = Math.min(history[i], 75);
      const barH = Math.max(2, (val / 75) * (h - 2));
      ctx.fillStyle = val >= 52 ? '#2BD999' : val >= 35 ? '#FFB020' : '#FF5F56';
      ctx.fillRect(i * barW, h - barH, Math.max(1, barW - 1), barH);
    }

    readout.textContent = showDetail ? `${fps} FPS · ${ms.toFixed(1)}ms` : `${fps} FPS`;
  };

  const loop = (now: number) => {
    rafId = 0;
    if (paused || document.hidden) return;
    const dt = now - last;
    last = now;
    if (dt > 0 && dt < 500) {
      frameCount++;
      accum += dt;
      if (accum >= 280) {
        const fps = Math.min(120, Math.round((frameCount * 1000) / accum));
        const ms = accum / Math.max(1, frameCount);
        history.push(fps);
        if (history.length > 36) history.shift();
        draw(fps, ms);
        frameCount = 0;
        accum = 0;
      }
    }
    rafId = requestAnimationFrame(loop);
  };

  const start = () => {
    if (!rafId && !paused && !document.hidden) {
      last = performance.now();
      rafId = requestAnimationFrame(loop);
    }
  };

  container.addEventListener('click', () => {
    showDetail = !showDetail;
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    } else {
      start();
    }
  });

  start();

  return {
    setPaused(next: boolean) {
      paused = next;
      if (paused && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else {
        start();
      }
    },
  };
}
