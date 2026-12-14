import { SKILL_GROUPS, SKILL_NODES, SKILL_EDGES, type SkillGroupId } from '../data/skills';
import { formatInlineCode } from '../utils/format';

const SVG_NS = 'http://www.w3.org/2000/svg';
const VIEW_W = 1000;
const VIEW_H = 560;
const MIN_SCALE = 0.6;
const MAX_SCALE = 2.6;

export function initSkillsMap() {
  const canvasCard = document.getElementById('skills-canvas-card');
  const svg = document.getElementById('skills-svg') as SVGSVGElement | null;
  const viewport = document.getElementById('skills-viewport') as SVGGElement | null;
  const activeEdgesLayer = document.getElementById('skills-active-edges') as SVGGElement | null;

  const zoomInBtn = document.getElementById('skills-zoom-in');
  const zoomOutBtn = document.getElementById('skills-zoom-out');
  const zoomResetBtn = document.getElementById('skills-zoom-reset');
  const zoomReadout = document.getElementById('skills-zoom-readout');

  const filterBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-skill-filter]'));
  const nodeEls = Array.from(document.querySelectorAll<SVGGElement>('.skill-node'));
  const pillEls = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-skill-pill]'));
  const edgeEls = Array.from(document.querySelectorAll<SVGLineElement>('.skill-edge'));

  const panelGroup = document.getElementById('skill-panel-group');
  const panelTitle = document.getElementById('skill-panel-title');
  const panelSummary = document.getElementById('skill-panel-summary');
  const panelEvidence = document.getElementById('skill-panel-evidence');

  if (nodeEls.length === 0 && pillEls.length === 0) return;

  const nodeMap = new Map(SKILL_NODES.map((n) => [n.id, n]));
  const isMobileView = () => window.innerWidth <= 768;

  let activeFilter: 'all' | SkillGroupId = 'all';
  let selectedId = 'flutter-multiplatform';
  let isFocused = false;

  // Interactive Pan & Zoom state (in SVG viewBox units)
  let scale = 1;
  let tx = 0;
  let ty = 0;
  let animRaf = 0;

  const syncAspectRatio = () => {
    if (!svg) return;
    // Use slice on narrow phones so the constellation fills the mobile card edge-to-edge with large readable nodes
    svg.setAttribute('preserveAspectRatio', isMobileView() ? 'xMidYMid slice' : 'xMidYMid meet');
  };
  syncAspectRatio();

  const clampTransform = (nextScale: number, nextTx: number, nextTy: number) => {
    const s = Math.max(MIN_SCALE, Math.min(MAX_SCALE, nextScale));
    const marginX = VIEW_W * 0.62;
    const marginY = VIEW_H * 0.52;
    const minTx = VIEW_W - VIEW_W * s - marginX;
    const maxTx = marginX;
    const minTy = VIEW_H - VIEW_H * s - marginY;
    const maxTy = marginY;
    return {
      s,
      x: Math.max(minTx, Math.min(maxTx, nextTx)),
      y: Math.max(minTy, Math.min(maxTy, nextTy)),
    };
  };

  const applyTransform = () => {
    if (!viewport) return;
    viewport.setAttribute('transform', `translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${scale.toFixed(4)})`);
    if (zoomReadout) {
      zoomReadout.textContent = `${Math.round(scale * 100)}%`;
    }
  };

  const animateTo = (targetS: number, targetX: number, targetY: number, duration = 280) => {
    if (animRaf) cancelAnimationFrame(animRaf);
    const clamped = clampTransform(targetS, targetX, targetY);
    const startS = scale;
    const startX = tx;
    const startY = ty;
    const t0 = performance.now();

    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const ease = 1 - Math.pow(1 - p, 3);
      scale = startS + (clamped.s - startS) * ease;
      tx = startX + (clamped.x - startX) * ease;
      ty = startY + (clamped.y - startY) * ease;
      applyTransform();
      if (p < 1) {
        animRaf = requestAnimationFrame(step);
      } else {
        animRaf = 0;
      }
    };
    animRaf = requestAnimationFrame(step);
  };

  const clientToSvg = (clientX: number, clientY: number) => {
    if (!svg) return { x: VIEW_W / 2, y: VIEW_H / 2 };
    const ctm = svg.getScreenCTM();
    if (ctm) {
      const pt = svg.createSVGPoint();
      pt.x = clientX;
      pt.y = clientY;
      const local = pt.matrixTransform(ctm.inverse());
      return { x: local.x, y: local.y };
    }
    const r = svg.getBoundingClientRect();
    return {
      x: ((clientX - r.left) / Math.max(r.width, 1)) * VIEW_W,
      y: ((clientY - r.top) / Math.max(r.height, 1)) * VIEW_H,
    };
  };

  const zoomAroundSvgPoint = (factor: number, svgX: number, svgY: number, smooth = false) => {
    const nextS = Math.max(MIN_SCALE, Math.min(MAX_SCALE, scale * factor));
    const ratio = nextS / scale;
    const nextTx = svgX - (svgX - tx) * ratio;
    const nextTy = svgY - (svgY - ty) * ratio;
    if (smooth) {
      animateTo(nextS, nextTx, nextTy, 220);
    } else {
      const c = clampTransform(nextS, nextTx, nextTy);
      scale = c.s;
      tx = c.x;
      ty = c.y;
      applyTransform();
    }
  };

  const centerOnNode = (id: string, targetScale?: number, immediate = false) => {
    const node = nodeMap.get(id);
    if (!node) return;
    const s = targetScale ?? scale;
    const targetX = VIEW_W / 2 - node.x * s;
    const targetY = VIEW_H / 2 - node.y * s;
    if (immediate) {
      const c = clampTransform(s, targetX, targetY);
      scale = c.s;
      tx = c.x;
      ty = c.y;
      applyTransform();
    } else {
      animateTo(s, targetX, targetY, 320);
    }
  };

  // Render glowing animated directional arrows from selected node → connected nodes
  const renderActiveEdges = (id: string, emphasizeFocus: boolean) => {
    if (!activeEdgesLayer) return;
    activeEdgesLayer.innerHTML = '';

    const origin = nodeMap.get(id);
    if (!origin) return;

    SKILL_EDGES.forEach(([aId, bId]) => {
      if (aId !== id && bId !== id) return;
      const targetId = aId === id ? bId : aId;
      const target = nodeMap.get(targetId);
      if (!target) return;

      const dx = target.x - origin.x;
      const dy = target.y - origin.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 32) return;

      const ux = dx / dist;
      const uy = dy / dist;
      const padStart = 15;
      const padEnd = 17;
      const x1 = origin.x + ux * padStart;
      const y1 = origin.y + uy * padStart;
      const x2 = target.x - ux * padEnd;
      const y2 = target.y - uy * padEnd;

      const grp = document.createElementNS(SVG_NS, 'g');
      grp.setAttribute('class', emphasizeFocus ? 'skill-active-edge is-focused' : 'skill-active-edge');

      const glow = document.createElementNS(SVG_NS, 'line');
      glow.setAttribute('class', 'skill-active-edge__glow');
      glow.setAttribute('x1', x1.toFixed(1));
      glow.setAttribute('y1', y1.toFixed(1));
      glow.setAttribute('x2', x2.toFixed(1));
      glow.setAttribute('y2', y2.toFixed(1));
      grp.appendChild(glow);

      const core = document.createElementNS(SVG_NS, 'line');
      core.setAttribute('class', 'skill-active-edge__core');
      core.setAttribute('x1', x1.toFixed(1));
      core.setAttribute('y1', y1.toFixed(1));
      core.setAttribute('x2', x2.toFixed(1));
      core.setAttribute('y2', y2.toFixed(1));
      core.setAttribute('marker-end', 'url(#skill-arrow)');
      grp.appendChild(core);

      const flow = document.createElementNS(SVG_NS, 'line');
      flow.setAttribute('class', 'skill-active-edge__flow');
      flow.setAttribute('x1', x1.toFixed(1));
      flow.setAttribute('y1', y1.toFixed(1));
      flow.setAttribute('x2', x2.toFixed(1));
      flow.setAttribute('y2', y2.toFixed(1));
      grp.appendChild(flow);

      activeEdgesLayer.appendChild(grp);
    });
  };

  const renderPanel = (id: string, emphasizeFocus = true) => {
    const node = nodeMap.get(id);
    if (!node) return;
    selectedId = id;
    isFocused = emphasizeFocus;
    const grp = SKILL_GROUPS.find((g) => g.id === node.group);

    if (panelGroup) {
      panelGroup.textContent = grp?.label || node.group;
      panelGroup.style.color = grp?.color || 'var(--accent)';
    }
    if (panelTitle) panelTitle.textContent = node.label;
    if (panelSummary) panelSummary.textContent = node.summary;
    if (panelEvidence) {
      panelEvidence.innerHTML = node.evidence
        .map(
          (ev) => `
        <div class="evidence-item">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
            <strong style="font-size:0.86rem;color:var(--ink);">${ev.project}</strong>
            <span class="mono" style="font-size:0.64rem;color:var(--accent);">${ev.context}</span>
          </div>
          <span style="font-size:0.83rem;color:var(--ink-2);">${formatInlineCode(ev.detail)}</span>
        </div>`,
        )
        .join('');
    }

    const connected = new Set<string>([id]);
    SKILL_EDGES.forEach(([a, b]) => {
      if (a === id) connected.add(b);
      if (b === id) connected.add(a);
    });

    canvasCard?.classList.toggle('is-focus-active', emphasizeFocus || activeFilter !== 'all');

    nodeEls.forEach((el) => {
      const nid = el.dataset.skillId || '';
      const grpMatch = activeFilter === 'all' || el.dataset.skillGroup === activeFilter;
      const isMain = nid === id;
      const isNeighbor = connected.has(nid) && !isMain;
      el.classList.toggle('is-selected', isMain);
      el.classList.toggle('is-connected', isNeighbor);

      const shouldDim = activeFilter !== 'all' ? !grpMatch && !connected.has(nid) : emphasizeFocus && !connected.has(nid);
      el.classList.toggle('is-dimmed', shouldDim);
    });

    pillEls.forEach((pill) => {
      const pid = pill.dataset.skillPill || '';
      const pgrp = pill.dataset.skillGroup || '';
      const grpMatch = activeFilter === 'all' || pgrp === activeFilter;
      pill.classList.toggle('is-selected', pid === id);
      pill.style.display = grpMatch ? '' : 'none';
    });

    edgeEls.forEach((line) => {
      const from = line.dataset.from || '';
      const to = line.dataset.to || '';
      const touches = from === id || to === id;
      line.classList.toggle('is-hidden-by-active', touches);
      line.classList.toggle('is-dimmed', emphasizeFocus && !touches);
    });

    renderActiveEdges(id, emphasizeFocus);
  };

  const applyFilter = (filter: 'all' | SkillGroupId) => {
    activeFilter = filter;
    filterBtns.forEach((btn) => {
      const active = btn.dataset.skillFilter === filter;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    if (filter !== 'all') {
      const firstInGroup = SKILL_NODES.find((n) => n.group === filter);
      if (firstInGroup) {
        renderPanel(firstInGroup.id, true);
        if (isMobileView()) centerOnNode(firstInGroup.id, Math.max(scale, 1.25));
      }
    } else {
      renderPanel(selectedId, false);
      if (isMobileView()) centerOnNode(selectedId, 1.2);
    }
  };

  const selectSkill = (id: string, panOnMobile = true) => {
    renderPanel(id, true);
    if (panOnMobile && isMobileView()) {
      centerOnNode(id, Math.max(scale, 1.25));
    }
  };

  // Multi-pointer Drag-to-Slide + 2-Finger Pinch-to-Zoom + Click disambiguation
  const activePointers = new Map<number, { x: number; y: number }>();
  let didDrag = false;
  let primaryPointerId: number | null = null;
  let dragStartSvg = { x: 0, y: 0 };
  let dragStartClientX = 0;
  let dragStartClientY = 0;
  let dragStartTx = 0;
  let dragStartTy = 0;
  let downNodeEl: SVGGElement | null = null;

  let pinchStartDist = 0;
  let pinchStartScale = 1;
  let pinchStartTx = 0;
  let pinchStartTy = 0;
  let pinchMidSvg = { x: VIEW_W / 2, y: VIEW_H / 2 };

  const getPinchMetrics = () => {
    const pts = Array.from(activePointers.values());
    if (pts.length < 2) return null;
    const dx = pts[1].x - pts[0].x;
    const dy = pts[1].y - pts[0].y;
    return {
      dist: Math.max(10, Math.hypot(dx, dy)),
      midClientX: (pts[0].x + pts[1].x) / 2,
      midClientY: (pts[0].y + pts[1].y) / 2,
    };
  };

  if (svg) {
    svg.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (animRaf) {
        cancelAnimationFrame(animRaf);
        animRaf = 0;
      }

      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      canvasCard?.classList.add('is-dragging');
      try {
        svg.setPointerCapture(e.pointerId);
      } catch {}

      if (activePointers.size === 1) {
        primaryPointerId = e.pointerId;
        didDrag = false;
        dragStartClientX = e.clientX;
        dragStartClientY = e.clientY;
        dragStartSvg = clientToSvg(e.clientX, e.clientY);
        dragStartTx = tx;
        dragStartTy = ty;
        downNodeEl = (e.target as Element | null)?.closest('.skill-node') as SVGGElement | null;
      } else if (activePointers.size === 2) {
        // Transition seamlessly into 2-finger pinch zoom
        didDrag = true;
        downNodeEl = null;
        const pm = getPinchMetrics();
        if (pm) {
          pinchStartDist = pm.dist;
          pinchStartScale = scale;
          pinchStartTx = tx;
          pinchStartTy = ty;
          pinchMidSvg = clientToSvg(pm.midClientX, pm.midClientY);
        }
      }
    });

    svg.addEventListener('pointermove', (e) => {
      if (!activePointers.has(e.pointerId)) return;
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (activePointers.size >= 2) {
        const pm = getPinchMetrics();
        if (!pm || pinchStartDist <= 0) return;
        const rawScale = pinchStartScale * (pm.dist / pinchStartDist);
        const nextS = Math.max(MIN_SCALE, Math.min(MAX_SCALE, rawScale));
        const ratio = nextS / pinchStartScale;
        const curMidSvg = clientToSvg(pm.midClientX, pm.midClientY);
        const nextTx = curMidSvg.x - (pinchMidSvg.x - pinchStartTx) * ratio;
        const nextTy = curMidSvg.y - (pinchMidSvg.y - pinchStartTy) * ratio;
        const clamped = clampTransform(nextS, nextTx, nextTy);
        scale = clamped.s;
        tx = clamped.x;
        ty = clamped.y;
        applyTransform();
        return;
      }

      if (e.pointerId !== primaryPointerId) return;
      const moveDist = Math.hypot(e.clientX - dragStartClientX, e.clientY - dragStartClientY);
      if (!didDrag && moveDist >= 5) {
        didDrag = true;
      }
      if (!didDrag) return;

      const curSvg = clientToSvg(e.clientX, e.clientY);
      const clamped = clampTransform(scale, dragStartTx + (curSvg.x - dragStartSvg.x), dragStartTy + (curSvg.y - dragStartSvg.y));
      scale = clamped.s;
      tx = clamped.x;
      ty = clamped.y;
      applyTransform();
    });

    const endPointer = (e: PointerEvent) => {
      if (!activePointers.has(e.pointerId)) return;
      const wasPrimary = e.pointerId === primaryPointerId;
      const wasDrag = didDrag;
      const targetNode = downNodeEl;

      activePointers.delete(e.pointerId);
      if (svg.hasPointerCapture(e.pointerId)) {
        try {
          svg.releasePointerCapture(e.pointerId);
        } catch {}
      }

      if (activePointers.size === 1) {
        // One finger lifted after pinch — re-anchor pan for the remaining finger
        const [remId, remPos] = Array.from(activePointers.entries())[0];
        primaryPointerId = remId;
        dragStartClientX = remPos.x;
        dragStartClientY = remPos.y;
        dragStartSvg = clientToSvg(remPos.x, remPos.y);
        dragStartTx = tx;
        dragStartTy = ty;
        didDrag = true;
        downNodeEl = null;
        return;
      }

      if (activePointers.size === 0) {
        primaryPointerId = null;
        downNodeEl = null;
        canvasCard?.classList.remove('is-dragging');

        if (wasPrimary && !wasDrag) {
          if (targetNode) {
            selectSkill(targetNode.dataset.skillId || '', true);
            targetNode.blur();
          } else if (isFocused && activeFilter === 'all') {
            renderPanel(selectedId, false);
          }
        }
      }
    };

    svg.addEventListener('pointerup', endPointer);
    svg.addEventListener('pointercancel', endPointer);
    svg.addEventListener('lostpointercapture', (e) => {
      activePointers.delete(e.pointerId);
      if (activePointers.size === 0) {
        primaryPointerId = null;
        downNodeEl = null;
        canvasCard?.classList.remove('is-dragging');
      }
    });

    svg.addEventListener('dblclick', (e) => {
      const onNode = (e.target as Element | null)?.closest('.skill-node');
      if (onNode) return;
      if (scale > 1.35) {
        if (isMobileView()) centerOnNode(selectedId, 1.2);
        else animateTo(1, 0, 0, 260);
      } else {
        const pt = clientToSvg(e.clientX, e.clientY);
        zoomAroundSvgPoint(1.45, pt.x, pt.y, true);
      }
    });

    // Trackpad pinch-to-zoom / Ctrl+Wheel zoom toward cursor (never traps normal vertical page scroll!)
    svg.addEventListener(
      'wheel',
      (e) => {
        if (!e.ctrlKey && !e.metaKey) return;
        e.preventDefault();
        const pt = clientToSvg(e.clientX, e.clientY);
        const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
        zoomAroundSvgPoint(factor, pt.x, pt.y, false);
      },
      { passive: false },
    );
  }

  // Toolbar Zoom / Reset buttons
  zoomInBtn?.addEventListener('click', () => {
    zoomAroundSvgPoint(1.28, VIEW_W / 2, VIEW_H / 2, true);
  });
  zoomOutBtn?.addEventListener('click', () => {
    zoomAroundSvgPoint(1 / 1.28, VIEW_W / 2, VIEW_H / 2, true);
  });
  zoomResetBtn?.addEventListener('click', () => {
    if (isMobileView()) {
      centerOnNode(selectedId, 1.2);
    } else {
      animateTo(1, 0, 0, 260);
    }
  });

  window.addEventListener(
    'resize',
    () => {
      syncAspectRatio();
      if (isMobileView()) {
        centerOnNode(selectedId, Math.max(scale, 1.2), true);
      } else {
        const c = clampTransform(scale, tx, ty);
        scale = c.s;
        tx = c.x;
        ty = c.y;
        applyTransform();
      }
    },
    { passive: true },
  );

  // Keyboard support on SVG nodes (Enter / Space)
  nodeEls.forEach((el) => {
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectSkill(el.dataset.skillId || '', true);
      }
    });
  });

  pillEls.forEach((pill) => {
    pill.addEventListener('click', () => selectSkill(pill.dataset.skillPill || '', true));
  });

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyFilter((btn.dataset.skillFilter as 'all' | SkillGroupId) || 'all');
    });
  });

  // Initial framing: full constellation on desktop; focused readable camera on mobile!
  if (isMobileView()) {
    centerOnNode(selectedId, 1.2, true);
  } else {
    applyTransform();
  }
  renderPanel(selectedId, false);
}
