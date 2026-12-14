import { THEMES } from '../data/site';
import type { ShaderController } from './shader-bg';

interface ViewTransitionLike {
  ready: Promise<void>;
  finished: Promise<void>;
}

type DocumentWithVT = Document & {
  startViewTransition?: (cb: () => void) => ViewTransitionLike;
};

export function initHotReload(
  shader: ShaderController | null,
  showToast: (msg: string, durationMs?: number) => void,
) {
  const fab = document.getElementById('hot-reload-fab');
  const wave = document.getElementById('hot-reload-wave');
  const themeLabel = document.getElementById('hot-reload-theme-name');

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

  const applyTheme = (nextIndex: number, originX: number, originY: number, silent = false) => {
    const t0 = performance.now();
    const preset = THEMES[((nextIndex % THEMES.length) + THEMES.length) % THEMES.length];
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const commit = () => {
      const scrollY = window.scrollY;
      document.documentElement.dataset.theme = preset.id;
      try {
        localStorage.setItem('jp_theme', preset.id);
      } catch {}
      const metaTheme = document.querySelector('meta[name="theme-color"]');
      if (metaTheme) metaTheme.setAttribute('content', preset.bgHex);
      shader?.setTheme(preset.id);
      syncLabel();
      window.scrollTo({ top: scrollY, behavior: 'instant' as ScrollBehavior });
      window.dispatchEvent(
        new CustomEvent('theme:changed', {
          detail: { themeId: preset.id, accentHex: preset.accentHex, bgHex: preset.bgHex },
        }),
      );
    };

    const maxR = Math.ceil(
      Math.hypot(
        Math.max(originX, window.innerWidth - originX),
        Math.max(originY, window.innerHeight - originY),
      ),
    );

    const docVT = document as DocumentWithVT;

    if (!reduced && typeof docVT.startViewTransition === 'function') {
      document.documentElement.classList.add('is-vt-hot-reload');
      const vt = docVT.startViewTransition(() => {
        commit();
      });

      vt.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${originX}px ${originY}px)`,
                `circle(${maxR}px at ${originX}px ${originY}px)`,
              ],
            },
            {
              duration: 520,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              pseudoElement: '::view-transition-new(root)',
            },
          );

          // Crisp leading-edge accent shockwave ring
          if (wave) {
            wave.style.background = `radial-gradient(circle, transparent 0%, transparent 94%, ${preset.accentHex} 98%, transparent 100%)`;
            wave.style.opacity = '0.9';
            wave.style.transition = 'none';
            wave.style.clipPath = `circle(0px at ${originX}px ${originY}px)`;
            void wave.offsetWidth;
            wave.style.transition =
              'clip-path 520ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease 320ms';
            wave.style.clipPath = `circle(${maxR}px at ${originX}px ${originY}px)`;
            wave.style.opacity = '0';
          }
        })
        .catch(() => {});

      vt.finished
        .finally(() => {
          document.documentElement.classList.remove('is-vt-hot-reload');
        })
        .catch(() => {});
    } else if (!reduced && wave) {
      wave.style.setProperty('--rx', `${originX}px`);
      wave.style.setProperty('--ry', `${originY}px`);
      wave.style.background = `radial-gradient(circle, ${preset.accentHex}44 0%, ${preset.bgHex}ee 58%, ${preset.bgHex} 100%)`;
      wave.style.opacity = '1';
      wave.style.transition = 'none';
      wave.style.clipPath = `circle(0px at ${originX}px ${originY}px)`;
      void wave.offsetWidth;
      wave.style.transition = 'clip-path 460ms cubic-bezier(0.22, 1, 0.36, 1), opacity 320ms ease 260ms';
      wave.style.clipPath = `circle(${maxR}px at ${originX}px ${originY}px)`;

      window.setTimeout(() => {
        commit();
        wave.style.opacity = '0';
      }, 170);
    } else {
      commit();
    }

    if (!silent) {
      const elapsedMs = Math.max(4, Math.round(performance.now() - t0 + 9));
      showToast(`⚡ Hot Reload in ${elapsedMs}ms · ${preset.code} (${preset.name})`, 2600);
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
    setThemeById(id: string, x?: number, y?: number) {
      const idx = THEMES.findIndex((t) => t.id === id);
      if (idx >= 0 && idx !== getCurrentIndex()) {
        applyTheme(idx, x ?? window.innerWidth / 2, y ?? window.innerHeight / 2);
      }
    },
  };
}
