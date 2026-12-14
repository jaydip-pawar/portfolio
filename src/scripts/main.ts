import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { SITE } from '../data/site';
import { initShaderBackground } from './shader-bg';
import { initInspectorCursor } from './inspector-cursor';
import { initHotReload } from './hot-reload';
import { initMorphingDevice } from './morphing-device';
import { initPhysicsCards } from './physics-cards';
import { initExplodedArchitecture } from './exploded-arch';
import { initSkillsMap } from './skills-map';
import { initFpsMeter } from './fps-meter';
import { initEasterEggs } from './easter-eggs';

gsap.registerPlugin(ScrollTrigger);

let toastTimer = 0;
function showToast(msg: string) {
  const toast = document.getElementById('hot-reload-toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('is-shown');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('is-shown'), 3600);
}

function initScrollAnimations() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;

  const railFill = document.getElementById('timeline-rail-fill');
  const timelineEl = document.querySelector<HTMLElement>('#experience .timeline');
  const timelineItems = Array.from(document.querySelectorAll<HTMLElement>('#experience .timeline-item'));
  if (railFill && timelineEl) {
    gsap.to(railFill, {
      height: '100%',
      ease: 'none',
      scrollTrigger: {
        trigger: timelineEl,
        start: 'top 62%',
        end: 'bottom 62%',
        scrub: true,
        onUpdate: (self) => {
          const fillBottom = timelineEl.getBoundingClientRect().top + timelineEl.offsetHeight * self.progress;
          timelineItems.forEach((item) => {
            const dotY = item.getBoundingClientRect().top + 32;
            item.classList.toggle('is-reached', fillBottom >= dotY);
          });
        },
      },
    });
  }

  // Kinetic scroll reveals on BOTH mobile & desktop (starts visible at opacity 0.35, triggers early so zero empty gaps!)
  const stages = Array.from(document.querySelectorAll<HTMLElement>('.pipeline-stage'));
  const reveals = Array.from(document.querySelectorAll<HTMLElement>('.reveal-on-scroll'));

  // Assign gentle sibling stagger delays for grid/list rhythm
  reveals.forEach((el) => {
    const parent = el.parentElement;
    if (!parent) return;
    const siblings = Array.from(parent.children).filter((c) => c.classList.contains('reveal-on-scroll'));
    const idx = siblings.indexOf(el);
    if (idx > 0) {
      el.style.setProperty('--stagger', `${Math.min(idx, 4) * 65}ms`);
    }
  });

  const earlyObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target as HTMLElement;
        if (el.classList.contains('pipeline-stage')) {
          el.classList.add('is-lit');
        }
        if (el.classList.contains('reveal-on-scroll')) {
          el.classList.add('is-revealed');
        }
        earlyObserver.unobserve(el);
      }
    },
    { rootMargin: '0px 0px 100px 0px', threshold: 0.02 },
  );

  stages.forEach((s) => earlyObserver.observe(s));
  reveals.forEach((el) => earlyObserver.observe(el));

  // Tactile mobile touch ripple (replaces desktop custom cursor with crisp touch feedback!)
  const isTouch = window.matchMedia('(pointer: coarse)').matches;
  if (isTouch) {
    document.addEventListener(
      'pointerdown',
      (e) => {
        if (document.documentElement.dataset.mode === 'recruiter') return;
        const interactive = (e.target as HTMLElement | null)?.closest('a, button, .skill-pill-btn, .arch-slab');
        if (!interactive) return;
        const ripple = document.createElement('span');
        ripple.className = 'touch-ripple';
        ripple.style.left = `${e.clientX}px`;
        ripple.style.top = `${e.clientY}px`;
        document.body.appendChild(ripple);
        window.setTimeout(() => ripple.remove(), 480);
      },
      { passive: true },
    );
  }

  // Keep ScrollTrigger geometry calibrated once web fonts finish loading
  document.fonts?.ready.then(() => {
    ScrollTrigger.refresh();
  });
}

function initContactAndHelpers(scrollToTarget: (selector: string) => void) {
  // Delegated handler for under-development notices (Store/Privacy redirects & upcoming sites)
  document.addEventListener('click', (e) => {
    const trigger = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-dev-toast]');
    if (!trigger) return;
    const msg = trigger.dataset.devToast;
    if (!msg) return;
    e.preventDefault();
    showToast(msg);
  });

  document.querySelectorAll<HTMLButtonElement>('[data-copy-email]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(SITE.email);
        const orig = btn.textContent;
        btn.textContent = 'Copied email ✓';
        showToast(`Copied ${SITE.email} to clipboard ✓`);
        window.setTimeout(() => {
          btn.textContent = orig;
        }, 2000);
      } catch {
        window.location.href = `mailto:${SITE.email}`;
      }
    });
  });

  // Custom Theme-Matched Topic Dropdown + "Other" custom topic input
  const selectRoot = document.getElementById('contact-topic-select');
  const topicHidden = document.getElementById('contact-topic') as HTMLInputElement | null;
  const topicTrigger = document.getElementById('contact-topic-trigger') as HTMLButtonElement | null;
  const topicValueEl = document.getElementById('contact-topic-value');
  const topicMenu = document.getElementById('contact-topic-menu');
  const topicOptions = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-topic-value]'));
  const customTopicWrap = document.getElementById('contact-custom-topic-wrap');
  const customTopicInput = document.getElementById('contact-custom-topic') as HTMLInputElement | null;

  const closeTopicMenu = () => {
    if (!topicMenu || !topicTrigger || !selectRoot) return;
    topicMenu.hidden = true;
    selectRoot.classList.remove('is-open');
    topicTrigger.setAttribute('aria-expanded', 'false');
  };

  const openTopicMenu = () => {
    if (!topicMenu || !topicTrigger || !selectRoot) return;
    topicMenu.hidden = false;
    selectRoot.classList.add('is-open');
    topicTrigger.setAttribute('aria-expanded', 'true');
  };

  const setContactTopic = (value: string, focusCustom = false) => {
    const match = topicOptions.find((o) => o.dataset.topicValue === value) || topicOptions[0];
    if (!match) return;
    const resolvedVal = match.dataset.topicValue || 'hiring';
    const resolvedLabel = match.dataset.topicLabel || match.textContent?.trim() || '';

    if (topicHidden) topicHidden.value = resolvedVal;
    if (topicValueEl) topicValueEl.textContent = resolvedLabel;

    topicOptions.forEach((opt) => {
      const selected = opt === match;
      opt.classList.toggle('is-selected', selected);
      opt.setAttribute('aria-selected', String(selected));
    });

    const isOther = resolvedVal === 'other';
    if (customTopicWrap) {
      customTopicWrap.hidden = !isOther;
    }
    if (customTopicInput) {
      customTopicInput.required = isOther;
      if (isOther && focusCustom) {
        window.setTimeout(() => customTopicInput.focus(), 40);
      } else if (!isOther) {
        customTopicInput.value = '';
      }
    }
  };

  topicTrigger?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (topicMenu?.hidden) openTopicMenu();
    else closeTopicMenu();
  });

  topicTrigger?.addEventListener('keydown', (e) => {
    const curIdx = topicOptions.findIndex((o) => o.classList.contains('is-selected'));
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      openTopicMenu();
      const next = topicOptions[(curIdx + 1) % topicOptions.length];
      if (next?.dataset.topicValue) setContactTopic(next.dataset.topicValue, false);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      openTopicMenu();
      const prev = topicOptions[(curIdx - 1 + topicOptions.length) % topicOptions.length];
      if (prev?.dataset.topicValue) setContactTopic(prev.dataset.topicValue, false);
    } else if (e.key === 'Escape') {
      closeTopicMenu();
    } else if (e.key === 'Enter' || e.key === ' ') {
      if (!topicMenu?.hidden) {
        e.preventDefault();
        closeTopicMenu();
        if (topicHidden?.value === 'other') customTopicInput?.focus();
      }
    }
  });

  topicOptions.forEach((opt) => {
    opt.addEventListener('click', () => {
      const val = opt.dataset.topicValue || 'hiring';
      setContactTopic(val, true);
      closeTopicMenu();
    });
  });

  document.addEventListener('click', (e) => {
    if (selectRoot && !selectRoot.contains(e.target as Node)) {
      closeTopicMenu();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && selectRoot?.classList.contains('is-open')) {
      closeTopicMenu();
      topicTrigger?.focus();
    }
  });

  document.querySelectorAll<HTMLElement>('[data-sponsor-cta]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const app = btn.dataset.sponsorCta || 'App Sponsorship';
      const msgBox = document.getElementById('contact-message') as HTMLTextAreaElement | null;
      setContactTopic('sponsor', false);
      if (msgBox && !msgBox.value.trim()) {
        msgBox.value = `Hi Jaydip, I'd like to discuss sponsoring ${app}.`;
      }
      scrollToTarget('#contact');
    });
  });

  // Smooth anchor links for BOTH Studio nav and Recruiter nav
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      scrollToTarget(href);
    });
  });

  const form = document.getElementById('contact-form') as HTMLFormElement | null;
  const statusEl = document.getElementById('contact-status');
  const loadedAt = Date.now();

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form || !statusEl) return;

    const data = new FormData(form);
    const honeypot = String(data.get('company_website') || '').trim();
    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const rawTopic = String(data.get('topic') || 'hiring');
    const customTopic = String(data.get('custom_topic') || '').trim();
    const topic = rawTopic === 'other' ? customTopic : rawTopic;
    const message = String(data.get('message') || '').trim();
    const humanCheck = String(data.get('human_check') || '').trim();

    if (honeypot) {
      statusEl.textContent = 'Submission blocked by spam protection.';
      return;
    }
    if (Date.now() - loadedAt < 1800) {
      statusEl.textContent = 'Please take a moment before submitting (anti-bot check).';
      return;
    }
    if (rawTopic === 'other' && customTopic.length < 2) {
      statusEl.textContent = 'Please enter your custom topic.';
      customTopicInput?.focus();
      return;
    }
    if (humanCheck !== '7') {
      statusEl.textContent = 'Please answer the verification check (3 + 4 = 7).';
      return;
    }
    if (!name || !email || message.length < 10) {
      statusEl.textContent = 'Please enter your name, a valid email, and a short message (10+ chars).';
      return;
    }

    if (SITE.contactFormEndpoint) {
      statusEl.textContent = 'Sending message…';
      data.set('topic', topic);
      try {
        const res = await fetch(SITE.contactFormEndpoint, {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: data,
        });
        if (res.ok) {
          statusEl.textContent = 'Message sent! Jaydip will reply shortly.';
          form.reset();
          setContactTopic('hiring', false);
        } else {
          statusEl.textContent = `Form endpoint returned ${res.status}. Please email ${SITE.email} directly.`;
        }
      } catch {
        statusEl.textContent = `Network error. Please email ${SITE.email} directly.`;
      }
    } else {
      const subject = encodeURIComponent(`[Portfolio · ${topic}] Message from ${name}`);
      const body = encodeURIComponent(`From: ${name} (${email})\nTopic: ${topic}\n\n${message}`);
      statusEl.textContent = `Opening your email client to send directly to ${SITE.email}…`;
      window.location.href = `mailto:${SITE.email}?subject=${subject}&body=${body}`;
    }
  });
}

function bootstrap() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Manage Lenis lifecycle cleanly: DESTROY completely in Recruiter Mode so native scrolling NEVER traps!
  let lenis: Lenis | null = null;
  const lenisTicker = (time: number) => {
    lenis?.raf(time * 1000);
  };

  const enableLenis = () => {
    if (reduced || lenis) return;
    lenis = new Lenis({
      duration: 1.0,
      smoothWheel: true,
      touchMultiplier: 1.2,
    });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(lenisTicker);
    gsap.ticker.lagSmoothing(0);
  };

  const destroyLenis = () => {
    if (!lenis) return;
    gsap.ticker.remove(lenisTicker);
    lenis.destroy();
    lenis = null;
    document.documentElement.classList.remove('lenis', 'lenis-smooth', 'lenis-stopped', 'lenis-scrolling');
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
  };

  if (document.documentElement.dataset.mode !== 'recruiter') {
    enableLenis();
  }

  // Lock background page & Lenis whenever a modal (Case Study, Command Center, Terminal) is open
  // so wheel/touch scrolling ONLY scrolls the modal and NEVER leaks to the page behind!
  const syncModalScrollLock = () => {
    const anyModalOpen = Boolean(
      document.querySelector('.case-modal-backdrop.is-open, .overlay-modal.is-open'),
    );
    if (anyModalOpen) {
      lenis?.stop();
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
    } else {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
      if (document.documentElement.dataset.mode !== 'recruiter') {
        lenis?.start();
      }
    }
  };
  window.addEventListener('modal:lock', syncModalScrollLock);
  window.addEventListener('modal:unlock', syncModalScrollLock);

  let shader: ReturnType<typeof initShaderBackground> = null;
  const shaderProxy = {
    setTheme: (id: string) => shader?.setTheme(id),
    setSection: (id: string) => shader?.setSection(id),
    setPaused: (p: boolean) => shader?.setPaused(p),
  };

  const mountShader = () => {
    shader = initShaderBackground();
    if (document.documentElement.dataset.mode === 'recruiter') {
      shader?.setPaused(true);
    }
  };
  const ric = (
    globalThis as unknown as {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => void;
    }
  ).requestIdleCallback;
  if (ric) {
    ric(mountShader, { timeout: 350 });
  } else {
    globalThis.setTimeout(mountShader, 160);
  }

  const cursor = initInspectorCursor();
  const hotReload = initHotReload(shaderProxy);
  const fps = initFpsMeter();

  const scrollToY = (y: number) => {
    if (lenis) {
      lenis.scrollTo(y, { duration: 0.75 });
    } else {
      window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
    }
  };

  initMorphingDevice(scrollToY);
  const cards = initPhysicsCards();
  initExplodedArchitecture();
  initSkillsMap();
  initScrollAnimations();

  const recruiterBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-recruiter-toggle]'));
  const syncRecruiterUi = () => {
    const isRecruiter = document.documentElement.dataset.mode === 'recruiter';
    recruiterBtns.forEach((b) => {
      b.setAttribute('aria-pressed', String(isRecruiter));
      const label = b.querySelector('.recruiter-btn-label');
      if (label) label.textContent = isRecruiter ? 'Exit Recruiter Mode' : 'Recruiter Mode';
    });
    shaderProxy.setPaused(isRecruiter);
    cursor.setEnabled(!isRecruiter);
    cursor.clearBox();
    fps.setPaused(isRecruiter);

    if (isRecruiter) {
      destroyLenis();
    } else {
      enableLenis();
      window.setTimeout(() => ScrollTrigger.refresh(), 80);
    }
  };

  const toggleRecruiter = () => {
    const next = document.documentElement.dataset.mode === 'recruiter' ? 'studio' : 'recruiter';
    document.documentElement.dataset.mode = next;
    try {
      localStorage.setItem('jp_mode', next);
    } catch {}
    syncRecruiterUi();
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  recruiterBtns.forEach((b) => b.addEventListener('click', toggleRecruiter));
  syncRecruiterUi();

  const scrollToTarget = (selector: string) => {
    const isRecAnchor = selector.startsWith('#rec-');
    if (!isRecAnchor && document.documentElement.dataset.mode === 'recruiter') {
      toggleRecruiter();
    }
    const el = document.querySelector<HTMLElement>(selector);
    if (!el) return;
    if (lenis) {
      lenis.scrollTo(el, { offset: -76 });
    } else {
      el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    }
  };

  initContactAndHelpers(scrollToTarget);

  const bootFlutterDemo = () => {
    scrollToTarget('#every-screen');
    window.setTimeout(() => {
      const btn = document.getElementById('boot-flutter-demo-btn') as HTMLButtonElement | null;
      const wrap = document.getElementById('flutter-iframe-wrap');
      if (btn && !wrap?.classList.contains('is-mounted')) {
        btn.click();
      }
    }, 350);
  };

  initEasterEggs({
    hotReload: () => hotReload.triggerNext(),
    setThemeById: (id) => hotReload.setThemeById(id),
    toggleRecruiter,
    toggleInspector: () => {
      const next = !cursor.isEnabled();
      cursor.setEnabled(next, true);
      return cursor.isEnabled();
    },
    isInspectorOn: () => cursor.isEnabled(),
    openCaseStudy: (id) => {
      if (document.documentElement.dataset.mode === 'recruiter') toggleRecruiter();
      cards.openCaseStudy(id);
    },
    scrollTo: scrollToTarget,
    bootFlutterDemo,
    showToast,
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
} else {
  bootstrap();
}
