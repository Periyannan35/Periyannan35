export interface ParticleTunerConfig {
  particleCount: number;
  pointSize: number;
  depthBlur: number;
  liveliness: number;
  homeSpring: number;
  settleLife: number;
  floatDrift: number;
  hoverRipple: number;
  dragEmitForce: number;
  cursorRadius: number;
}

export type ShapeMode = 'text' | 'sphere' | 'wave' | 'image';

export interface SamplePoint {
  x: number;
  y: number;
  z: number;
  r: number;
  g: number;
  b: number;
}

export const DEFAULT_CONFIG: ParticleTunerConfig = {
  particleCount: 12000,
  pointSize: 0.95,
  depthBlur: 0.7,
  liveliness: 1.95,
  homeSpring: 14,
  settleLife: 2.6,
  floatDrift: 0.2,
  hoverRipple: 0.5,
  dragEmitForce: 1.5,
  cursorRadius: 0.19,
};

export const PERSPECTIVE_AT_ZERO = 1.65 / 1.85;

export function getAdaptiveConfig(): ParticleTunerConfig {
  if (typeof window === 'undefined') return DEFAULT_CONFIG;

  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
  const w = window.innerWidth;
  const cores = navigator.hardwareConcurrency || 8;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory || 8;

  if (reduced) {
    return {
      ...DEFAULT_CONFIG,
      particleCount: w < 640 ? 4000 : 8000,
      pointSize: w < 640 ? 1.3 : 1.05,
      depthBlur: 0.35,
      liveliness: 0,
      floatDrift: 0,
      hoverRipple: 0,
      dragEmitForce: 0,
    };
  }

  // Mobile phones / coarse touch screens: lighter count + slightly larger dots for crisp 60fps legibility
  if (w < 640 || isCoarse) {
    return {
      ...DEFAULT_CONFIG,
      particleCount: cores <= 4 || memory <= 4 ? 4000 : 6000,
      pointSize: cores <= 4 || memory <= 4 ? 1.35 : 1.25,
      depthBlur: 0.45,
      cursorRadius: 0.22,
    };
  }

  // Tablets / lower-core laptops
  if (w < 1024 || cores <= 4 || memory <= 4) {
    return {
      ...DEFAULT_CONFIG,
      particleCount: 8000,
      pointSize: 1.1,
      depthBlur: 0.55,
    };
  }

  return DEFAULT_CONFIG;
}

export function sampleSpherePoints(count: number): SamplePoint[] {
  const points: SamplePoint[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i += 1) {
    const t = i / count;
    const y = 1 - t * 2;
    const radius = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    const shell = Math.random() > 0.18 ? 0.52 : 0.2 + Math.random() * 0.3;
    const x = Math.cos(theta) * radius * shell * 0.95;
    const py = y * shell;
    const z = Math.sin(theta) * radius * shell;

    const glow = Math.max(0, (y + 1) * 0.5);
    points.push({
      x,
      y: py,
      z,
      r: 0.42 + glow * 0.52,
      g: 0.68 + glow * 0.28,
      b: 1.0,
    });
  }
  return points;
}

export function sampleWavePoints(count: number): SamplePoint[] {
  const points: SamplePoint[] = [];
  for (let i = 0; i < count; i += 1) {
    const u = Math.random() * 2 - 1;
    const v = Math.random() * 2 - 1;
    const x = u * 0.88;
    const z = v * 0.55;
    const dist = Math.hypot(u, v);
    const wave =
      Math.sin(u * 4.5) * 0.11 +
      Math.cos(v * 5.2) * 0.09 +
      Math.sin(dist * 7.0) * 0.07;
    const crest = Math.max(0, Math.min(1, (wave + 0.25) / 0.5));
    points.push({
      x,
      y: wave,
      z,
      r: 0.32 + crest * 0.62,
      g: 0.64 + crest * 0.34,
      b: 1.0,
    });
  }
  return points;
}

export function sampleTextPoints(text: string, count: number): SamplePoint[] {
  const clean = text.trim() || 'PERIYANNAN';
  const off = document.createElement('canvas');
  const ow = 960;
  const oh = 280;
  off.width = ow;
  off.height = oh;
  const ctx = off.getContext('2d');
  if (!ctx) return [];

  ctx.clearRect(0, 0, ow, oh);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  let fontSize = clean.length <= 6 ? 180 : clean.length <= 10 ? 132 : clean.length <= 16 ? 94 : 68;
  ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
  while (ctx.measureText(clean).width > ow * 0.88 && fontSize > 34) {
    fontSize -= 6;
    ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
  }

  ctx.fillText(clean, ow / 2, oh / 2 + 4);

  const img = ctx.getImageData(0, 0, ow, oh).data;
  const candidates: Array<{ x: number; y: number }> = [];
  const step = 2;

  for (let y = 0; y < oh; y += step) {
    for (let x = 0; x < ow; x += step) {
      const a = img[(y * ow + x) * 4 + 3];
      if (a > 110) {
        candidates.push({ x, y });
      }
    }
  }

  if (candidates.length === 0) return sampleSpherePoints(count);

  const points: SamplePoint[] = [];
  const aspect = ow / oh;
  for (let i = 0; i < count; i += 1) {
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    const nx = (pick.x / ow - 0.5) * 1.72;
    const ny = -(pick.y / oh - 0.5) * (1.72 / aspect);
    const nz = (Math.random() - 0.5) * 0.14;

    const t = Math.max(0, Math.min(1, (nx + 0.86) / 1.72));
    const shimmer = Math.random();
    let r = 0.84;
    let g = 0.92;
    const b = 1.0;

    if (shimmer > 0.82) {
      r = 0.98;
      g = 0.99;
    } else if (t < 0.45) {
      r = 0.56 + t * 0.65;
      g = 0.78 + t * 0.35;
    } else {
      const k = (t - 0.45) / 0.55;
      r = 0.85 - k * 0.38;
      g = 0.94 - k * 0.16;
    }

    points.push({
      x: nx + (Math.random() - 0.5) * 0.008,
      y: ny + (Math.random() - 0.5) * 0.008,
      z: nz,
      r,
      g,
      b,
    });
  }
  return points;
}

export function sampleImagePoints(imgEl: HTMLImageElement, count: number): SamplePoint[] {
  const off = document.createElement('canvas');
  const maxDim = 260;
  const ratio = imgEl.naturalWidth / Math.max(1, imgEl.naturalHeight);
  const ow = ratio >= 1 ? maxDim : Math.max(60, Math.round(maxDim * ratio));
  const oh = ratio >= 1 ? Math.max(60, Math.round(maxDim / ratio)) : maxDim;
  off.width = ow;
  off.height = oh;
  const ctx = off.getContext('2d');
  if (!ctx) return sampleSpherePoints(count);

  ctx.clearRect(0, 0, ow, oh);
  ctx.drawImage(imgEl, 0, 0, ow, oh);
  const data = ctx.getImageData(0, 0, ow, oh).data;

  const pixels: SamplePoint[] = [];
  for (let y = 0; y < oh; y += 1) {
    for (let x = 0; x < ow; x += 1) {
      const idx = (y * ow + x) * 4;
      const a = data[idx + 3] / 255;
      const r = data[idx] / 255;
      const g = data[idx + 1] / 255;
      const b = data[idx + 2] / 255;
      const lum = r * 0.299 + g * 0.587 + b * 0.114;
      if (a > 0.25 && lum > 0.08) {
        pixels.push({
          x: (x / ow - 0.5) * 1.15 * Math.min(1.25, ratio),
          y: -(y / oh - 0.5) * 0.95,
          z: (lum - 0.5) * 0.26,
          r: Math.min(1, r * 1.15 + 0.08),
          g: Math.min(1, g * 1.15 + 0.08),
          b: Math.min(1, b * 1.2 + 0.12),
        });
      }
    }
  }

  if (pixels.length === 0) return sampleSpherePoints(count);

  const out: SamplePoint[] = [];
  for (let i = 0; i < count; i += 1) {
    const p = pixels[Math.floor(Math.random() * pixels.length)];
    out.push({
      x: p.x + (Math.random() - 0.5) * 0.006,
      y: p.y + (Math.random() - 0.5) * 0.006,
      z: p.z,
      r: p.r,
      g: p.g,
      b: p.b,
    });
  }
  return out;
}

export const VERT_SRC = `
  attribute vec3 aPos;
  attribute vec3 aColor;
  attribute float aSize;

  uniform float uAspect;
  uniform float uPointSize;
  uniform float uDepthBlur;
  uniform float uDpr;

  varying vec3 vColor;
  varying float vBlur;
  varying float vDepthAlpha;

  void main() {
    float perspective = 1.65 / (1.85 - aPos.z * 0.85);
    vec2 projected = vec2(aPos.x * perspective / max(uAspect * 0.62, 0.96), aPos.y * perspective * 1.12);
    gl_Position = vec4(projected, 0.0, 1.0);

    float depthDist = abs(aPos.z);
    float blurFactor = clamp(depthDist * uDepthBlur * 1.9, 0.0, 1.0);
    vBlur = blurFactor;
    vDepthAlpha = clamp(0.45 + perspective * 0.55 - blurFactor * 0.25, 0.22, 1.0);
    vColor = aColor;

    float basePx = (1.65 + uPointSize * 2.55) * aSize * perspective * uDpr;
    gl_PointSize = clamp(basePx * (1.0 + blurFactor * 1.45), 1.2, 24.0);
  }
`;

export const FRAG_SRC = `
  precision mediump float;

  varying vec3 vColor;
  varying float vBlur;
  varying float vDepthAlpha;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv) * 2.0;
    if (d > 1.0) discard;

    float softness = mix(0.28, 0.92, vBlur);
    float core = 1.0 - smoothstep(1.0 - softness, 1.0, d);
    float halo = exp(-d * d * mix(3.4, 1.6, vBlur));
    float alpha = (core * 0.65 + halo * 0.55) * vDepthAlpha * 0.78;
    gl_FragColor = vec4(vColor, alpha);
  }
`;
