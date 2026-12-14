import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { EXPLODED_ARCHITECTURE } from '../data/architecture';
import { formatInlineCode } from '../utils/format';

export function initExplodedArchitecture() {
  const section = document.getElementById('architecture');
  const slabs = Array.from(document.querySelectorAll<HTMLElement>('.arch-slab'));
  const slider = document.getElementById('arch-explode-slider') as HTMLInputElement | null;
  const pctLabel = document.getElementById('arch-explode-pct');
  const pulseDot1 = document.getElementById('arch-pulse-1');
  const pulseDot2 = document.getElementById('arch-pulse-2');

  const inspectorTier = document.getElementById('arch-insp-tier');
  const inspectorTitle = document.getElementById('arch-insp-title');
  const inspectorSub = document.getElementById('arch-insp-sub');
  const inspectorNote = document.getElementById('arch-insp-note');
  const inspectorChips = document.getElementById('arch-insp-chips');
  const inspectorPrinciples = document.getElementById('arch-insp-principles');

  if (!section || slabs.length === 0) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let explode = reduced ? 0.9 : 0.68;
  let manualOverride = false;

  const applyExplode = (amount: number) => {
    explode = Math.max(0, Math.min(1, amount));
    if (slider) slider.value = String(Math.round(explode * 100));
    if (pctLabel) pctLabel.textContent = `${Math.round(explode * 100)}%`;

    const isMobile = window.innerWidth <= 768;
    const spread = isMobile ? 34 * explode + 10 : 48 * explode + 18;
    slabs.forEach((slab, idx) => {
      const centered = 2 - idx;
      const z = centered * spread;
      const yOffset = isMobile
        ? -centered * (29 * explode + 12)
        : -centered * (36 * explode + 26);
      const rotX = isMobile ? 46 - explode * 10 : 46 - explode * 8;
      const rotZ = isMobile ? -18 : -22;
      slab.style.setProperty('--z', `${z}px`);
      slab.style.transform = `translate(-50%, calc(-50% + ${yOffset}px)) rotateX(${rotX}deg) rotateZ(${rotZ}deg) translateZ(${z}px)`;
      slab.style.zIndex = String(10 - idx);
    });
  };

  window.addEventListener('resize', () => applyExplode(explode), { passive: true });

  const selectLayer = (layerId: string) => {
    const layer = EXPLODED_ARCHITECTURE.layers.find((l) => l.id === layerId);
    if (!layer) return;

    slabs.forEach((s) => {
      const match = s.dataset.layerId === layerId;
      s.classList.toggle('is-selected', match);
      s.setAttribute('aria-pressed', String(match));
    });

    if (inspectorTier) {
      inspectorTier.textContent = layer.tier;
      inspectorTier.style.color = layer.accent;
    }
    if (inspectorTitle) inspectorTitle.textContent = layer.title;
    if (inspectorSub) inspectorSub.innerHTML = formatInlineCode(layer.subtitle);
    if (inspectorNote) inspectorNote.innerHTML = formatInlineCode(layer.engineeringNote);
    if (inspectorChips) {
      inspectorChips.innerHTML = layer.components
        .map((c) => `<span class="tag">${c}</span>`)
        .join('');
    }
    if (inspectorPrinciples) {
      inspectorPrinciples.innerHTML = layer.principles.map((pr) => `<li>${formatInlineCode(pr)}</li>`).join('');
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
    let phase = 0;

    const animatePulses = () => {
      pulseRaf = 0;
      if (!inView || document.hidden || document.documentElement.dataset.mode === 'recruiter') return;
      phase = (phase + 0.012) % 1;
      const y1 = 42 + phase * 316;
      const y2 = 358 - ((phase + 0.45) % 1) * 316;
      if (pulseDot1) pulseDot1.setAttribute('cy', y1.toFixed(1));
      if (pulseDot2) pulseDot2.setAttribute('cy', y2.toFixed(1));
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
  selectLayer('ui');
}
