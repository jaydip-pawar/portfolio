import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { EXPLODED_ARCHITECTURE } from '../data/architecture';
import { formatInlineCode } from '../utils/format';

export function initExplodedArchitecture() {
  const section = document.getElementById('architecture');
  const stage = document.getElementById('arch-stage');
  const rig = document.getElementById('arch-stack-rig');
  const slabs = Array.from(document.querySelectorAll<HTMLElement>('.arch-slab'));
  const slider = document.getElementById('arch-explode-slider') as HTMLInputElement | null;
  const pctLabel = document.getElementById('arch-explode-pct');
  const traceBtn = document.getElementById('arch-trace-btn');
  const pulseDot1 = document.getElementById('arch-pulse-1');
  const pulseDot2 = document.getElementById('arch-pulse-2');
  const pulseGlow = document.getElementById('arch-pulse-glow');
  const flowSteps = Array.from(document.querySelectorAll<HTMLElement>('.arch-flow-step'));
  const budgetBadge = document.getElementById('arch-budget-badge');

  const inspectorBody = document.getElementById('arch-insp-body');
  const inspectorTier = document.getElementById('arch-insp-tier');
  const inspectorTitle = document.getElementById('arch-insp-title');
  const inspectorSub = document.getElementById('arch-insp-sub');
  const inspectorNote = document.getElementById('arch-insp-note');
  const inspectorChips = document.getElementById('arch-insp-chips');
  const inspectorPrinciples = document.getElementById('arch-insp-principles');

  if (!section || slabs.length === 0) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  let explode = reduced ? 0.9 : 0.68;
  let manualOverride = false;
  let orbitYaw = 0;
  let orbitPitch = 0;
  let targetYaw = 0;
  let targetPitch = 0;
  let activeTracedIdx = -1;

  const applyExplode = (amount: number) => {
    explode = Math.max(0, Math.min(1, amount));
    if (slider) slider.value = String(Math.round(explode * 100));
    if (pctLabel) pctLabel.textContent = `${Math.round(explode * 100)}%`;

    const isMobile = window.innerWidth <= 768;
    const baseRotX = isMobile ? 50 : 52;
    const baseRotZ = isMobile ? -16 : -20;
    if (rig) {
      rig.style.transform = `rotateX(${(baseRotX + orbitPitch).toFixed(1)}deg) rotateZ(${(baseRotZ + orbitYaw).toFixed(1)}deg)`;
    }

    // Pure uniform Z-axis stacking inside the rigid 3D isometric rig => mathematically equal gaps!
    const stepZ = isMobile ? 34 + 44 * explode : 52 + 54 * explode;
    slabs.forEach((slab, idx) => {
      const centered = 2 - idx; // +2, +1, 0, -1, -2
      const recoilZ = idx === activeTracedIdx ? 8 : 0;
      const z = centered * stepZ + recoilZ;
      slab.style.setProperty('--z', `${z.toFixed(1)}px`);
      slab.style.transform = `translate3d(-50%, -50%, ${z.toFixed(1)}px)`;
    });
  };

  window.addEventListener('resize', () => applyExplode(explode), { passive: true });

  const selectLayer = (layerId: string, animate = true) => {
    const layer = EXPLODED_ARCHITECTURE.layers.find((l) => l.id === layerId);
    if (!layer) return;

    slabs.forEach((s) => {
      const match = s.dataset.layerId === layerId;
      s.classList.toggle('is-selected', match);
      s.setAttribute('aria-pressed', String(match));
    });

    const commitSwap = () => {
      if (inspectorTier) {
        inspectorTier.textContent = layer.tier;
        inspectorTier.style.color = layer.accent;
      }
      if (inspectorTitle) inspectorTitle.textContent = layer.title;
      if (inspectorSub) inspectorSub.innerHTML = formatInlineCode(layer.subtitle);
      if (inspectorNote) inspectorNote.innerHTML = formatInlineCode(layer.engineeringNote);
      if (inspectorChips) {
        inspectorChips.innerHTML = layer.components.map((c) => `<span class="tag">${c}</span>`).join('');
      }
      if (inspectorPrinciples) {
        inspectorPrinciples.innerHTML = layer.principles
          .map((pr) => `<li>${formatInlineCode(pr)}</li>`)
          .join('');
      }
    };

    if (animate && !reduced && inspectorBody) {
      inspectorBody.classList.add('is-swapping');
      window.setTimeout(() => {
        commitSwap();
        inspectorBody.classList.remove('is-swapping');
      }, 95);
    } else {
      commitSwap();
    }
  };

  slabs.forEach((slab) => {
    slab.addEventListener('click', () => {
      selectLayer(slab.dataset.layerId || 'ui');
    });
  });

  slider?.addEventListener('input', () => {
    manualOverride = true;
    applyExplode(Number(slider.value) / 100);
  });

  // Damped 3D Orbit (Desktop hover + scroll-safe horizontal touch drag)
  if (stage && !reduced) {
    if (finePointer) {
      stage.addEventListener(
        'pointermove',
        (e) => {
          if (document.documentElement.dataset.mode === 'recruiter') return;
          const r = stage.getBoundingClientRect();
          const nx = (e.clientX - r.left) / r.width - 0.5;
          const ny = (e.clientY - r.top) / r.height - 0.5;
          targetYaw = nx * 16;
          targetPitch = -ny * 10;
        },
        { passive: true },
      );
      stage.addEventListener('pointerleave', () => {
        targetYaw = 0;
        targetPitch = 0;
      });
    } else {
      let touchTracking = false;
      let touchOrbiting = false;
      let sx = 0;
      let sy = 0;
      let baseYaw = 0;

      stage.addEventListener(
        'pointerdown',
        (e) => {
          if ((e.target as HTMLElement).closest('input, button')) return;
          touchTracking = true;
          touchOrbiting = false;
          sx = e.clientX;
          sy = e.clientY;
          baseYaw = targetYaw;
        },
        { passive: true },
      );
      stage.addEventListener(
        'pointermove',
        (e) => {
          if (!touchTracking) return;
          const dx = e.clientX - sx;
          const dy = e.clientY - sy;
          if (!touchOrbiting) {
            if (Math.hypot(dx, dy) < 10) return;
            if (Math.abs(dy) > Math.abs(dx)) {
              touchTracking = false;
              return;
            }
            touchOrbiting = true;
          }
          targetYaw = Math.max(-16, Math.min(16, baseYaw + dx * 0.14));
        },
        { passive: true },
      );
      const endTouch = () => {
        touchTracking = false;
        touchOrbiting = false;
      };
      stage.addEventListener('pointerup', endTouch, { passive: true });
      stage.addEventListener('pointercancel', endTouch, { passive: true });
    }
  }

  // Synchronized Round-Trip "Trace Intent → Frame" Choreography
  let tracePhase = 0;
  let boostSpeedUntil = 0;

  traceBtn?.addEventListener('click', () => {
    tracePhase = 0;
    boostSpeedUntil = performance.now() + 2600;
    traceBtn.classList.add('is-active');
    window.setTimeout(() => traceBtn.classList.remove('is-active'), 2600);
  });

  if (!reduced) {
    ScrollTrigger.create({
      trigger: section,
      start: 'top 78%',
      end: 'center 42%',
      scrub: true,
      onUpdate: (self) => {
        if (manualOverride) return;
        applyExplode(0.45 + self.progress * 0.55);
      },
    });

    let inView = false;
    let pulseRaf = 0;
    const CUMULATIVE_MS = ['0.4ms', '1.5ms', '1.8ms', '4.6ms', '5.8ms'];

    const animatePulses = () => {
      pulseRaf = 0;
      if (!inView || document.hidden || document.documentElement.dataset.mode === 'recruiter') return;

      // Damped 3D orbit interpolation
      const yawDiff = targetYaw - orbitYaw;
      const pitchDiff = targetPitch - orbitPitch;
      if (Math.abs(yawDiff) > 0.05 || Math.abs(pitchDiff) > 0.05) {
        orbitYaw += yawDiff * 0.12;
        orbitPitch += pitchDiff * 0.12;
        applyExplode(explode);
      }

      const boosted = performance.now() < boostSpeedUntil;
      tracePhase = (tracePhase + (boosted ? 0.015 : 0.0075)) % 1;

      // Downward pass 0..0.55 (Layers 0->4), Return pass 0.55..1.0 (Layers 4->0)
      let normPos = 0;
      let stepIdx = 0;
      if (tracePhase < 0.55) {
        normPos = tracePhase / 0.55;
        stepIdx = Math.min(4, Math.floor(normPos * 5));
      } else {
        normPos = 1 - (tracePhase - 0.55) / 0.45;
        stepIdx = 4;
      }

      const y1 = 118 + normPos * 284;
      const y2 = 402 - ((tracePhase + 0.42) % 1) * 284;
      if (pulseDot1) pulseDot1.setAttribute('cy', y1.toFixed(1));
      if (pulseGlow) pulseGlow.setAttribute('cy', y1.toFixed(1));
      if (pulseDot2) pulseDot2.setAttribute('cy', y2.toFixed(1));

      const nextTraced = Math.max(0, Math.min(4, Math.round(normPos * 4)));
      if (nextTraced !== activeTracedIdx) {
        activeTracedIdx = nextTraced;
        slabs.forEach((s, idx) => s.classList.toggle('is-traced', idx === activeTracedIdx));
        flowSteps.forEach((li, idx) => li.classList.toggle('is-active', idx === stepIdx));
        if (budgetBadge) {
          budgetBadge.textContent = `${CUMULATIVE_MS[stepIdx]} / 16.6ms ✓`;
        }
        applyExplode(explode);
      }

      pulseRaf = requestAnimationFrame(animatePulses);
    };

    const obs = new IntersectionObserver(
      (entries) => {
        inView = entries.some((e) => e.isIntersecting);
        if (inView && !pulseRaf) pulseRaf = requestAnimationFrame(animatePulses);
      },
      { threshold: 0.1 },
    );
    obs.observe(section);
  }

  applyExplode(explode);
  selectLayer('ui', false);
}
