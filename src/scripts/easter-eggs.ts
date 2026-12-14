import { SITE, THEMES } from '../data/site';
import { handleModalFocusTrap } from '../utils/focus-trap';

interface EasterEggCallbacks {
  hotReload: () => void;
  setThemeById: (id: string) => void;
  toggleRecruiter: () => void;
  toggleInspector: () => boolean;
  isInspectorOn: () => boolean;
  openCaseStudy: (id: string) => void;
  scrollTo: (selector: string) => void;
  bootFlutterDemo: () => void;
  showToast: (msg: string) => void;
}

interface PaletteCommand {
  id: string;
  group: 'Actions' | 'Projects & Demos' | 'Navigate' | 'Developer Tools' | 'Store Console';
  icon: string;
  label: string;
  hint: string;
  keywords: string;
  run: () => void;
}

export function initEasterEggs(cb: EasterEggCallbacks) {
  const paletteModal = document.getElementById('palette-modal');
  const paletteInput = document.getElementById('palette-input') as HTMLInputElement | null;
  const paletteList = document.getElementById('palette-list');
  const paletteThemes = document.getElementById('palette-themes');

  const terminalModal = document.getElementById('terminal-modal');
  const terminalOutput = document.getElementById('terminal-output');
  const terminalForm = document.getElementById('terminal-form');
  const terminalInput = document.getElementById('terminal-input') as HTMLInputElement | null;
  const devGridBadge = document.getElementById('dev-grid-badge');

  let devGridOn = false;
  let lastOverlayTrigger: HTMLElement | null = null;

  const updateDevBadge = () => {
    if (!devGridBadge) return;
    const w = window.innerWidth;
    const bp = w >= 1200 ? 'Desktop XL' : w >= 960 ? 'Desktop' : w >= 640 ? 'Tablet' : 'Mobile';
    devGridBadge.textContent = `DEV GRID · ${w}px (${bp}) · Shift+G`;
  };

  const toggleDevGrid = () => {
    devGridOn = !devGridOn;
    document.documentElement.dataset.devGrid = devGridOn ? 'true' : 'false';
    updateDevBadge();
    cb.showToast(`Developer Layout Grid: ${devGridOn ? 'ON' : 'OFF'}`);
  };

  window.addEventListener(
    'resize',
    () => {
      if (devGridOn) updateDevBadge();
    },
    { passive: true },
  );

  const closeAll = (restoreFocus = true) => {
    const wasOpen =
      paletteModal?.classList.contains('is-open') || terminalModal?.classList.contains('is-open');
    if (!wasOpen) return;
    window.dispatchEvent(new CustomEvent('inspector:clear', { detail: { duration: 250 } }));
    paletteModal?.classList.remove('is-open');
    paletteModal?.setAttribute('aria-hidden', 'true');
    terminalModal?.classList.remove('is-open');
    terminalModal?.setAttribute('aria-hidden', 'true');
    window.dispatchEvent(new CustomEvent('modal:unlock'));
    if (restoreFocus && lastOverlayTrigger && document.body.contains(lastOverlayTrigger)) {
      lastOverlayTrigger.focus();
    }
    lastOverlayTrigger = null;
  };

  const openTerminal = (initialCmd?: string) => {
    const prevTrigger = document.activeElement as HTMLElement | null;
    closeAll(false);
    lastOverlayTrigger = prevTrigger;
    window.dispatchEvent(new CustomEvent('inspector:clear', { detail: { duration: 350 } }));
    if (!terminalModal) return;
    terminalModal.classList.add('is-open');
    terminalModal.setAttribute('aria-hidden', 'false');
    window.dispatchEvent(new CustomEvent('modal:lock'));
    terminalInput?.focus();
    if (initialCmd) runTerminalCommand(initialCmd);
  };

  const getCommands = (): PaletteCommand[] => [
    {
      id: 'hire',
      group: 'Actions',
      icon: '💼',
      label: 'Run `hire jaydip` — Open Hiring Packet in Terminal',
      hint: 'Terminal',
      keywords: 'hire recruiter resume job packet',
      run: () => openTerminal('hire jaydip'),
    },
    {
      id: 'recruiter',
      group: 'Actions',
      icon: '📄',
      label: document.documentElement.dataset.mode === 'recruiter'
        ? 'Exit Recruiter Mode (Back to Interactive Studio)'
        : 'Switch to Recruiter Mode (Calm One-Page Dossier)',
      hint: 'Mode',
      keywords: 'recruiter calm resume print dossier',
      run: () => {
        closeAll();
        cb.toggleRecruiter();
        cb.showToast(
          document.documentElement.dataset.mode === 'recruiter'
            ? 'Recruiter Mode enabled — animations paused'
            : 'Interactive Studio Mode restored',
        );
      },
    },
    {
      id: 'copy-email',
      group: 'Actions',
      icon: '✉️',
      label: `Copy Email Address (${SITE.email})`,
      hint: 'Clipboard',
      keywords: 'email contact copy mail',
      run: async () => {
        closeAll();
        try {
          await navigator.clipboard.writeText(SITE.email);
          cb.showToast(`Copied ${SITE.email} to clipboard ✓`);
        } catch {
          window.location.href = `mailto:${SITE.email}`;
        }
      },
    },
    {
      id: 'resume',
      group: 'Actions',
      icon: '⬇',
      label: 'Download Resume PDF',
      hint: 'PDF',
      keywords: 'resume cv pdf download',
      run: () => {
        closeAll();
        window.open(SITE.links.resumePdf, '_blank');
        cb.showToast('Opening Jaydip Pawar Resume PDF ↗');
      },
    },
    {
      id: 'flutter-live',
      group: 'Projects & Demos',
      icon: '🦋',
      label: 'Boot Real Flutter 3.47 Interactive Widget Demo',
      hint: 'Live Demo',
      keywords: 'flutter web demo live widget runtime',
      run: () => {
        closeAll();
        cb.bootFlutterDemo();
        cb.showToast('Booting live Flutter 3.47 Web mini-widget…');
      },
    },
    {
      id: 'cifro-case',
      group: 'Projects & Demos',
      icon: '🔐',
      label: 'Open Cifro Case Study (Zero-Knowledge Privacy Ecosystem · com.pp.cifro)',
      hint: 'Case Study',
      keywords: 'cifro ecosystem rust vault encryption gallery desktop self-hosted',
      run: () => {
        closeAll();
        cb.openCaseStudy('cifro');
      },
    },
    {
      id: 'payspeak-case',
      group: 'Projects & Demos',
      icon: '🔊',
      label: 'Open PaySpeak Case Study (Kotlin + ONNX 7-Language Soundbox)',
      hint: 'Case Study',
      keywords: 'payspeak upi soundbox kotlin onnx voice',
      run: () => {
        closeAll();
        cb.openCaseStudy('payspeak');
      },
    },
    {
      id: 'nav-every-screen',
      group: 'Navigate',
      icon: '📱',
      label: 'Jump to Morphing Device ("One Developer, Every Screen")',
      hint: '#every-screen',
      keywords: 'morph device phone tablet desktop browser',
      run: () => {
        closeAll();
        cb.scrollTo('#every-screen');
      },
    },
    {
      id: 'nav-oss',
      group: 'Navigate',
      icon: '📦',
      label: 'Jump to Samagra Launcher, pub.dev Packages & Open Source',
      hint: '#open-source',
      keywords: 'samagra launcher pub.dev expandable_column twofold bloc modular',
      run: () => {
        closeAll();
        cb.scrollTo('#open-source');
      },
    },
    {
      id: 'nav-arch',
      group: 'Navigate',
      icon: '🧱',
      label: 'Jump to Exploded 5-Layer Architecture',
      hint: '#architecture',
      keywords: 'architecture layers 3d exploded clean ddd blueprint',
      run: () => {
        closeAll();
        cb.scrollTo('#architecture');
      },
    },
    {
      id: 'nav-shivmudra',
      group: 'Navigate',
      icon: '🚩',
      label: 'Jump to Maratha Shivmudra Pratishthan',
      hint: '#maratha-shivmudra',
      keywords: 'maratha shivmudra marathi civic',
      run: () => {
        closeAll();
        cb.scrollTo('#maratha-shivmudra');
      },
    },
    {
      id: 'nav-skills',
      group: 'Navigate',
      icon: '✦',
      label: 'Jump to Evidence-Backed Skills Map',
      hint: '#skills',
      keywords: 'skills map flutter rust kotlin onnx',
      run: () => {
        closeAll();
        cb.scrollTo('#skills');
      },
    },
    {
      id: 'nav-experience',
      group: 'Navigate',
      icon: '🧭',
      label: 'Jump to Experience Timeline (Skillmine · Snapwork · Smusy)',
      hint: '#experience',
      keywords: 'experience skillmine icici snapwork leadership',
      run: () => {
        closeAll();
        cb.scrollTo('#experience');
      },
    },
    {
      id: 'nav-sponsor',
      group: 'Navigate',
      icon: '★',
      label: 'Jump to Sponsor Cifro & PaySpeak',
      hint: '#sponsor',
      keywords: 'sponsor fund back apps',
      run: () => {
        closeAll();
        cb.scrollTo('#sponsor');
      },
    },
    {
      id: 'theme-cycle',
      group: 'Developer Tools',
      icon: '⚡',
      label: 'Hot Reload Next Theme (Shockwave Repaint)',
      hint: 'R',
      keywords: 'theme color dark light hot reload',
      run: () => {
        closeAll();
        cb.hotReload();
      },
    },
    {
      id: 'inspector-toggle',
      group: 'Developer Tools',
      icon: '⌖',
      label: `Toggle Widget Inspector Cursor (Currently ${cb.isInspectorOn() ? 'ON' : 'OFF'})`,
      hint: 'Cursor',
      keywords: 'inspector cursor dotted border box toggle',
      run: () => {
        closeAll();
        const nowOn = cb.toggleInspector();
        cb.showToast(`Widget Inspector Cursor: ${nowOn ? 'ON' : 'OFF'}`);
      },
    },
    {
      id: 'grid',
      group: 'Developer Tools',
      icon: '⊞',
      label: `Toggle Developer Layout Grid (Currently ${devGridOn ? 'ON' : 'OFF'})`,
      hint: 'Shift+G',
      keywords: 'grid debug dev layout columns',
      run: () => {
        closeAll();
        toggleDevGrid();
      },
    },
    {
      id: 'terminal',
      group: 'Developer Tools',
      icon: '>_',
      label: 'Open Hidden Interactive Terminal',
      hint: '`',
      keywords: 'terminal shell cli console',
      run: () => openTerminal(),
    },
    {
      id: 'cifro-store',
      group: 'Store Console',
      icon: '🛡',
      label: 'Cifro Store & Privacy Portal (In Development)',
      hint: 'Soon',
      keywords: 'store privacy cifro legal console com.pp.cifro',
      run: () => {
        closeAll();
        cb.showToast(
          'Cifro (com.pp.cifro) is currently in development — store & privacy links will redirect to the official Cifro site once launched.',
        );
      },
    },
    {
      id: 'payspeak-store',
      group: 'Store Console',
      icon: '📋',
      label: 'PaySpeak Store & Privacy Portal (Redirect Coming Soon)',
      hint: 'Soon',
      keywords: 'store privacy payspeak legal console com.pp.payspeak',
      run: () => {
        closeAll();
        cb.showToast(
          'PaySpeak store & privacy section redirect to the official PaySpeak site is currently under development — coming soon.',
        );
      },
    },
  ];

  let activeIdx = 0;
  let filtered: PaletteCommand[] = [];

  const renderThemeBar = () => {
    if (!paletteThemes) return;
    const currentTheme = document.documentElement.dataset.theme || 'obsidian';
    paletteThemes.innerHTML = THEMES.map(
      (t) => `
      <button type="button" class="palette-theme-chip ${t.id === currentTheme ? 'is-active' : ''}" data-pick-theme="${t.id}">
        <span style="width:10px;height:10px;border-radius:50%;background:${t.accentHex};display:inline-block;"></span>
        <span>${t.name.split(' ')[0]}</span>
      </button>`,
    ).join('');

    paletteThemes.querySelectorAll<HTMLButtonElement>('[data-pick-theme]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.pickTheme || 'obsidian';
        if (document.documentElement.dataset.mode === 'recruiter') {
          cb.toggleRecruiter();
        }
        closeAll();
        cb.setThemeById(id);
      });
    });
  };

  const renderPalette = (query: string) => {
    if (!paletteList) return;
    const all = getCommands();
    const q = query.trim().toLowerCase();
    filtered = q
      ? all.filter(
          (c) =>
            c.label.toLowerCase().includes(q) ||
            c.keywords.toLowerCase().includes(q) ||
            c.group.toLowerCase().includes(q),
        )
      : all;
    activeIdx = Math.min(activeIdx, Math.max(0, filtered.length - 1));

    if (!filtered.length) {
      paletteList.innerHTML = `<div style="padding:1rem;color:var(--muted);font-family:var(--font-mono);font-size:0.8rem;">No matching commands. Try "hire", "flutter", "cifro", "theme", "inspector", or "grid".</div>`;
      return;
    }

    let lastGroup = '';
    const html: string[] = [];
    filtered.forEach((c, i) => {
      if (c.group !== lastGroup) {
        lastGroup = c.group;
        html.push(`<div class="palette-group-label">${c.group}</div>`);
      }
      html.push(`
        <button type="button" class="palette-item ${i === activeIdx ? 'is-active' : ''}" data-cmd-idx="${i}">
          <span style="display:inline-flex;align-items:center;gap:0.65rem;">
            <span style="width:20px;text-align:center;" aria-hidden="true">${c.icon}</span>
            <span>${c.label}</span>
          </span>
          <span class="kbd">${c.hint}</span>
        </button>`);
    });

    paletteList.innerHTML = html.join('');
    paletteList.querySelectorAll<HTMLButtonElement>('[data-cmd-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.cmdIdx);
        filtered[idx]?.run();
      });
    });

    const activeBtn = paletteList.querySelector<HTMLElement>('.palette-item.is-active');
    activeBtn?.scrollIntoView({ block: 'nearest' });
  };

  const openPalette = () => {
    const prevTrigger = document.activeElement as HTMLElement | null;
    closeAll(false);
    lastOverlayTrigger = prevTrigger;
    window.dispatchEvent(new CustomEvent('inspector:clear', { detail: { duration: 350 } }));
    if (!paletteModal || !paletteInput) return;
    paletteModal.classList.add('is-open');
    paletteModal.setAttribute('aria-hidden', 'false');
    window.dispatchEvent(new CustomEvent('modal:lock'));
    paletteInput.value = '';
    activeIdx = 0;
    renderThemeBar();
    renderPalette('');
    paletteInput.focus();
  };

  paletteInput?.addEventListener('input', () => {
    activeIdx = 0;
    renderPalette(paletteInput.value);
  });

  paletteInput?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      activeIdx = (activeIdx + 1) % Math.max(1, filtered.length);
      renderPalette(paletteInput.value);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      activeIdx = (activeIdx - 1 + Math.max(1, filtered.length)) % Math.max(1, filtered.length);
      renderPalette(paletteInput.value);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      filtered[activeIdx]?.run();
    }
  });

  // Hidden Terminal Engine
  const printLine = (text: string, color = '#d6e3f0') => {
    if (!terminalOutput) return;
    const div = document.createElement('div');
    div.style.color = color;
    div.textContent = text;
    terminalOutput.appendChild(div);
    terminalOutput.scrollTop = terminalOutput.scrollHeight;
  };

  const runTerminalCommand = (raw: string) => {
    const cmd = raw.trim();
    if (!cmd) return;
    printLine(`jaydip@every-screen:~$ ${cmd}`, '#1AD2FF');
    const lower = cmd.toLowerCase();

    if (lower === 'help') {
      printLine(
        [
          'Available commands:',
          '  hire jaydip   — Hiring dossier & direct links',
          '  whoami        — Verified engineering profile',
          '  projects      — Founded apps & civic project',
          '  cifro         — Open Cifro case study',
          '  payspeak      — Open PaySpeak case study',
          '  flutter       — Boot live Flutter 3.47 widget demo',
          '  stack         — Core languages & runtimes',
          '  theme         — Trigger Hot Reload theme wave',
          '  inspector     — Toggle Widget Inspector cursor',
          '  grid          — Toggle Dev layout grid overlay',
          '  recruiter     — Switch to calm Recruiter Mode',
          '  contact       — Jump to contact form',
          '  clear         — Clear terminal buffer',
        ].join('\n'),
      );
    } else if (lower === 'hire jaydip' || lower === 'hire') {
      if (terminalOutput) {
        const card = document.createElement('div');
        card.className = 'term-packet';
        card.innerHTML = `
          <div class="term-packet__head">HIRING PACKET · JAYDIP BHAGWAN PAWAR</div>
          <div class="term-packet__grid">
            <span class="term-packet__k">Role</span>
            <span class="term-packet__v">Senior / Lead Flutter &amp; Mobile Architect</span>

            <span class="term-packet__k">Experience</span>
            <span class="term-packet__v">6+ years (Fintech · Multi-Geo · Cross-OS)</span>

            <span class="term-packet__k">Current</span>
            <span class="term-packet__v">Sr. Flutter Dev @ Skillmine (ICICI Bank Web)</span>

            <span class="term-packet__k">Proof</span>
            <span class="term-packet__v">
              • iMobile Global (6 geographies, auth 6s → 2s, 5 devs)<br />
              • Cifro (Zero-Knowledge Privacy Ecosystem · Flutter + 5-crate Rust SDK)<br />
              • PaySpeak (Native Kotlin + 668 KB ONNX + 7-Language Neural Voices)
            </span>

            <span class="term-packet__k">Email</span>
            <span class="term-packet__v"><a href="mailto:${SITE.email}">${SITE.email}</a></span>

            <span class="term-packet__k">GitHub</span>
            <span class="term-packet__v"><a href="${SITE.links.github}" target="_blank" rel="noopener noreferrer">${SITE.links.github} ↗</a></span>

            <span class="term-packet__k">LinkedIn</span>
            <span class="term-packet__v"><a href="${SITE.links.linkedin}" target="_blank" rel="noopener noreferrer">${SITE.links.linkedin} ↗</a></span>

            <span class="term-packet__k">Resume</span>
            <span class="term-packet__v"><a href="${SITE.links.resumePdf}" target="_blank" rel="noopener noreferrer">Download Resume PDF ↗</a></span>
          </div>
        `;
        terminalOutput.appendChild(card);
        terminalOutput.scrollTop = terminalOutput.scrollHeight;
      }
      printLine('Tip: Type `contact` to jump to the inquiry form, or `recruiter` for the calm one-pager.', '#8ea3bc');
    } else if (lower === 'whoami') {
      printLine(`${SITE.fullName} — ${SITE.roleLine}\n${SITE.locationPublic} · ${SITE.experienceYears} production engineering.`);
    } else if (lower === 'projects') {
      printLine(
        '1. Cifro             [In Development]    — Zero-knowledge privacy ecosystem (com.pp.cifro, Flutter + 5-crate Rust SDK)\n' +
          '2. PaySpeak          [Release Cand v1.0] — Native Kotlin offline 7-language neural UPI soundbox\n' +
          '3. Maratha Shivmudra [Live on Web]       — Bilingual Flutter Web civic membership & QR ID portal',
      );
    } else if (lower === 'cifro') {
      closeAll();
      cb.openCaseStudy('cifro');
    } else if (lower === 'payspeak') {
      closeAll();
      cb.openCaseStudy('payspeak');
    } else if (lower === 'flutter') {
      closeAll();
      cb.bootFlutterDemo();
    } else if (lower === 'stack') {
      printLine('Dart/Flutter (Android/iOS/Web) · Rust (FFI/Crypto/ORT) · Native Android Kotlin · Swift · TypeScript · SQLite/sqlite3mc/Room · Cloudflare Workers/R2/D1/DO · Firebase · GitLab CI/CD · Python automation');
    } else if (lower === 'theme') {
      cb.hotReload();
      printLine('⚡ Hot Reload dispatched.', '#FFB020');
    } else if (lower === 'inspector') {
      const state = cb.toggleInspector();
      printLine(`Widget Inspector Cursor: ${state ? 'ON' : 'OFF'}`, '#FFB020');
    } else if (lower === 'grid') {
      toggleDevGrid();
      printLine(`Developer layout grid: ${devGridOn ? 'ON' : 'OFF'}`, '#FFB020');
    } else if (lower === 'recruiter') {
      closeAll();
      cb.toggleRecruiter();
    } else if (lower === 'contact') {
      closeAll();
      cb.scrollTo('#contact');
    } else if (lower === 'clear') {
      if (terminalOutput) terminalOutput.innerHTML = '';
    } else if (lower.startsWith('sudo')) {
      printLine('Permission denied: zero-knowledge vault sealed by StrongBox + Argon2id. Nice try.', '#FF7A45');
    } else {
      printLine(`zsh: command not found: ${cmd}. Type 'help' or 'hire jaydip'.`, '#FF7A45');
    }
  };

  terminalForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!terminalInput) return;
    const val = terminalInput.value;
    terminalInput.value = '';
    runTerminalCommand(val);
  });

  // Wire ALL UI trigger buttons (header + hero + footer)
  document.querySelectorAll<HTMLElement>('[data-open-palette]').forEach((btn) => {
    btn.addEventListener('click', openPalette);
  });
  document.getElementById('cmd-palette-trigger')?.addEventListener('click', openPalette);
  document.getElementById('open-terminal-btn')?.addEventListener('click', () => openTerminal());
  document.getElementById('palette-close-btn')?.addEventListener('click', () => closeAll(true));
  document.getElementById('terminal-close-btn')?.addEventListener('click', () => closeAll(true));

  paletteModal?.addEventListener('click', (e) => {
    if (e.target === paletteModal) closeAll();
  });
  terminalModal?.addEventListener('click', (e) => {
    if (e.target === terminalModal) closeAll();
  });

  // Global keyboard shortcuts (never hijack when typing inside inputs)
  window.addEventListener('keydown', (e) => {
    const target = e.target as HTMLElement | null;
    const typing = target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);

    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (paletteModal?.classList.contains('is-open')) closeAll();
      else openPalette();
      return;
    }

    if (e.key === 'Escape') {
      closeAll(true);
      return;
    }

    if (paletteModal?.classList.contains('is-open')) {
      handleModalFocusTrap(e, paletteModal.querySelector<HTMLElement>('.palette-box'));
    } else if (terminalModal?.classList.contains('is-open')) {
      handleModalFocusTrap(e, terminalModal.querySelector<HTMLElement>('.terminal-box'));
    }

    if (typing) return;

    if (e.key === '`') {
      e.preventDefault();
      if (terminalModal?.classList.contains('is-open')) closeAll();
      else openTerminal();
    } else if (e.shiftKey && e.key.toLowerCase() === 'g') {
      e.preventDefault();
      toggleDevGrid();
    } else if (!e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === 'r') {
      cb.hotReload();
    }
  });
}
