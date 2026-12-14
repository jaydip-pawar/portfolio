export function initOssMicroDemos() {
  initSamagraWaveScrubber();
}

function initSamagraWaveScrubber() {
  const rail = document.getElementById('samagra-rail');
  const bubble = document.getElementById('samagra-bubble');
  const appList = document.getElementById('samagra-app-list');
  if (!rail || !bubble || !appList) return;

  const letters = Array.from(rail.querySelectorAll<HTMLElement>('.samagra-rail-ch'));
  const rows = Array.from(appList.querySelectorAll<HTMLElement>('.samagra-app-row'));
  if (letters.length === 0) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let active = false;
  let pointerY = 0;
  let rafId = 0;

  const selectLetter = (ch: string, idx: number, relY: number) => {
    bubble.textContent = ch;
    bubble.style.transform = `translate3d(0, ${Math.max(12, Math.min(182, relY - 16)).toFixed(1)}px, 0) scale(1)`;
    bubble.classList.add('is-visible');
    rail.setAttribute('aria-valuenow', String(idx));
    rail.setAttribute('aria-valuetext', ch);

    let bestRow = rows[0];
    let bestDiff = 999;
    const targetCode = ch.charCodeAt(0);
    for (const row of rows) {
      const rowCh = (row.dataset.samagraLetter || 'A').charCodeAt(0);
      const diff = Math.abs(rowCh - targetCode);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestRow = row;
      }
    }
    rows.forEach((r) => r.classList.toggle('is-active', r === bestRow));
    if (bestRow) {
      const top = bestRow.offsetTop - 44;
      appList.scrollTo({ top: Math.max(0, top), behavior: reduced ? 'auto' : 'smooth' });
    }
  };

  const renderWave = () => {
    rafId = 0;
    const rect = rail.getBoundingClientRect();
    if (rect.height <= 0) return;
    const relY = Math.max(0, Math.min(rect.height, pointerY - rect.top));
    const exactIdx = (relY / rect.height) * (letters.length - 1);
    const closestIdx = Math.max(0, Math.min(letters.length - 1, Math.round(exactIdx)));

    letters.forEach((el, i) => {
      if (!active || reduced) {
        el.style.transform = '';
        el.classList.toggle('is-hot', active && i === closestIdx);
        return;
      }
      const dist = i - exactIdx;
      const gauss = Math.exp(-(dist * dist) / 4.2);
      const shiftX = -gauss * 22;
      const scale = 1 + gauss * 0.48;
      el.style.transform = `translate3d(${shiftX.toFixed(1)}px, 0, 0) scale(${scale.toFixed(2)})`;
      el.classList.toggle('is-hot', i === closestIdx);
    });

    if (active) {
      const ch = letters[closestIdx]?.dataset.ch || 'A';
      selectLetter(ch, closestIdx, relY);
    } else {
      bubble.classList.remove('is-visible');
    }
  };

  const schedule = () => {
    if (!rafId) rafId = requestAnimationFrame(renderWave);
  };

  rail.addEventListener('pointerenter', (e) => {
    if (e.pointerType !== 'mouse') return;
    active = true;
    pointerY = e.clientY;
    schedule();
  });

  rail.addEventListener('pointerdown', (e) => {
    active = true;
    pointerY = e.clientY;
    try {
      rail.setPointerCapture(e.pointerId);
    } catch {}
    schedule();
  });

  rail.addEventListener('pointermove', (e) => {
    if (!active && e.pointerType !== 'mouse') return;
    active = true;
    pointerY = e.clientY;
    schedule();
  });

  const resetWave = () => {
    active = false;
    schedule();
  };

  rail.addEventListener('pointerleave', resetWave);
  rail.addEventListener('pointerup', resetWave);
  rail.addEventListener('pointercancel', resetWave);

  rail.addEventListener('keydown', (e) => {
    const cur = Number(rail.getAttribute('aria-valuenow') || '2');
    let next = cur;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = Math.min(letters.length - 1, cur + 1);
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = Math.max(0, cur - 1);
    else return;
    e.preventDefault();
    const rect = rail.getBoundingClientRect();
    active = true;
    pointerY = rect.top + (next / Math.max(1, letters.length - 1)) * rect.height;
    schedule();
  });
}
