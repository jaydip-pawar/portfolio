import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { SITE, THEMES } from '../data/site';
import { initShaderBackground } from './shader-bg';
import { initInspectorCursor } from './inspector-cursor';
import { initHotReload } from './hot-reload';
import { initMorphingDevice } from './morphing-device';
import { initPhysicsCards } from './physics-cards';
import { initExplodedArchitecture } from './exploded-arch';
import { initSkillsMap } from './skills-map';
import { initFpsMeter } from './fps-meter';
import { initEasterEggs } from './easter-eggs';
import { initHeroTelemetry } from './hero-telemetry';
import { initOssMicroDemos } from './oss-micro-demos';
import { initAiPipeline } from './ai-pipeline';

gsap.registerPlugin(ScrollTrigger);

let toastTimer = 0;
function showToast(msg: string, durationMs = 3400) {
  const toast = document.getElementById('hot-reload-toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('is-shown');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('is-shown'), durationMs);
}

const STUDIO_SECTIONS = [
  { id: 'hero', navHref: '', label: 'Hero' },
  { id: 'every-screen', navHref: '', label: 'Every Screen' },
  { id: 'about', navHref: '', label: 'About' },
  { id: 'experience', navHref: '#experience', label: 'Experience' },
  { id: 'products', navHref: '#products', label: 'Projects' },
  { id: 'maratha-shivmudra', navHref: '#products', label: 'Shivmudra' },
  { id: 'open-source', navHref: '#products', label: 'Open Source' },
  { id: 'architecture', navHref: '#architecture', label: 'Architecture' },
  { id: 'skills', navHref: '#skills', label: 'Skills' },
  { id: 'ai-workflow', navHref: '#skills', label: 'AI Workflow' },
  { id: 'sponsor', navHref: '#contact', label: 'Sponsor' },
  { id: 'contact', navHref: '#contact', label: 'Contact' },
] as const;

const RECRUITER_SECTIONS = [
  { id: 'rec-summary', navHref: '#rec-summary', label: 'Summary' },
  { id: 'rec-experience', navHref: '#rec-experience', label: 'Experience' },
  { id: 'rec-products', navHref: '#rec-products', label: 'Products' },
  { id: 'rec-skills', navHref: '#rec-skills', label: 'Skills' },
  { id: 'rec-education', navHref: '#rec-education', label: 'Education' },
] as const;

function initHeaderNavigation(onSectionChange: (id: string) => void) {
  const progressFill = document.getElementById('header-progress-fill');
  const studioNav = document.getElementById('header-nav-studio');
  const studioPill = document.getElementById('header-nav-pill');
  const recNav = document.getElementById('header-nav-recruiter');
  const recPill = document.getElementById('header-rec-pill');
  const mobileIdx = document.getElementById('mobile-section-idx');
  const mobileName = document.getElementById('mobile-section-name');

  let lastStudioId = 'hero';
  let lastRecId = 'rec-summary';
  let clickedHrefLock = '';
  let clickedHrefUntil = 0;

  const positionNavPill = (navEl: HTMLElement | null, pillEl: HTMLElement | null, href: string) => {
    if (!navEl || !pillEl) return;
    const links = Array.from(navEl.querySelectorAll<HTMLAnchorElement>('a'));
    const activeLink = links.find((a) => a.getAttribute('href') === href);
    links.forEach((a) => {
      const active = a === activeLink;
      a.dataset.active = String(active);
      if (active) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });

    if (!activeLink || navEl.offsetParent === null) {
      pillEl.style.opacity = '0';
      return;
    }
    const navRect = navEl.getBoundingClientRect();
    const linkRect = activeLink.getBoundingClientRect();
    const x = linkRect.left - navRect.left - 8;
    const w = linkRect.width + 16;
    pillEl.style.opacity = '1';
    pillEl.style.width = `${w.toFixed(1)}px`;
    pillEl.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
  };

  const setMobileOdometer = (idx: number, total: number, label: string) => {
    if (mobileIdx) {
      mobileIdx.textContent = `${String(idx + 1).padStart(2, '0')}/${String(total).padStart(2, '0')}`;
    }
    if (mobileName && mobileName.textContent !== label) {
      mobileName.textContent = label;
      mobileName.classList.remove('is-ticking');
      void mobileName.offsetWidth;
      mobileName.classList.add('is-ticking');
    }
  };

  const updateProgress = () => {
    if (!progressFill) return;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    progressFill.style.transform = `scaleX(${ratio.toFixed(4)})`;
  };

  const computeActiveSection = () => {
    const isRecruiter = document.documentElement.dataset.mode === 'recruiter';
    const list = isRecruiter ? RECRUITER_SECTIONS : STUDIO_SECTIONS;

    // Immediate highlight when user explicitly clicks a header nav link (e.g. Education)
    if (clickedHrefLock && performance.now() < clickedHrefUntil) {
      const matchIdx = list.findIndex((s) => s.navHref === clickedHrefLock);
      if (matchIdx >= 0) {
        const matched = list[matchIdx];
        setMobileOdometer(matchIdx, list.length, matched.label);
        if (isRecruiter) positionNavPill(recNav, recPill, matched.navHref);
        else positionNavPill(studioNav, studioPill, matched.navHref);
        return;
      }
    }

    const atBottom =
      window.scrollY > 40 &&
      window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 32;

    let activeIdx = 0;
    if (atBottom) {
      activeIdx = list.length - 1;
    } else {
      const probeY = window.innerHeight * 0.34;
      for (let i = 0; i < list.length; i++) {
        const el = document.getElementById(list[i].id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY) {
          activeIdx = i;
        }
      }
    }

    const active = list[activeIdx];
    setMobileOdometer(activeIdx, list.length, active.label);

    if (isRecruiter) {
      if (active.id !== lastRecId) lastRecId = active.id;
      positionNavPill(recNav, recPill, active.navHref);
    } else {
      if (active.id !== lastStudioId) {
        lastStudioId = active.id;
        onSectionChange(active.id);
      }
      positionNavPill(studioNav, studioPill, active.navHref);
    }
  };

  document.querySelectorAll<HTMLAnchorElement>('.header-nav a[href^="#"]').forEach((a) => {
    a.addEventListener('click', () => {
      clickedHrefLock = a.getAttribute('href') || '';
      clickedHrefUntil = performance.now() + 750;
      computeActiveSection();
    });
  });

  let ticking = false;
  const onScrollOrResize = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      updateProgress();
      computeActiveSection();
    });
  };

  window.addEventListener('scroll', onScrollOrResize, { passive: true });
  window.addEventListener('resize', onScrollOrResize, { passive: true });
  onScrollOrResize();

  return { refresh: onScrollOrResize };
}

function initScrollAnimations() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stages = Array.from(document.querySelectorAll<HTMLElement>('.pipeline-stage'));
  const reveals = Array.from(document.querySelectorAll<HTMLElement>('.reveal-on-scroll'));
  const timelineItems = Array.from(document.querySelectorAll<HTMLElement>('#experience .timeline-item'));

  if (reduced) {
    // Ensure every section is 100% crisp and visible under prefers-reduced-motion
    reveals.forEach((el) => el.classList.add('is-revealed'));
    stages.forEach((s) => s.classList.add('is-lit'));
    timelineItems.forEach((item) => item.classList.add('is-reached'));
    return;
  }

  // GPU-composited scaleY rail fill (zero layout thrash!)
  const railFill = document.getElementById('timeline-rail-fill');
  const timelineEl = document.querySelector<HTMLElement>('#experience .timeline');
  if (railFill && timelineEl) {
    gsap.fromTo(
      railFill,
      { scaleY: 0 },
      {
        scaleY: 1,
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
      },
    );
  }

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

  // Tactile mobile touch ripple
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

  document.fonts?.ready.then(() => {
    ScrollTrigger.refresh();
  });
}

function initContactAndHelpers(scrollToTarget: (selector: string) => void) {
  // Delegated handler for under-development notices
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
        btn.textContent = 'Copied ✓';
        showToast(`Copied ${SITE.email} to clipboard ✓`);
        window.setTimeout(() => {
          btn.textContent = orig;
        }, 2000);
      } catch {
        window.location.href = `mailto:${SITE.email}`;
      }
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-copy-recruiter-link]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        const shareUrl = `${window.location.origin}${window.location.pathname}?recruiter=1`;
        await navigator.clipboard.writeText(shareUrl);
        showToast('Copied direct Recruiter Mode link (?recruiter=1) ✓');
      } catch {}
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
    if (topicTrigger && match.id) {
      topicTrigger.setAttribute('aria-activedescendant', match.id);
    }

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

  const handleTopicArrowKey = (e: KeyboardEvent) => {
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
      topicTrigger?.focus();
    } else if (e.key === 'Enter' || e.key === ' ') {
      if (!topicMenu?.hidden) {
        e.preventDefault();
        closeTopicMenu();
        if (topicHidden?.value === 'other') customTopicInput?.focus();
      }
    }
  };

  topicTrigger?.addEventListener('keydown', handleTopicArrowKey);
  topicMenu?.addEventListener('keydown', handleTopicArrowKey);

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

  const triggerSponsorFlow = (app: string) => {
    const msgBox = document.getElementById('contact-message') as HTMLTextAreaElement | null;
    const formCard = document.getElementById('contact-form');
    const nameEl = document.getElementById('contact-name') as HTMLInputElement | null;
    setContactTopic('sponsor', false);
    if (msgBox) {
      msgBox.value = `Hi Jaydip, I'd like to discuss sponsoring ${app}.`;
    }
    // Scroll directly to the form card (not the padded section top) so topic + prefilled message are centered in view
    scrollToTarget('#contact-form');
    if (formCard) {
      formCard.classList.remove('is-spotlight');
      void formCard.offsetWidth;
      formCard.classList.add('is-spotlight');
      window.setTimeout(() => formCard.classList.remove('is-spotlight'), 1600);
    }
    window.setTimeout(() => nameEl?.focus({ preventScroll: true }), 650);
  };

  document.querySelectorAll<HTMLElement>('[data-sponsor-cta]').forEach((btn) => {
    btn.addEventListener('click', () => {
      triggerSponsorFlow(btn.dataset.sponsorCta || 'App Sponsorship');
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
  const submitBtn = document.getElementById('contact-submit-btn') as HTMLButtonElement | null;
  const copyDraftBtn = document.getElementById('contact-copy-draft-btn') as HTMLButtonElement | null;
  const nameInput = document.getElementById('contact-name') as HTMLInputElement | null;
  const emailInput = document.getElementById('contact-email') as HTMLInputElement | null;
  const msgInput = document.getElementById('contact-message') as HTMLTextAreaElement | null;
  const humanInput = document.getElementById('human_check') as HTMLInputElement | null;
  const loadedAt = Date.now();
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const setStatus = (msg: string, tone: 'error' | 'ok' | 'info') => {
    if (!statusEl) return;
    statusEl.textContent = msg;
    statusEl.dataset.tone = tone;
  };

  const clearInvalid = () => {
    [nameInput, emailInput, customTopicInput, msgInput, humanInput].forEach((el) => {
      el?.removeAttribute('aria-invalid');
      el?.classList.remove('is-invalid');
    });
  };

  const markInvalid = (el: HTMLElement | null, msg: string) => {
    if (el) {
      el.setAttribute('aria-invalid', 'true');
      el.classList.add('is-invalid');
      el.focus();
    }
    setStatus(msg, 'error');
  };

  const buildDraftText = () => {
    const name = nameInput?.value.trim() || '(Your Name)';
    const email = emailInput?.value.trim() || '(Your Email)';
    const rawTopic = topicHidden?.value || 'hiring';
    const topicLabel =
      rawTopic === 'other'
        ? customTopicInput?.value.trim() || 'Custom Inquiry'
        : topicValueEl?.textContent?.trim() || rawTopic;
    const message = msgInput?.value.trim() || '(Add your message here)';
    return `To: ${SITE.email}\nSubject: [Portfolio · ${topicLabel}] Message from ${name}\n\nFrom: ${name} (${email})\nTopic: ${topicLabel}\n\n${message}`;
  };

  copyDraftBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(buildDraftText());
      setStatus(`Formatted inquiry copied! Paste it into Gmail/Outlook to ${SITE.email}.`, 'ok');
      showToast('Copied formatted inquiry to clipboard ✓');
    } catch {
      setStatus(`Clipboard blocked. Email ${SITE.email} directly.`, 'error');
    }
  });

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form || !statusEl) return;
    clearInvalid();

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
      setStatus('Submission blocked by spam protection.', 'error');
      return;
    }
    if (Date.now() - loadedAt < 1800) {
      setStatus('Please take a moment before submitting.', 'error');
      return;
    }
    if (!name) {
      markInvalid(nameInput, 'Please enter your name.');
      return;
    }
    if (!EMAIL_RE.test(email)) {
      markInvalid(emailInput, 'Please enter a valid work or personal email address.');
      return;
    }
    if (rawTopic === 'other' && customTopic.length < 2) {
      markInvalid(customTopicInput, 'Please enter your custom topic.');
      return;
    }
    if (message.length < 10) {
      markInvalid(msgInput, 'Please write a short message (at least 10 characters).');
      return;
    }
    if (humanCheck !== '7') {
      markInvalid(humanInput, 'Please complete the quick verification (3 + 4 = 7).');
      return;
    }

    if (SITE.contactFormEndpoint) {
      const origLabel = submitBtn?.textContent || 'Send Message →';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending…';
      }
      setStatus('Sending message…', 'info');
      data.set('topic', topic);
      try {
        const res = await fetch(SITE.contactFormEndpoint, {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: data,
        });
        if (res.ok) {
          setStatus('Message delivered! Jaydip will reply shortly.', 'ok');
          showToast('Message delivered ✓');
          form.reset();
          setContactTopic('hiring', false);
        } else {
          setStatus(
            `Form endpoint returned ${res.status}. Click "Copy Formatted Inquiry" or email ${SITE.email}.`,
            'error',
          );
        }
      } catch {
        setStatus(`Network error. Click "Copy Formatted Inquiry" or email ${SITE.email}.`, 'error');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = origLabel;
        }
      }
    } else {
      const subject = encodeURIComponent(`[Portfolio · ${topic}] Message from ${name}`);
      const body = encodeURIComponent(`From: ${name} (${email})\nTopic: ${topic}\n\n${message}`);
      setStatus(
        `Opening your email app for ${SITE.email} — using webmail? Click "Copy Formatted Inquiry" instead.`,
        'ok',
      );
      window.location.href = `mailto:${SITE.email}?subject=${subject}&body=${body}`;
    }
  });

  return { triggerSponsorFlow };
}

function bootstrap() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let shader: ReturnType<typeof initShaderBackground> = null;
  const shaderProxy = {
    setTheme: (id: string) => shader?.setTheme(id),
    setSection: (id: string) => shader?.setSection(id),
    setScroll: (progress: number, velocity: number) => shader?.setScroll(progress, velocity),
    setPaused: (p: boolean) => shader?.setPaused(p),
  };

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
    lenis.on('scroll', (e: { progress?: number; velocity?: number }) => {
      ScrollTrigger.update();
      shaderProxy.setScroll(e.progress ?? 0, e.velocity ?? 0);
    });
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

  const headerNav = initHeaderNavigation((sectionId) => {
    shaderProxy.setSection(sectionId);
  });

  const cursor = initInspectorCursor();
  const hotReload = initHotReload(shaderProxy, showToast);
  const fps = initFpsMeter();

  const scrollToY = (y: number) => {
    if (lenis) {
      lenis.scrollTo(y, { duration: 0.75 });
    } else {
      window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
    }
  };

  initHeroTelemetry();
  initMorphingDevice(scrollToY, (themeId) => hotReload.setThemeById(themeId));
  initOssMicroDemos();
  initExplodedArchitecture();
  initSkillsMap();
  initAiPipeline();
  initScrollAnimations();

  const recruiterBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-recruiter-toggle]'));
  const syncRecruiterUi = () => {
    const isRecruiter = document.documentElement.dataset.mode === 'recruiter';
    recruiterBtns.forEach((b) => {
      b.setAttribute('aria-pressed', String(isRecruiter));
      const label = b.querySelector('.recruiter-btn-label');
      if (label) label.textContent = isRecruiter ? 'Exit Recruiter Mode' : 'Recruiter Mode';
    });
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      const curTheme = THEMES.find((t) => t.id === document.documentElement.dataset.theme) || THEMES[0];
      metaTheme.setAttribute('content', isRecruiter ? '#FFFFFF' : curTheme.bgHex);
    }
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
    window.setTimeout(() => headerNav.refresh(), 50);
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

  const contactHelpers = initContactAndHelpers(scrollToTarget);

  const cards = initPhysicsCards({
    showToast,
    onSponsorClick: (appName) => contactHelpers.triggerSponsorFlow(appName),
  });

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
