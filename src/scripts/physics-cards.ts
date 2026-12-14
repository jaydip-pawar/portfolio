import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FOUNDED_PRODUCTS, type ProductCaseStudy } from '../data/products';
import { formatInlineCode } from '../utils/format';
import { handleModalFocusTrap } from '../utils/focus-trap';

type DeckLayout = 'grid' | 'fan' | 'stack';

interface PhysicsCardsCallbacks {
  showToast?: (msg: string) => void;
  onSponsorClick?: (appName: string) => void;
}

export function initPhysicsCards(cb: PhysicsCardsCallbacks = {}) {
  const deck = document.getElementById('products-deck');
  const cards = Array.from(document.querySelectorAll<HTMLElement>('.product-card'));
  const modeBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-deck-mode]'));
  const stackControls = document.getElementById('stack-controls');
  const stackNextBtn = document.getElementById('stack-next-btn');
  const modalBackdrop = document.getElementById('case-modal-backdrop');
  const modalBody = document.getElementById('case-modal-content');
  const modalBox = document.getElementById('case-modal');
  const closeModalBtn = document.getElementById('case-modal-close');

  if (!deck || cards.length === 0) return { openCaseStudy: (_id: string) => {} };

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  let layout: DeckLayout = 'grid';
  let order = cards.map((_, i) => i);
  let isCycling = false;

  const applyDeckTransforms = (animate = true) => {
    deck.dataset.layout = layout;
    if (stackControls) {
      stackControls.style.display = layout === 'stack' ? 'flex' : 'none';
    }

    cards.forEach((card, idx) => {
      const pos = order.indexOf(idx);
      card.style.zIndex = String(10 + (cards.length - pos));
      card.style.opacity = '1';
      card.dataset.stackPos = String(pos);
      card.style.transition = animate
        ? 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease, border-color 0.2s ease'
        : 'none';

      if (layout === 'grid') {
        card.style.transform = '';
      } else if (layout === 'fan') {
        const angle = pos === 0 ? -3.5 : 3.5;
        const lift = pos === 0 ? 0 : 10;
        card.style.transform = `rotate(${angle}deg) translateY(${lift}px)`;
      } else if (layout === 'stack') {
        const offsetY = pos * 16;
        const scale = 1 - pos * 0.04;
        const rot = pos === 0 ? 0 : pos * 1.8;
        card.style.transform = `translate3d(0, ${offsetY}px, 0) scale(${scale}) rotate(${rot}deg)`;
      }
    });

    if (layout === 'stack') {
      const tallest = Math.max(...cards.map((c) => c.offsetHeight), 520);
      deck.style.minHeight = `${tallest + 36}px`;
    } else {
      deck.style.minHeight = '';
    }
  };

  const cycleFrontCard = (direction = 1) => {
    if (isCycling || cards.length < 2) return;
    const frontIdx = order[0];
    const frontCard = cards[frontIdx];
    if (!frontCard) return;

    window.dispatchEvent(new CustomEvent('inspector:clear', { detail: { duration: 480 } }));

    if (reduced) {
      order = [...order.slice(1), frontIdx];
      applyDeckTransforms(false);
      return;
    }

    isCycling = true;
    frontCard.style.transition = 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease';
    frontCard.style.transform = `translate3d(${direction * 260}px, -12px, 0) rotate(${direction * 11}deg)`;
    frontCard.style.opacity = '0.25';

    window.setTimeout(() => {
      order = [...order.slice(1), frontIdx];
      applyDeckTransforms(true);
      window.setTimeout(() => {
        isCycling = false;
      }, 240);
    }, 175);
  };

  stackNextBtn?.addEventListener('click', () => cycleFrontCard(1));

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('inspector:clear', { detail: { duration: 400 } }));
      isCycling = false;
      layout = (btn.dataset.deckMode as DeckLayout) || 'grid';
      modeBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      applyDeckTransforms(true);
      window.setTimeout(() => ScrollTrigger.refresh(), 360);
    });
  });

  // Scroll-safe 3D Tilt + Horizontal Swipe/Throw Physics with continuous 2nd-card rise
  cards.forEach((card, idx) => {
    let tracking = false;
    let dragging = false;
    let pointerId: number | null = null;
    let startX = 0;
    let startY = 0;
    let dx = 0;
    let dy = 0;
    let vx = 0;
    let lastX = 0;

    const abortOrRelease = () => {
      if (!tracking && !dragging) return;
      const wasDragging = dragging;
      const finalDx = dx;
      const finalVx = vx;
      const activePid = pointerId;

      tracking = false;
      dragging = false;
      pointerId = null;

      if (activePid !== null && card.hasPointerCapture(activePid)) {
        try {
          card.releasePointerCapture(activePid);
        } catch {}
      }

      if (!wasDragging) return;

      const thrown = Math.abs(finalDx) > 85 || Math.abs(finalVx) > 10;
      if (thrown) {
        cycleFrontCard(finalDx >= 0 ? 1 : -1);
      } else {
        applyDeckTransforms(true);
      }
    };

    card.addEventListener('pointerdown', (e) => {
      if (layout === 'grid' || reduced || isCycling) return;
      if (layout === 'stack' && order[0] !== idx) return;
      if ((e.target as HTMLElement).closest('a, button')) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;

      tracking = true;
      dragging = false;
      pointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      lastX = e.clientX;
      dx = 0;
      dy = 0;
      vx = 0;
    });

    card.addEventListener(
      'pointermove',
      (e) => {
        if (reduced || document.documentElement.dataset.mode === 'recruiter') return;

        if (!tracking && !dragging) {
          if (!finePointer) return;
          const r = card.getBoundingClientRect();
          card.style.setProperty('--mx', `${e.clientX - r.left}px`);
          card.style.setProperty('--my', `${e.clientY - r.top}px`);
          if (layout === 'grid') {
            const nx = (e.clientX - r.left) / r.width - 0.5;
            const ny = (e.clientY - r.top) / r.height - 0.5;
            card.style.transition = 'transform 140ms ease-out';
            card.style.transform = `rotateY(${(nx * 7).toFixed(2)}deg) rotateX(${(-ny * 6).toFixed(2)}deg) translateY(-3px)`;
          }
          return;
        }

        if (e.pointerId !== pointerId) return;

        dx = e.clientX - startX;
        dy = e.clientY - startY;

        if (!dragging) {
          const dist = Math.hypot(dx, dy);
          if (dist < 8) return;
          if (Math.abs(dy) >= Math.abs(dx)) {
            tracking = false;
            pointerId = null;
            return;
          }
          dragging = true;
          if (e.pointerType === 'mouse') {
            try {
              card.setPointerCapture(e.pointerId);
            } catch {}
          }
        }

        vx = e.clientX - lastX;
        lastX = e.clientX;
        card.style.transition = 'none';
        const clampedY = Math.max(-28, Math.min(28, dy * 0.22));
        card.style.transform = `translate3d(${dx}px, ${clampedY.toFixed(1)}px, 0) rotate(${(dx * 0.042).toFixed(2)}deg)`;

        // Continuously rise & straighten the 2nd card beneath the top card as the user drags
        if (layout === 'stack' && order.length > 1) {
          const secondCard = cards[order[1]];
          if (secondCard) {
            const prog = Math.min(1, Math.abs(dx) / 140);
            const y2 = 16 * (1 - prog);
            const s2 = 0.96 + 0.04 * prog;
            const r2 = 1.8 * (1 - prog);
            secondCard.style.transition = 'none';
            secondCard.style.transform = `translate3d(0, ${y2.toFixed(1)}px, 0) scale(${s2.toFixed(3)}) rotate(${r2.toFixed(2)}deg)`;
          }
        }
      },
      { passive: true },
    );

    card.addEventListener('pointerleave', () => {
      if (!dragging && layout === 'grid') {
        card.style.transition = 'transform 300ms cubic-bezier(0.22, 1, 0.36, 1)';
        card.style.transform = '';
      }
    });

    card.addEventListener('pointerup', abortOrRelease);
    card.addEventListener('pointercancel', abortOrRelease);
    card.addEventListener('lostpointercapture', abortOrRelease);
    window.addEventListener('blur', abortOrRelease);
  });

  // Shared-Element Case Study Modal with Shareable Deep Links + Sponsor CTA
  let activeCaseId: string | null = null;
  let lastSourceCard: HTMLElement | undefined;

  const setUrlCaseParam = (productId: string | null) => {
    try {
      const url = new URL(window.location.href);
      if (productId) url.searchParams.set('case', productId);
      else url.searchParams.delete('case');
      window.history.replaceState({}, '', url.toString());
    } catch {}
  };

  const renderCaseStudy = (p: ProductCaseStudy) => {
    if (!modalBody) return;
    const escAttr = (val: string) => val.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
    const ecosystemHtml = p.ecosystemModules?.length
      ? `
      <div class="case-box" style="margin-bottom:1.15rem;">
        <div class="mono" style="font-size:0.72rem;color:var(--accent);margin-bottom:0.65rem;">ECOSYSTEM ARCHITECTURE &amp; ROADMAP</div>
        <div class="ecosystem-grid">
          ${p.ecosystemModules
            .map(
              (m) => `
            <div class="ecosystem-card">
              <div class="ecosystem-card__head">
                <strong style="font-size:0.95rem;">${m.title}</strong>
                <span class="tag tag--accent" style="font-size:0.64rem;">${m.stage}</span>
              </div>
              <p style="margin:0;color:var(--ink-2);font-size:0.88rem;line-height:1.55;">${formatInlineCode(m.detail)}</p>
            </div>`,
            )
            .join('')}
        </div>
      </div>`
      : '';

    const storeActionHtml = p.storePrivacyUrl
      ? `<a class="btn btn--sm" href="${p.storePrivacyUrl}" target="_blank" rel="noopener noreferrer">Store &amp; Privacy Page ↗</a>`
      : `<button type="button" class="btn btn--sm" data-dev-toast="${escAttr(p.storePrivacyToast)}">Store &amp; Privacy Page</button>`;

    const siteActionHtml = p.externalUrl
      ? `<a class="btn btn--ghost btn--sm" href="${p.externalUrl}" target="_blank" rel="noopener noreferrer">Visit ${p.name} Site ↗</a>`
      : p.siteToast
        ? `<button type="button" class="btn btn--ghost btn--sm" data-dev-toast="${escAttr(p.siteToast)}">${p.name} Website (In Development)</button>`
        : '';

    modalBody.innerHTML = `
      <div style="display:flex;align-items:center;gap:0.9rem;flex-wrap:wrap;margin-bottom:1rem;">
        <img src="${p.icon}" alt="${p.name} logo" width="48" height="48" class="product-card__icon" />
        <div>
          <div class="mono" style="font-size:0.74rem;color:var(--accent);">${p.category} · ${p.version}</div>
          <h2 class="h2" style="margin-top:0.15rem;">${p.name} — <span class="serif-accent">${p.tagline}</span></h2>
        </div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:0.45rem;margin-bottom:1.25rem;">
        <span class="tag tag--accent">${p.status}</span>
        <span class="tag mono">${p.packageId}</span>
        ${p.platforms.map((pl) => `<span class="tag">${pl}</span>`).join('')}
      </div>
      <p class="lead" style="margin:0 0 1.25rem;">${p.summary}</p>
      <div class="case-grid">
        <div class="case-box">
          <div class="mono" style="font-size:0.72rem;color:var(--accent);margin-bottom:0.45rem;">THE PROBLEM</div>
          <p style="margin:0;color:var(--ink-2);font-size:0.93rem;">${p.problem}</p>
          <div class="mono" style="font-size:0.72rem;color:var(--accent);margin:0.95rem 0 0.35rem;">WHO IT IS FOR</div>
          <p style="margin:0;color:var(--ink-2);font-size:0.93rem;">${p.whoItIsFor}</p>
        </div>
        <div class="case-box">
          <div class="mono" style="font-size:0.72rem;color:var(--accent);margin-bottom:0.45rem;">ARCHITECTURE FLOW</div>
          <p style="margin:0 0 0.85rem;color:var(--ink-2);font-size:0.9rem;">${formatInlineCode(p.architectureSummary)}</p>
          <div style="display:flex;flex-wrap:wrap;gap:0.35rem;">
            ${p.stack.map((s) => `<span class="tag">${s}</span>`).join('')}
          </div>
        </div>
      </div>
      ${ecosystemHtml}
      <div class="case-box" style="margin-bottom:1.15rem;">
        <div class="mono" style="font-size:0.72rem;color:var(--accent);margin-bottom:0.6rem;">KEY ENGINEERING DECISIONS</div>
        <ul style="margin:0;padding-left:1.2rem;color:var(--ink-2);display:grid;gap:0.5rem;font-size:0.93rem;">
          ${p.decisions.map((d) => `<li>${formatInlineCode(d)}</li>`).join('')}
        </ul>
      </div>
      <div class="case-box" style="margin-bottom:1.15rem;">
        <div class="mono" style="font-size:0.72rem;color:var(--accent-2);margin-bottom:0.65rem;">HARDEST ENGINEERING CHALLENGES</div>
        <div style="display:grid;gap:0.9rem;">
          ${p.hardestProblems
            .map(
              (h) => `
            <div style="padding-top:0.65rem;border-top:1px solid var(--border);">
              <strong style="display:block;font-size:0.98rem;margin-bottom:0.3rem;">${h.title}</strong>
              <p style="margin:0;color:var(--ink-2);font-size:0.9rem;">${formatInlineCode(h.detail)}</p>
            </div>`,
            )
            .join('')}
        </div>
      </div>
      <div class="case-box" style="margin-bottom:1.25rem;">
        <div class="mono" style="font-size:0.72rem;color:var(--ok);margin-bottom:0.5rem;">PRIVACY & SECURITY GUARANTEES</div>
        <ul style="margin:0;padding-left:1.2rem;color:var(--ink-2);display:grid;gap:0.35rem;font-size:0.9rem;">
          ${p.privacyHighlights.map((h) => `<li>${formatInlineCode(h)}</li>`).join('')}
        </ul>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:0.65rem;align-items:center;">
        <button type="button" class="btn btn--primary btn--sm" data-modal-sponsor="${escAttr(p.name)}">
          Sponsor ${p.name} →
        </button>
        ${storeActionHtml}
        ${siteActionHtml}
        <button type="button" class="btn btn--ghost btn--sm" id="copy-case-link-btn">
          Copy Shareable Link
        </button>
      </div>
    `;

    modalBody.querySelector<HTMLButtonElement>('#copy-case-link-btn')?.addEventListener('click', async () => {
      try {
        const shareUrl = `${window.location.origin}${window.location.pathname}?case=${p.id}`;
        await navigator.clipboard.writeText(shareUrl);
        cb.showToast?.(`Copied shareable link for ${p.name} case study ✓`);
      } catch {}
    });

    modalBody.querySelector<HTMLButtonElement>('[data-modal-sponsor]')?.addEventListener('click', () => {
      closeCaseStudy(true);
      cb.onSponsorClick?.(p.name);
    });
  };

  let lastTrigger: HTMLElement | null = null;
  let isClosing = false;

  const openCaseStudy = (productId: string, sourceCard?: HTMLElement) => {
    const product = FOUNDED_PRODUCTS.find((p) => p.id === productId);
    if (!product || !modalBackdrop || !modalBox) return;

    activeCaseId = product.id;
    lastSourceCard = sourceCard;
    setUrlCaseParam(product.id);
    window.dispatchEvent(new CustomEvent('inspector:clear', { detail: { duration: 450 } }));
    lastTrigger = document.activeElement as HTMLElement | null;
    renderCaseStudy(product);
    modalBox.scrollTop = 0;
    modalBackdrop.classList.add('is-open');
    modalBackdrop.setAttribute('aria-hidden', 'false');
    window.dispatchEvent(new CustomEvent('modal:lock'));

    if (!reduced && sourceCard) {
      const from = sourceCard.getBoundingClientRect();
      const to = modalBox.getBoundingClientRect();
      const dx = from.left + from.width / 2 - (to.left + to.width / 2);
      const dy = from.top + from.height / 2 - (to.top + to.height / 2);
      const sx = Math.max(0.45, from.width / Math.max(to.width, 1));
      const sy = Math.max(0.45, from.height / Math.max(to.height, 1));
      modalBox.style.transition = 'none';
      modalBox.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})`;
      modalBox.style.opacity = '0.6';
      void modalBox.offsetWidth;
      modalBox.style.transition = 'transform 360ms cubic-bezier(0.16, 1, 0.3, 1), opacity 240ms ease';
      modalBox.style.transform = 'translate3d(0,0,0) scale(1,1)';
      modalBox.style.opacity = '1';
      window.setTimeout(() => {
        if (modalBackdrop.classList.contains('is-open')) {
          modalBox.style.transition = '';
          modalBox.style.transform = '';
        }
      }, 380);
    }
    closeModalBtn?.focus();
  };

  const closeCaseStudy = (immediate = false) => {
    if (!modalBackdrop || !modalBox || !modalBackdrop.classList.contains('is-open') || isClosing) return;
    window.dispatchEvent(new CustomEvent('inspector:clear', { detail: { duration: 250 } }));
    setUrlCaseParam(null);
    activeCaseId = null;

    const finalize = () => {
      isClosing = false;
      modalBox.style.transition = '';
      modalBox.style.transform = '';
      modalBox.style.opacity = '';
      modalBackdrop.classList.remove('is-open');
      modalBackdrop.setAttribute('aria-hidden', 'true');
      window.dispatchEvent(new CustomEvent('modal:unlock'));
      lastTrigger?.focus();
    };

    if (!immediate && !reduced && lastSourceCard && document.body.contains(lastSourceCard)) {
      isClosing = true;
      const to = lastSourceCard.getBoundingClientRect();
      const from = modalBox.getBoundingClientRect();
      const dx = to.left + to.width / 2 - (from.left + from.width / 2);
      const dy = to.top + to.height / 2 - (from.top + from.height / 2);
      const sx = Math.max(0.45, to.width / Math.max(from.width, 1));
      const sy = Math.max(0.45, to.height / Math.max(from.height, 1));
      modalBox.style.transition = 'transform 240ms cubic-bezier(0.4, 0, 0.2, 1), opacity 200ms ease';
      modalBox.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})`;
      modalBox.style.opacity = '0';
      window.setTimeout(finalize, 230);
    } else {
      finalize();
    }
  };

  document.querySelectorAll<HTMLElement>('[data-open-case]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.openCase || '';
      const card = btn.closest('.product-card') as HTMLElement | undefined;
      openCaseStudy(id, card);
    });
  });

  closeModalBtn?.addEventListener('click', () => closeCaseStudy(false));
  modalBackdrop?.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeCaseStudy(false);
  });
  modalBackdrop?.addEventListener(
    'wheel',
    (e) => {
      if (!modalBackdrop.classList.contains('is-open') || !modalBox) return;
      if (e.target === modalBackdrop) {
        e.preventDefault();
        modalBox.scrollTop += e.deltaY;
      }
    },
    { passive: false },
  );
  window.addEventListener('keydown', (e) => {
    if (!modalBackdrop?.classList.contains('is-open')) return;
    if (e.key === 'Escape') {
      closeCaseStudy(false);
      return;
    }
    handleModalFocusTrap(e, modalBox);
  });

  applyDeckTransforms(false);

  // Auto-open shareable case study URL (?case=cifro or ?case=payspeak)
  try {
    const initialCase = new URLSearchParams(window.location.search).get('case');
    if (
      initialCase &&
      (initialCase === 'cifro' || initialCase === 'payspeak') &&
      document.documentElement.dataset.mode !== 'recruiter'
    ) {
      window.setTimeout(() => openCaseStudy(initialCase), 140);
    }
  } catch {}

  return { openCaseStudy, getActiveCaseId: () => activeCaseId };
}
