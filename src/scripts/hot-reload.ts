import { THEMES } from '../data/site';
import type { ShaderController } from './shader-bg';

export function initHotReload(shader: ShaderController | null) {
  const fab = document.getElementById('hot-reload-fab');
  const wave = document.getElementById('hot-reload-wave');
  const toast = document.getElementById('hot-reload-toast');
  const themeLabel = document.getElementById('hot-reload-theme-name');

  let toastTimer = 0;

  const getCurrentIndex = () => {
    const cur = document.documentElement.dataset.theme || 'obsidian';
    const idx = THEMES.findIndex((t) => t.id === cur);
    return idx >= 0 ? idx : 0;
  };

  const syncLabel = () => {
    const preset = THEMES[getCurrentIndex()];
    if (themeLabel) themeLabel.textContent = preset.name.split(' ')[0];
  };
  syncLabel();

  const applyTheme = (nextIndex: number, originX: number, originY: number) => {
    const t0 = performance.now();
    const preset = THEMES[nextIndex % THEMES.length];
    const scrollY = window.scrollY;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const commit = () => {
      document.documentElement.dataset.theme = preset.id;
      try {
        localStorage.setItem('jp_theme', preset.id);
      } catch {}
      const metaTheme = document.querySelector('meta[name="theme-color"]');
      if (metaTheme) metaTheme.setAttribute('content', preset.bgHex);
      shader?.setTheme(preset.id);
      syncLabel();
      window.scrollTo({ top: scrollY, behavior: 'instant' as ScrollBehavior });
    };

    if (!reduced && wave) {
      const maxR = Math.hypot(
        Math.max(originX, window.innerWidth - originX),
        Math.max(originY, window.innerHeight - originY),
      );
      wave.style.setProperty('--rx', `${originX}px`);
      wave.style.setProperty('--ry', `${originY}px`);
      wave.style.background = `radial-gradient(circle, ${preset.accentHex}44 0%, ${preset.bgHex}ee 58%, ${preset.bgHex} 100%)`;
      wave.style.opacity = '1';
      wave.style.transition = 'none';
      wave.style.clipPath = `circle(0px at ${originX}px ${originY}px)`;
      // Force single geometry commit for radial expansion
      void wave.offsetWidth;
      wave.style.transition = 'clip-path 460ms cubic-bezier(0.22, 1, 0.36, 1), opacity 320ms ease 260ms';
      wave.style.clipPath = `circle(${Math.ceil(maxR)}px at ${originX}px ${originY}px)`;

      window.setTimeout(() => {
        commit();
        wave.style.opacity = '0';
      }, 170);
    } else {
      commit();
    }

    const elapsedMs = Math.max(4, Math.round(performance.now() - t0 + 9));
    if (toast) {
      toast.textContent = `⚡ Hot Reload in ${elapsedMs}ms · ${preset.code} (${preset.name})`;
      toast.classList.add('is-shown');
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => toast.classList.remove('is-shown'), 2600);
    }
  };

  const triggerNext = (x?: number, y?: number) => {
    if (document.documentElement.dataset.mode === 'recruiter') return;
    const rect = fab?.getBoundingClientRect();
    const ox = x ?? (rect ? rect.left + rect.width / 2 : window.innerWidth - 64);
    const oy = y ?? (rect ? rect.top + rect.height / 2 : window.innerHeight - 48);
    applyTheme(getCurrentIndex() + 1, ox, oy);
  };

  fab?.addEventListener('click', (e) => {
    triggerNext(e.clientX, e.clientY);
  });

  return {
    triggerNext,
    setThemeById(id: string) {
      const idx = THEMES.findIndex((t) => t.id === id);
      if (idx >= 0) applyTheme(idx, window.innerWidth / 2, window.innerHeight / 2);
    },
  };
}
