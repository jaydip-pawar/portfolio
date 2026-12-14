import { Renderer, Program, Mesh, Triangle, Color } from 'ogl';

interface SectionMood {
  id: string;
  accent: string;
  tint: string;
}

const SECTION_MOODS: SectionMood[] = [
  { id: 'hero', accent: '#1AD2FF', tint: '#0D2636' },
  { id: 'every-screen', accent: '#1AD2FF', tint: '#0E2438' },
  { id: 'about', accent: '#38F5A6', tint: '#0F2622' },
  { id: 'products', accent: '#FFB020', tint: '#2B1F0F' },
  { id: 'architecture', accent: '#1AD2FF', tint: '#0B2330' },
  { id: 'maratha-shivmudra', accent: '#FF6F00', tint: '#2B0D10' },
  { id: 'skills', accent: '#38BDF8', tint: '#0F1F33' },
  { id: 'experience', accent: '#2BD999', tint: '#0E241E' },
  { id: 'ai-workflow', accent: '#FFB020', tint: '#241B0F' },
  { id: 'sponsor', accent: '#38F5A6', tint: '#0F251E' },
  { id: 'contact', accent: '#1AD2FF', tint: '#0F2230' },
];

const THEME_BASES: Record<string, { bg: string; tint: string; accent: string }> = {
  obsidian: { bg: '#090B0E', tint: '#0E2433', accent: '#1AD2FF' },
  paper: { bg: '#F5F2EB', tint: '#DCE8FF', accent: '#0052FF' },
  phosphor: { bg: '#070D0B', tint: '#0E2B21', accent: '#38F5A6' },
  clay: { bg: '#120F0D', tint: '#2F1F12', accent: '#F59E0B' },
};

const VERT = /* glsl */ `
  attribute vec2 position;
  varying vec2 vUv;
  void main() {
    vUv = position * 0.5 + 0.5;
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

const FRAG = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uMouse;
  uniform vec3 uBase;
  uniform vec3 uTint;
  uniform vec3 uAccent;
  uniform float uIsLight;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.52;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += amp * noise(p);
      p = rot * p * 1.92;
      amp *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
    vec2 p = (uv - 0.5) * aspect;
    vec2 m = (uMouse - 0.5) * aspect;

    float t = uTime * 0.14;
    float field = fbm(p * 1.85 + vec2(t, -t * 0.7) + m * 0.22);
    float ridge = fbm(p * 2.9 - vec2(t * 0.8, t * 0.4) + field * 0.85);

    // Subtle architectural contour lines
    float contours = smoothstep(0.04, 0.0, abs(fract(ridge * 6.0) - 0.5)) * 0.12;

    // Soft cursor proximity glow
    float dist = length(p - m);
    float cursorHalo = exp(-dist * 2.8) * 0.22;

    vec3 col = mix(uBase, uTint, smoothstep(0.18, 0.82, field));
    col = mix(col, uAccent, (smoothstep(0.55, 0.96, ridge) * 0.24 + cursorHalo) * (1.0 - uIsLight * 0.45));
    col += (uAccent - col) * contours * (1.0 - uIsLight * 0.35);

    gl_FragColor = vec4(col, 1.0);
  }
`;

export interface ShaderController {
  setTheme: (themeId: string) => void;
  setSection: (sectionId: string) => void;
  setPaused: (paused: boolean) => void;
}

export function initShaderBackground(): ShaderController | null {
  const canvas = document.getElementById('shader-bg') as HTMLCanvasElement | null;
  if (!canvas) return null;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return null;

  // Probe WebGL support on a temporary canvas first so GPU-disabled environments log zero console errors
  const probe = document.createElement('canvas');
  const hasWebGl = Boolean(
    probe.getContext('webgl2') || probe.getContext('webgl') || probe.getContext('experimental-webgl'),
  );
  if (!hasWebGl) {
    canvas.style.display = 'none';
    return null;
  }

  const isFine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  let renderer: Renderer;
  try {
    renderer = new Renderer({
      canvas,
      dpr: isFine ? Math.min(window.devicePixelRatio || 1, 1.5) : 1,
      alpha: false,
      antialias: false,
      powerPreference: 'high-performance',
    });
  } catch {
    canvas.style.display = 'none';
    return null;
  }

  const gl = renderer.gl;
  const geometry = new Triangle(gl);

  const initialTheme = document.documentElement.dataset.theme || 'obsidian';
  const baseSpec = THEME_BASES[initialTheme] || THEME_BASES.obsidian;

  const curBase = new Color(baseSpec.bg);
  const curTint = new Color(baseSpec.tint);
  const curAccent = new Color(baseSpec.accent);

  const targetBase = new Color(baseSpec.bg);
  const targetTint = new Color(baseSpec.tint);
  const targetAccent = new Color(baseSpec.accent);

  let targetIsLight = initialTheme === 'paper' ? 1 : 0;
  let curIsLight = targetIsLight;

  const mouse = [0.5, 0.5];
  const targetMouse = [0.5, 0.5];

  const program = new Program(gl, {
    vertex: VERT,
    fragment: FRAG,
    uniforms: {
      uTime: { value: 0 },
      uResolution: { value: [window.innerWidth, window.innerHeight] },
      uMouse: { value: mouse },
      uBase: { value: curBase },
      uTint: { value: curTint },
      uAccent: { value: curAccent },
      uIsLight: { value: curIsLight },
    },
  });

  const mesh = new Mesh(gl, { geometry, program });

  const resize = () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    program.uniforms.uResolution.value = [window.innerWidth, window.innerHeight];
  };
  resize();
  window.addEventListener('resize', resize, { passive: true });

  window.addEventListener(
    'pointermove',
    (e) => {
      targetMouse[0] = e.clientX / Math.max(window.innerWidth, 1);
      targetMouse[1] = 1 - e.clientY / Math.max(window.innerHeight, 1);
    },
    { passive: true },
  );

  let paused = document.documentElement.dataset.mode === 'recruiter';
  let rafId = 0;
  let lastTs = performance.now();
  let elapsed = 0;

  const lerpColor = (cur: Color, tgt: Color, k: number) => {
    cur[0] += (tgt[0] - cur[0]) * k;
    cur[1] += (tgt[1] - cur[1]) * k;
    cur[2] += (tgt[2] - cur[2]) * k;
  };

  const render = (ts: number) => {
    rafId = 0;
    if (paused || document.hidden) return;
    const dt = Math.min((ts - lastTs) / 1000, 0.05);
    lastTs = ts;
    elapsed += dt;

    mouse[0] += (targetMouse[0] - mouse[0]) * 0.06;
    mouse[1] += (targetMouse[1] - mouse[1]) * 0.06;

    lerpColor(curBase, targetBase, 0.055);
    lerpColor(curTint, targetTint, 0.055);
    lerpColor(curAccent, targetAccent, 0.055);
    curIsLight += (targetIsLight - curIsLight) * 0.08;

    program.uniforms.uTime.value = elapsed;
    program.uniforms.uMouse.value = mouse;
    program.uniforms.uIsLight.value = curIsLight;

    renderer.render({ scene: mesh });
    rafId = requestAnimationFrame(render);
  };

  const start = () => {
    if (!rafId && !paused && !document.hidden) {
      lastTs = performance.now();
      rafId = requestAnimationFrame(render);
    }
  };

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    } else {
      start();
    }
  });

  start();

  // Track active section with IntersectionObserver (zero scroll-jank)
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          controller.setSection(entry.target.id);
        }
      }
    },
    { threshold: 0.35 },
  );

  for (const mood of SECTION_MOODS) {
    const el = document.getElementById(mood.id);
    if (el) observer.observe(el);
  }

  const controller: ShaderController = {
    setTheme(themeId: string) {
      const spec = THEME_BASES[themeId] || THEME_BASES.obsidian;
      targetBase.set(spec.bg);
      targetTint.set(spec.tint);
      targetAccent.set(spec.accent);
      targetIsLight = themeId === 'paper' ? 1 : 0;
    },
    setSection(sectionId: string) {
      const activeTheme = document.documentElement.dataset.theme || 'obsidian';
      if (activeTheme === 'paper') return; // Keep paper palette clean & airy
      const mood = SECTION_MOODS.find((m) => m.id === sectionId);
      if (!mood) return;
      targetTint.set(mood.tint);
      targetAccent.set(mood.accent);
    },
    setPaused(nextPaused: boolean) {
      paused = nextPaused;
      if (paused && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else {
        start();
      }
    },
  };

  return controller;
}
