export function initAiPipeline() {
  const section = document.getElementById('ai-workflow');
  const wrap = document.getElementById('pipeline-stage-wrap');
  const svg = document.getElementById('pipeline-bus-svg') as SVGSVGElement | null;
  const connectorsGroup = document.getElementById('pipeline-connectors');
  const rejectPath = document.getElementById('pipeline-bus-reject') as SVGPathElement | null;
  const packet = document.getElementById('pipeline-packet') as SVGCircleElement | null;
  const packetGlow = document.getElementById('pipeline-packet-glow') as SVGCircleElement | null;
  const statusEl = document.getElementById('pipeline-live-status');
  const gateAlert = document.getElementById('pipeline-gate-alert');
  const modeBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-pipeline-mode]'));
  const cards = Array.from(document.querySelectorAll<HTMLElement>('.pipeline-stage'));

  if (!section || !wrap || !svg || !connectorsGroup || !rejectPath || !packet || !packetGlow || cards.length < 6) {
    return;
  }

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const barFills = cards.map((c) => c.querySelector<HTMLElement>('.pipeline-stage__bar-fill'));

  let mode: 'clean' | 'flawed' = 'clean';
  let inView = false;
  let rafId = 0;
  let lastTs = 0;
  let elapsed = 0;
  let segPaths: SVGPathElement[] = [];

  const stageTone = (idx: number) =>
    idx === 2 ? 'var(--accent-2)' : idx >= 3 ? 'var(--ok)' : 'var(--accent)';

  const buildPaths = () => {
    const wRect = wrap.getBoundingClientRect();
    if (wRect.width === 0 || wRect.height === 0) return;
    svg.setAttribute('viewBox', `0 0 ${wRect.width.toFixed(1)} ${wRect.height.toFixed(1)}`);

    const rects = cards.map((c) => {
      const r = c.getBoundingClientRect();
      return {
        left: r.left - wRect.left,
        right: r.right - wRect.left,
        top: r.top - wRect.top,
        bottom: r.bottom - wRect.top,
        cx: r.left - wRect.left + r.width / 2,
        cy: r.top - wRect.top + r.height / 2,
      };
    });

    connectorsGroup.innerHTML = '';
    segPaths = [];

    // Build visible gutter-only connectors between stage i -> stage i+1 (NEVER crossing card text!)
    for (let i = 0; i < rects.length - 1; i++) {
      const a = rects[i];
      const b = rects[i + 1];
      const sameRow = Math.abs(a.cy - b.cy) < 32;
      let d = '';

      if (sameRow) {
        // Horizontal connector strictly in the gutter between card A right edge and card B left edge
        const x1 = a.right + 2;
        const x2 = b.left - 4;
        const y = (a.cy + b.cy) / 2;
        d = `M ${x1.toFixed(1)} ${y.toFixed(1)} L ${x2.toFixed(1)} ${y.toFixed(1)}`;
      } else {
        // Row-wrap serpentine connector strictly along the horizontal gutter between rows!
        const midY = (a.bottom + b.top) / 2;
        const xStart = a.cx;
        const xEnd = b.cx;
        d = `M ${xStart.toFixed(1)} ${(a.bottom + 2).toFixed(1)} L ${xStart.toFixed(1)} ${midY.toFixed(1)} L ${xEnd.toFixed(1)} ${midY.toFixed(1)} L ${xEnd.toFixed(1)} ${(b.top - 4).toFixed(1)}`;
      }

      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', d);
      path.setAttribute('fill', 'none');
      path.setAttribute('class', 'pipeline-bus-track');
      path.setAttribute('marker-end', 'url(#pipe-arrow)');
      connectorsGroup.appendChild(path);
      segPaths.push(path);
    }

    // Rejection return path strictly in the row gutter from Stage 04 top -> Stage 03 bottom!
    const r3 = rects[3];
    const r2 = rects[2];
    const gutterY = (r2.bottom + r3.top) / 2;
    const sameRowReject = Math.abs(r2.cy - r3.cy) < 32;
    if (sameRowReject) {
      rejectPath.setAttribute(
        'd',
        `M ${(r3.left - 2).toFixed(1)} ${(r3.cy - 10).toFixed(1)} L ${(r2.right + 4).toFixed(1)} ${(r2.cy - 10).toFixed(1)}`,
      );
    } else {
      const startX = r3.cx + 18;
      const endX = r2.cx - 18;
      rejectPath.setAttribute(
        'd',
        `M ${startX.toFixed(1)} ${(r3.top - 2).toFixed(1)} L ${startX.toFixed(1)} ${gutterY.toFixed(1)} L ${endX.toFixed(1)} ${gutterY.toFixed(1)} L ${endX.toFixed(1)} ${(r2.bottom + 4).toFixed(1)}`,
      );
    }
  };

  const hidePacket = () => {
    packet.setAttribute('opacity', '0');
    packetGlow.setAttribute('opacity', '0');
  };

  const showPacket = (x: number, y: number, color: string) => {
    packet.setAttribute('opacity', '1');
    packetGlow.setAttribute('opacity', '0.38');
    packet.setAttribute('cx', x.toFixed(1));
    packet.setAttribute('cy', y.toFixed(1));
    packet.setAttribute('fill', color);
    packetGlow.setAttribute('cx', x.toFixed(1));
    packetGlow.setAttribute('cy', y.toFixed(1));
    packetGlow.setAttribute('fill', color);
  };

  const setCardStates = (
    activeIdx: number,
    activeProg: number,
    passedUpTo: number,
    blockedIdx = -1,
    activeSegIdx = -1,
    overrideColor?: string,
  ) => {
    cards.forEach((c, i) => {
      const isActive = i === activeIdx;
      const isBlocked = i === blockedIdx;
      const isPassed = i < passedUpTo && !isActive && !isBlocked;
      c.classList.toggle('is-pulse-active', isActive);
      c.classList.toggle('is-passed', isPassed);
      c.classList.toggle('is-gate-blocked', isBlocked);
      c.style.setProperty(
        '--stage-glow',
        isBlocked ? 'var(--warn)' : overrideColor || stageTone(i),
      );
      const bar = barFills[i];
      if (bar) {
        const scale = isBlocked ? 1 : isActive ? Math.max(0.06, Math.min(1, activeProg)) : isPassed ? 1 : 0;
        bar.style.transform = `scaleX(${scale.toFixed(3)})`;
      }
    });

    segPaths.forEach((p, i) => {
      p.classList.toggle('is-lit-seg', i === activeSegIdx || i < passedUpTo - 1);
    });
  };

  const LABELS = [
    '01 Problem & Invariants · Defining constraints before prompting',
    '02 Architecture & Contracts · Locking layer & FFI boundaries',
    '03 AI-Assisted Generation · Drafting boilerplate within bounds',
    '04 Line-by-Line Engineering Audit · Verifying edge cases & security',
    '05 Automated Tests & Profiling · 60/120 FPS + CI verification',
    '06 Production Release · Staged rollout & observability ✓',
  ];

  const updateStaticMode = () => {
    hidePacket();
    if (mode === 'flawed') {
      rejectPath.classList.add('is-active');
      gateAlert?.classList.add('is-shown');
      setCardStates(2, 1, 3, 3, -1, 'var(--accent-2)');
      if (statusEl) {
        statusEl.textContent = '⚠ Stage 04 Audit Blocked: UI-isolate FFI leak → returned to Stage 03';
        statusEl.dataset.tone = 'warn';
      }
    } else {
      rejectPath.classList.remove('is-active');
      gateAlert?.classList.remove('is-shown');
      setCardStates(5, 1, 6, -1, -1);
      if (statusEl) {
        statusEl.textContent = 'Clean trace 01 → 06 · Engineer owns architecture, audit & release';
        statusEl.dataset.tone = 'ok';
      }
    }
  };

  const tick = (ts: number) => {
    rafId = 0;
    if (!inView || document.hidden || document.documentElement.dataset.mode === 'recruiter' || reduced) {
      return;
    }
    const dt = lastTs ? Math.min((ts - lastTs) / 1000, 0.05) : 0.016;
    lastTs = ts;
    elapsed += dt;

    if (mode === 'clean') {
      rejectPath.classList.remove('is-active');
      gateAlert?.classList.remove('is-shown');

      // 6 stages × 1.35s = 8.1s loop: first 72% sweeps inside card, last 28% shoots visibly across gutter arrow!
      const stageDur = 1.35;
      const total = stageDur * 6;
      const t = elapsed % total;
      const stageIdx = Math.min(5, Math.floor(t / stageDur));
      const local = (t - stageIdx * stageDur) / stageDur;
      const color = stageTone(stageIdx);

      if (local < 0.72 || stageIdx === 5) {
        const barProg = stageIdx === 5 ? Math.min(1, local / 0.85) : local / 0.72;
        setCardStates(stageIdx, barProg, stageIdx, -1, -1, color);
        hidePacket();
      } else {
        // Packet visibly shoots along gutter connector from stageIdx -> stageIdx + 1!
        const seg = segPaths[stageIdx];
        const u = (local - 0.72) / 0.28;
        setCardStates(stageIdx, 1, stageIdx + 1, -1, stageIdx, color);
        if (seg && seg.getTotalLength() > 0) {
          const pt = seg.getPointAtLength(u * seg.getTotalLength());
          showPacket(pt.x, pt.y, color);
        }
      }

      if (statusEl) {
        statusEl.dataset.tone = stageIdx >= 3 ? 'ok' : stageIdx === 2 ? 'warn' : 'accent';
        statusEl.textContent = LABELS[stageIdx];
      }
    } else {
      // Flawed AI Draft choreography (10.5s loop):
      // 0..3.6s: Stages 0 -> 1 -> 2 (amber AI draft) + gutter shot into Stage 3
      // 3.6..5.2s: COLLIDE & BLOCK at Stage 04! (red/orange border glow + alert chip!)
      // 5.2..6.6s: Bright orange rejection packet visibly travels along gutter arc 04 -> 03!
      // 6.6..10.5s: Fixed draft turns emerald and sweeps cleanly through 03 -> 04 -> 05 -> 06!
      const cycle = 10.5;
      const t = elapsed % cycle;

      if (t < 3.6) {
        rejectPath.classList.remove('is-active');
        gateAlert?.classList.remove('is-shown');
        const stepDur = 1.2;
        const idx = Math.min(2, Math.floor(t / stepDur));
        const local = (t - idx * stepDur) / stepDur;
        const color = idx === 2 ? 'var(--accent-2)' : 'var(--accent)';
        if (local < 0.72) {
          setCardStates(idx, local / 0.72, idx, -1, -1, color);
          hidePacket();
        } else {
          setCardStates(idx, 1, idx + 1, -1, idx, color);
          const seg = segPaths[idx];
          if (seg && seg.getTotalLength() > 0) {
            const pt = seg.getPointAtLength(((local - 0.72) / 0.28) * seg.getTotalLength());
            showPacket(pt.x, pt.y, color);
          }
        }
        if (statusEl) {
          statusEl.dataset.tone = idx === 2 ? 'warn' : 'accent';
          statusEl.textContent =
            idx === 2
              ? '03 AI Draft emitted · Entering Stage 04 engineering audit…'
              : LABELS[idx];
        }
      } else if (t < 5.2) {
        rejectPath.classList.add('is-active');
        gateAlert?.classList.add('is-shown');
        setCardStates(-1, 0, 3, 3, -1);
        hidePacket();
        if (statusEl) {
          statusEl.dataset.tone = 'warn';
          statusEl.textContent = '⚠ Stage 04 Audit Blocked: UI-isolate FFI leak detected';
        }
      } else if (t < 6.6) {
        rejectPath.classList.add('is-active');
        gateAlert?.classList.add('is-shown');
        setCardStates(2, 0.35, 2, 3, -1, 'var(--warn)');
        const rLen = rejectPath.getTotalLength();
        if (rLen > 0) {
          const u = (t - 5.2) / 1.4;
          const pt = rejectPath.getPointAtLength(u * rLen);
          showPacket(pt.x, pt.y, 'var(--warn)');
        }
        if (statusEl) {
          statusEl.dataset.tone = 'warn';
          statusEl.textContent = '↩ Returning rejected diff to Stage 03 with strict isolate constraint…';
        }
      } else {
        rejectPath.classList.remove('is-active');
        gateAlert?.classList.remove('is-shown');
        const subT = t - 6.6;
        const stepDur = 3.9 / 4; // Stages 2, 3, 4, 5
        const stepOffset = Math.min(3, Math.floor(subT / stepDur));
        const stageIdx = 2 + stepOffset;
        const local = (subT - stepOffset * stepDur) / stepDur;
        if (local < 0.72 || stageIdx === 5) {
          setCardStates(stageIdx, Math.min(1, local / 0.75), stageIdx, -1, -1, 'var(--ok)');
          hidePacket();
        } else {
          setCardStates(stageIdx, 1, stageIdx + 1, -1, stageIdx, 'var(--ok)');
          const seg = segPaths[stageIdx];
          if (seg && seg.getTotalLength() > 0) {
            const pt = seg.getPointAtLength(((local - 0.72) / 0.28) * seg.getTotalLength());
            showPacket(pt.x, pt.y, 'var(--ok)');
          }
        }
        if (statusEl) {
          statusEl.dataset.tone = 'ok';
          statusEl.textContent =
            stageIdx === 5
              ? '✓ Re-audited, tested & shipped to Stage 06 Production Release'
              : `✓ Fixed diff clearing Stage 0${stageIdx + 1}…`;
        }
      }
    }

    rafId = requestAnimationFrame(tick);
  };

  // Clicking any stage jumps the live trace directly to that stage!
  cards.forEach((card, idx) => {
    card.addEventListener('click', () => {
      if (mode !== 'clean') {
        mode = 'clean';
        modeBtns.forEach((b) => {
          const isClean = b.dataset.pipelineMode === 'clean';
          b.classList.toggle('is-active', isClean);
          b.setAttribute('aria-pressed', String(isClean));
        });
      }
      elapsed = idx * 1.35 + 0.05;
      lastTs = 0;
    });
  });

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      mode = (btn.dataset.pipelineMode as 'clean' | 'flawed') || 'clean';
      elapsed = 0;
      lastTs = 0;
      modeBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      if (reduced) updateStaticMode();
    });
  });

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => buildPaths());
    ro.observe(wrap);
  }
  window.addEventListener('resize', buildPaths, { passive: true });
  buildPaths();

  if (reduced) {
    updateStaticMode();
    return;
  }

  const obs = new IntersectionObserver(
    (entries) => {
      inView = entries.some((e) => e.isIntersecting);
      if (inView) {
        buildPaths();
        if (!rafId) {
          lastTs = 0;
          rafId = requestAnimationFrame(tick);
        }
      }
    },
    { threshold: 0.12 },
  );
  obs.observe(section);
}
