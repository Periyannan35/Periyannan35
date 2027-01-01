import { ChevronDown, Image as ImageIcon, RotateCcw, SlidersHorizontal, Sparkles, Type, X } from 'lucide-react';
import { type ChangeEvent, useCallback, useEffect, useRef, useState } from 'react';
import { PROFILE } from '../data/portfolio';
import { getRenderMode } from '../lib/renderMode';
import {
  FRAG_SRC,
  getAdaptiveConfig,
  type ParticleTunerConfig,
  PERSPECTIVE_AT_ZERO,
  sampleImagePoints,
  type SamplePoint,
  sampleSpherePoints,
  sampleTextPoints,
  sampleWavePoints,
  type ShapeMode,
  VERT_SRC,
} from '../lib/particleEngine';

export type { ParticleTunerConfig };

const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;

export function ParticleTunerHero({ isScrolled }: { isScrolled: boolean }) {
  const renderMode = getRenderMode();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [config, setConfig] = useState<ParticleTunerConfig>(() => getAdaptiveConfig());
  const [autoAdapt, setAutoAdapt] = useState(true);
  const [panelOpen, setPanelOpen] = useState(false);
  const [mode, setMode] = useState<ShapeMode>('text');
  const [textValue, setTextValue] = useState('PERIYANNAN');
  const [inputDraft, setInputDraft] = useState('PERIYANNAN');
  const [uploadedImg, setUploadedImg] = useState<HTMLImageElement | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [renderFallback, setRenderFallback] = useState(false);
  const [heroPainted, setHeroPainted] = useState(false);
  const heroPaintedRef = useRef(false);

  const configRef = useRef<ParticleTunerConfig>(config);
  const autoAdaptRef = useRef(true);
  const ceilingCountRef = useRef(config.particleCount);
  const modeRef = useRef<ShapeMode>('text');
  const textRef = useRef<string>('PERIYANNAN');
  const imgRef = useRef<HTMLImageElement | null>(null);
  const rebuildTargetsRef = useRef<(options?: { scatter?: boolean }) => void>(() => {});

  useEffect(() => {
    configRef.current = config;
  }, [config]);

  useEffect(() => {
    autoAdaptRef.current = autoAdapt;
  }, [autoAdapt]);

  useEffect(() => {
    modeRef.current = mode;
    textRef.current = textValue;
    imgRef.current = uploadedImg;
    rebuildTargetsRef.current({ scatter: true });
  }, [mode, textValue, uploadedImg]);

  useEffect(() => {
    rebuildTargetsRef.current({ scatter: false });
  }, [config.particleCount]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Probe WebGL on a throwaway canvas first. A canvas that has handed out a
    // WebGL context can never hand out a 2D one, so claiming the real canvas
    // before knowing shader setup works (GPU-less renderers like Googlebot's
    // can create a context yet fail to compile/link) would lock out the 2D
    // particle fallback and leave the hero permanently blank.
    const probeWebGL = (): boolean => {
      try {
        const probe = document.createElement('canvas');
        const probeGl = probe.getContext('webgl', {
          alpha: true,
          antialias: false,
          premultipliedAlpha: true,
          preserveDrawingBuffer: true,
        });
        if (!probeGl || probeGl.isContextLost()) return false;
        const compileProbe = (type: number, src: string) => {
          const shader = probeGl.createShader(type);
          if (!shader) return null;
          probeGl.shaderSource(shader, src);
          probeGl.compileShader(shader);
          if (!probeGl.getShaderParameter(shader, probeGl.COMPILE_STATUS)) {
            probeGl.deleteShader(shader);
            return null;
          }
          return shader;
        };
        const probeVs = compileProbe(probeGl.VERTEX_SHADER, VERT_SRC);
        const probeFs = compileProbe(probeGl.FRAGMENT_SHADER, FRAG_SRC);
        if (!probeVs || !probeFs) return false;
        const probeProgram = probeGl.createProgram();
        if (!probeProgram) return false;
        probeGl.attachShader(probeProgram, probeVs);
        probeGl.attachShader(probeProgram, probeFs);
        probeGl.linkProgram(probeProgram);
        const linked = Boolean(probeGl.getProgramParameter(probeProgram, probeGl.LINK_STATUS));
        probeGl.deleteProgram(probeProgram);
        probeGl.deleteShader(probeVs);
        probeGl.deleteShader(probeFs);
        probeGl.getExtension('WEBGL_lose_context')?.loseContext();
        return linked;
      } catch {
        return false;
      }
    };

    // Lite devices skip WebGL entirely and use the 2D particle path.
    const rawGl = renderMode === 'full' && probeWebGL()
      ? // preserveDrawingBuffer keeps the last frame available to screenshot
        // compositors (Search Console's rendered screenshot captured a blank
        // canvas without it, even though WebGL was running).
        canvas.getContext('webgl', {
          alpha: true,
          antialias: false,
          premultipliedAlpha: true,
          preserveDrawingBuffer: true,
        })
      : null;
    let gl: WebGLRenderingContext | null = rawGl;
    let ctx2d: CanvasRenderingContext2D | null = null;
    let usingWebGL = Boolean(gl);

    let program: WebGLProgram | null = null;
    let vs: WebGLShader | null = null;
    let fs: WebGLShader | null = null;
    let posBuf: WebGLBuffer | null = null;
    let colBuf: WebGLBuffer | null = null;
    let sizeBuf: WebGLBuffer | null = null;
    let uAspect: WebGLUniformLocation | null = null;
    let uPointSize: WebGLUniformLocation | null = null;
    let uDepthBlur: WebGLUniformLocation | null = null;
    let uDpr: WebGLUniformLocation | null = null;

    if (gl) {
      const compile = (type: number, src: string) => {
        const shader = gl!.createShader(type);
        if (!shader) return null;
        gl!.shaderSource(shader, src);
        gl!.compileShader(shader);
        if (!gl!.getShaderParameter(shader, gl!.COMPILE_STATUS)) {
          gl!.deleteShader(shader);
          return null;
        }
        return shader;
      };

      vs = compile(gl.VERTEX_SHADER, VERT_SRC);
      fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
      if (vs && fs) {
        const linked = gl.createProgram();
        if (linked) {
          gl.attachShader(linked, vs);
          gl.attachShader(linked, fs);
          gl.linkProgram(linked);
          if (gl.getProgramParameter(linked, gl.LINK_STATUS)) {
            const aPos = gl.getAttribLocation(linked, 'aPos');
            const aCol = gl.getAttribLocation(linked, 'aColor');
            const aSize = gl.getAttribLocation(linked, 'aSize');

            if (aPos >= 0 && aCol >= 0 && aSize >= 0) {
              program = linked;
              gl.useProgram(program);

              posBuf = gl.createBuffer();
              colBuf = gl.createBuffer();
              sizeBuf = gl.createBuffer();

              gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
              gl.enableVertexAttribArray(aPos);
              gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);

              gl.bindBuffer(gl.ARRAY_BUFFER, colBuf);
              gl.enableVertexAttribArray(aCol);
              gl.vertexAttribPointer(aCol, 3, gl.FLOAT, false, 0, 0);

              gl.bindBuffer(gl.ARRAY_BUFFER, sizeBuf);
              gl.enableVertexAttribArray(aSize);
              gl.vertexAttribPointer(aSize, 1, gl.FLOAT, false, 0, 0);

              uAspect = gl.getUniformLocation(program, 'uAspect');
              uPointSize = gl.getUniformLocation(program, 'uPointSize');
              uDepthBlur = gl.getUniformLocation(program, 'uDepthBlur');
              uDpr = gl.getUniformLocation(program, 'uDpr');

              gl.enable(gl.BLEND);
              gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
            } else {
              gl.deleteProgram(linked);
              usingWebGL = false;
            }
          } else {
            gl.deleteProgram(linked);
            usingWebGL = false;
          }
        } else {
          usingWebGL = false;
        }
      } else {
        usingWebGL = false;
      }
    }

    if (!usingWebGL) {
      gl = null;
      setRenderFallback(true);
      ctx2d = canvas.getContext('2d');
      if (!ctx2d) return;
    }

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let count = usingWebGL ? configRef.current.particleCount : Math.min(2600, configRef.current.particleCount);
    let buffersInitialized = false;

    let posArr = new Float32Array(count * 3);
    let velArr = new Float32Array(count * 3);
    let homeArr = new Float32Array(count * 3);
    let colArr = new Float32Array(count * 3);
    let sizeArr = new Float32Array(count);
    let seedArr = new Float32Array(count);

    const rebuildTargets = ({ scatter = false }: { scatter?: boolean } = {}) => {
      const nextCount = usingWebGL ? configRef.current.particleCount : Math.min(2600, configRef.current.particleCount);
      const countChanged = nextCount !== count;

      let sampled: SamplePoint[] = [];
      if (modeRef.current === 'sphere') {
        sampled = sampleSpherePoints(nextCount);
      } else if (modeRef.current === 'wave') {
        sampled = sampleWavePoints(nextCount);
      } else if (modeRef.current === 'image' && imgRef.current) {
        sampled = sampleImagePoints(imgRef.current, nextCount);
      } else {
        sampled = sampleTextPoints(textRef.current, nextCount);
      }

      if (!buffersInitialized || countChanged || posArr.length !== nextCount * 3) {
        const prevCount = buffersInitialized ? count : 0;
        const prevPos = posArr;
        const prevVel = velArr;
        const prevSize = sizeArr;
        const prevSeed = seedArr;

        count = nextCount;
        posArr = new Float32Array(count * 3);
        velArr = new Float32Array(count * 3);
        homeArr = new Float32Array(count * 3);
        colArr = new Float32Array(count * 3);
        sizeArr = new Float32Array(count);
        seedArr = new Float32Array(count);

        for (let i = 0; i < count; i += 1) {
          const p = sampled[i] || { x: 0, y: 0, z: 0, r: 0.85, g: 0.92, b: 1 };
          const i3 = i * 3;
          homeArr[i3] = p.x;
          homeArr[i3 + 1] = p.y;
          homeArr[i3 + 2] = p.z;
          colArr[i3] = p.r;
          colArr[i3 + 1] = p.g;
          colArr[i3 + 2] = p.b;

          // Preserve live positions & seeds on adaptive density changes so the wordmark never pops or re-scatters
          if (i < prevCount) {
            posArr[i3] = prevPos[i3];
            posArr[i3 + 1] = prevPos[i3 + 1];
            posArr[i3 + 2] = prevPos[i3 + 2];
            velArr[i3] = prevVel[i3];
            velArr[i3 + 1] = prevVel[i3 + 1];
            velArr[i3 + 2] = prevVel[i3 + 2];
            sizeArr[i] = prevSize[i];
            seedArr[i] = prevSeed[i];
          } else {
            // Start essentially on the glyphs so the very first frame already
            // reads as the wordmark (crawler screenshots, slow devices),
            // instead of a diffuse cloud that takes seconds to settle.
            const spread = buffersInitialized ? 0.08 : 0.03;
            posArr[i3] = p.x + (Math.random() - 0.5) * spread;
            posArr[i3 + 1] = p.y + (Math.random() - 0.5) * (spread * 0.78);
            posArr[i3 + 2] = p.z + (Math.random() - 0.5) * spread;
            sizeArr[i] = 0.65 + Math.random() * 0.95;
            seedArr[i] = Math.random() * Math.PI * 2;
          }
        }

        if (gl && posBuf && colBuf && sizeBuf) {
          gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
          gl.bufferData(gl.ARRAY_BUFFER, posArr, gl.DYNAMIC_DRAW);
          gl.bindBuffer(gl.ARRAY_BUFFER, colBuf);
          gl.bufferData(gl.ARRAY_BUFFER, colArr, gl.DYNAMIC_DRAW);
          gl.bindBuffer(gl.ARRAY_BUFFER, sizeBuf);
          gl.bufferData(gl.ARRAY_BUFFER, sizeArr, gl.STATIC_DRAW);
        }
        buffersInitialized = true;
      } else {
        for (let i = 0; i < count; i += 1) {
          const p = sampled[i] || { x: 0, y: 0, z: 0, r: 0.85, g: 0.92, b: 1 };
          const i3 = i * 3;
          homeArr[i3] = p.x;
          homeArr[i3 + 1] = p.y;
          homeArr[i3 + 2] = p.z;
          colArr[i3] = p.r;
          colArr[i3 + 1] = p.g;
          colArr[i3 + 2] = p.b;
          if (scatter) {
            velArr[i3] += (Math.random() - 0.5) * 0.16;
            velArr[i3 + 1] += (Math.random() - 0.5) * 0.16;
            velArr[i3 + 2] += (Math.random() - 0.5) * 0.22;
          }
        }

        if (gl && colBuf && buffersInitialized) {
          gl.bindBuffer(gl.ARRAY_BUFFER, colBuf);
          gl.bufferSubData(gl.ARRAY_BUFFER, 0, colArr);
        }
      }
    };

    let disposed = false;
    rebuildTargetsRef.current = rebuildTargets;
    rebuildTargets({ scatter: false });

    // Quietly refine glyph edges once web fonts finish loading without jarring velocity scatter
    if (document.fonts && typeof document.fonts.ready?.then === 'function') {
      document.fonts.ready.then(() => {
        if (!disposed && modeRef.current === 'text') {
          rebuildTargets({ scatter: false });
        }
      });
    }

    // Assigned once tick exists; resize uses it to repaint synchronously.
    let drawOnce: (() => void) | null = null;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const nw = Math.max(280, Math.round(rect.width));
      const nh = Math.max(260, Math.round(rect.height));
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      if (nw === width && nh === height && nextDpr === dpr) return;
      width = nw;
      height = nh;
      dpr = nextDpr;
      // Setting canvas.width/height clears the drawing buffer. Repaint one
      // frame immediately, otherwise a resize with animation frames paused
      // (crawler full-page screenshots resize the viewport to stitch) leaves
      // a blank hero even though rendering works.
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      if (gl) {
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
      drawOnce?.();
    };

    const pointer = {
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      active: false,
      down: false,
    };

    const impulses: Array<{ x: number; y: number; force: number; radius: number }> = [];

    const toSimCoords = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      const aspect = Math.max(0.6, rect.width / Math.max(1, rect.height));
      const ndcX = ((clientX - rect.left) / rect.width) * 2 - 1;
      const ndcY = -(((clientY - rect.top) / rect.height) * 2 - 1);
      return {
        x: (ndcX * Math.max(aspect * 0.62, 0.96)) / PERSPECTIVE_AT_ZERO,
        y: ndcY / (1.12 * PERSPECTIVE_AT_ZERO),
      };
    };

    const handlePointerMove = (e: PointerEvent) => {
      const next = toSimCoords(e.clientX, e.clientY);
      pointer.vx = next.x - pointer.x;
      pointer.vy = next.y - pointer.y;
      pointer.x = next.x;
      pointer.y = next.y;
      pointer.active = true;
    };

    const handlePointerDown = (e: PointerEvent) => {
      const next = toSimCoords(e.clientX, e.clientY);
      pointer.x = next.x;
      pointer.y = next.y;
      pointer.vx = 0;
      pointer.vy = 0;
      pointer.active = true;
      pointer.down = e.pointerType === 'mouse' || e.pointerType === 'pen';
      impulses.push({
        x: next.x,
        y: next.y,
        force: 0.32 * Math.max(0.65, configRef.current.hoverRipple * 0.55 + 0.55),
        radius: Math.max(0.24, configRef.current.cursorRadius * 1.48),
      });
    };

    const handlePointerUp = () => {
      pointer.down = false;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
      pointer.down = false;
    };

    const handleDoubleClick = (e: MouseEvent) => {
      const next = toSimCoords(e.clientX, e.clientY);
      for (let i = 0; i < count; i += 1) {
        const i3 = i * 3;
        const dx = posArr[i3] - next.x;
        const dy = posArr[i3 + 1] - next.y;
        const dz = posArr[i3 + 2] + (Math.random() - 0.5) * 0.4;
        const len = Math.hypot(dx, dy, dz) + 0.08;
        const pop = 0.55 + Math.random() * 0.95;
        velArr[i3] += (dx / len) * pop;
        velArr[i3 + 1] += (dy / len) * pop;
        velArr[i3 + 2] += (dz / len) * pop * 0.85;
      }
    };

    resize();
    let rafId = 0;
    let resizeRafId = 0;
    let lastTime = performance.now();
    let perfWarmup = true;
    let perfElapsed = 0;
    let perfFrames = 0;
    let smoothStreak = 0;
    let lastAdaptAt = 0;

    const tick = (now: number, scheduleNext = true, forceDraw = false) => {
      const rawMs = Math.min(120, Math.max(4, now - lastTime));
      const dt = Math.min(0.032, Math.max(0.006, rawMs * 0.001));
      lastTime = now;

      if (forceDraw || document.visibilityState === 'visible') {
        if (autoAdaptRef.current && usingWebGL && !prefersReducedMotion) {
          perfElapsed += rawMs;
          perfFrames += 1;
          if (perfWarmup && perfElapsed >= 1400) {
            perfWarmup = false;
            perfElapsed = 0;
            perfFrames = 0;
          } else if (!perfWarmup && perfElapsed >= 2200 && now - lastAdaptAt > 2800) {
            const avgFps = (perfFrames * 1000) / perfElapsed;
            perfElapsed = 0;
            perfFrames = 0;
            const curr = configRef.current;

            if (avgFps < 42 && curr.particleCount > 4000) {
              smoothStreak = 0;
              lastAdaptAt = now;
              const nextCount = Math.max(4000, curr.particleCount - 2000);
              const next: ParticleTunerConfig = {
                ...curr,
                particleCount: nextCount,
                depthBlur: Math.max(0.25, Number((curr.depthBlur - 0.1).toFixed(2))),
                pointSize: Math.min(1.45, Number((curr.pointSize + 0.08).toFixed(2))),
              };
              configRef.current = next;
              setConfig(next);
            } else if (avgFps >= 57 && curr.particleCount < ceilingCountRef.current) {
              smoothStreak += 1;
              if (smoothStreak >= 2) {
                smoothStreak = 0;
                lastAdaptAt = now;
                const nextCount = Math.min(ceilingCountRef.current, curr.particleCount + 2000);
                const next: ParticleTunerConfig = {
                  ...curr,
                  particleCount: nextCount,
                  depthBlur: Math.min(0.7, Number((curr.depthBlur + 0.08).toFixed(2))),
                  pointSize: Math.max(0.95, Number((curr.pointSize - 0.06).toFixed(2))),
                };
                configRef.current = next;
                setConfig(next);
              }
            } else {
              smoothStreak = 0;
            }
          }
        }

        const cfg = configRef.current;
        const t = now * 0.001;
        const springK = cfg.homeSpring * 0.34;
        const damping = Math.pow(
          Math.max(0.06, Math.min(0.85, 0.96 - (1 / Math.max(0.4, cfg.settleLife)) * 0.24)),
          dt * 60,
        );
        const drift = prefersReducedMotion ? 0 : cfg.floatDrift * 0.035;
        const live = prefersReducedMotion ? 0 : cfg.liveliness * 0.012;
        const cRad = cfg.cursorRadius * 1.45;
        const cRadSq = cRad * cRad;
        const rippleStrength = cfg.hoverRipple * 1.4;
        const emitForce = cfg.dragEmitForce * 2.2;
        const rotY = prefersReducedMotion ? 0 : modeRef.current === 'sphere' ? t * 0.22 : Math.sin(t * 0.24) * 0.08;
        const cosR = Math.cos(rotY);
        const sinR = Math.sin(rotY);

        for (let i = 0; i < count; i += 1) {
          const i3 = i * 3;
          const seed = seedArr[i];
          const bx = homeArr[i3];
          const by = homeArr[i3 + 1];
          const bz = homeArr[i3 + 2];

          const hx = bx * cosR - bz * sinR + Math.cos(t * 0.85 + seed) * drift;
          const hy = by + Math.sin(t * 0.72 + seed * 1.37) * drift;
          const hz = bx * sinR + bz * cosR + Math.sin(t * 0.55 + seed * 0.9) * drift * 0.7;

          let px = posArr[i3];
          let py = posArr[i3 + 1];
          let pz = posArr[i3 + 2];
          let vx = velArr[i3];
          let vy = velArr[i3 + 1];
          let vz = velArr[i3 + 2];

          vx += (hx - px) * springK * dt;
          vy += (hy - py) * springK * dt;
          vz += (hz - pz) * springK * dt;

          if (live > 0) {
            vx += Math.sin(t * 2.1 + seed * 3.1) * live * dt;
            vy += Math.cos(t * 1.9 + seed * 2.7) * live * dt;
          }

          if (pointer.active && !prefersReducedMotion) {
            const dx = px - pointer.x;
            const dy = py - pointer.y;
            const dSq = dx * dx + dy * dy;
            if (dSq < cRadSq && dSq > 0.00001) {
              const dist = Math.sqrt(dSq);
              const falloff = 1 - dist / cRad;
              if (pointer.down) {
                vx += (pointer.vx * emitForce + (dx / dist) * 0.14 * emitForce) * falloff;
                vy += (pointer.vy * emitForce + (dy / dist) * 0.14 * emitForce) * falloff;
                vz += Math.sin(seed + t * 5) * 0.06 * falloff * emitForce;
              } else if (rippleStrength > 0) {
                const push = falloff * rippleStrength * dt * 2.1;
                vx += (dx / dist) * push;
                vy += (dy / dist) * push;
                vz += falloff * rippleStrength * dt * 0.55;
              }
            }
          }

          for (let k = 0; k < impulses.length; k += 1) {
            const imp = impulses[k];
            const dx = px - imp.x;
            const dy = py - imp.y;
            const dist = Math.hypot(dx, dy);
            if (dist < imp.radius && dist > 0.001) {
              const u = 1 - dist / imp.radius;
              const smooth = u * u * (3 - 2 * u);
              const f = smooth * imp.force;
              vx += (dx / dist) * f * 0.28;
              vy += (dy / dist) * f * 0.28;
              vz += Math.sin(u * Math.PI) * f * 0.14;
            }
          }

          vx *= damping;
          vy *= damping;
          vz *= damping;

          px += vx * dt * 3.0;
          py += vy * dt * 3.0;
          pz += vz * dt * 3.0;

          posArr[i3] = px;
          posArr[i3 + 1] = py;
          posArr[i3 + 2] = pz;
          velArr[i3] = vx;
          velArr[i3 + 1] = vy;
          velArr[i3 + 2] = vz;
        }

        impulses.length = 0;
        pointer.vx *= 0.65;
        pointer.vy *= 0.65;

        if (usingWebGL && gl && program && posBuf && buffersInitialized) {
          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT);
          const aspect = Math.max(0.6, width / Math.max(1, height));
          gl.uniform1f(uAspect, aspect);
          gl.uniform1f(uPointSize, cfg.pointSize);
          gl.uniform1f(uDepthBlur, cfg.depthBlur);
          gl.uniform1f(uDpr, dpr);

          gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
          gl.bufferSubData(gl.ARRAY_BUFFER, 0, posArr);
          gl.drawArrays(gl.POINTS, 0, count);
          if (!heroPaintedRef.current) {
            heroPaintedRef.current = true;
            setHeroPainted(true);
          }
        } else if (ctx2d) {
          ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx2d.clearRect(0, 0, width, height);
          const aspect = Math.max(0.6, width / Math.max(1, height));
          const xScale = Math.max(aspect * 0.62, 0.96);
          for (let i = 0; i < count; i += 1) {
            const i3 = i * 3;
            const persp = 1.65 / (1.85 - posArr[i3 + 2] * 0.85);
            const sx = (posArr[i3] * persp / xScale * 0.5 + 0.5) * width;
            const sy = (-posArr[i3 + 1] * persp * 1.12 * 0.5 + 0.5) * height;
            const r = Math.min(255, Math.round(colArr[i3] * 255));
            const g = Math.min(255, Math.round(colArr[i3 + 1] * 255));
            const b = Math.min(255, Math.round(colArr[i3 + 2] * 255));
            const rad = (0.9 + cfg.pointSize * 1.2) * sizeArr[i] * persp;
            ctx2d.fillStyle = `rgba(${r}, ${g}, ${b}, 0.72)`;
            ctx2d.beginPath();
            ctx2d.arc(sx, sy, rad, 0, Math.PI * 2);
            ctx2d.fill();
          }
          if (!heroPaintedRef.current) {
            heroPaintedRef.current = true;
            setHeroPainted(true);
          }
        }
      }

      if (scheduleNext) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    drawOnce = () => tick(performance.now(), false, true);

    // Paint one settled frame synchronously so the hero is never blank while
    // waiting for the first animation frame (crawler screenshots included).
    tick(performance.now(), false);
    rafId = window.requestAnimationFrame(tick);

    const observer = new ResizeObserver(() => {
      window.cancelAnimationFrame(resizeRafId);
      resizeRafId = window.requestAnimationFrame(resize);
    });
    observer.observe(container);

    const handleContextLost = (e: Event) => {
      // Keep the static wordmark visible if the GPU context dies mid-session;
      // this canvas can no longer switch to a 2D context.
      e.preventDefault();
      heroPaintedRef.current = false;
      setHeroPainted(false);
      setRenderFallback(true);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('pointermove', handlePointerMove);
    canvas.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    canvas.addEventListener('pointerleave', handlePointerLeave);
    canvas.addEventListener('dblclick', handleDoubleClick);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.cancelAnimationFrame(resizeRafId);
      observer.disconnect();
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      canvas.removeEventListener('pointerleave', handlePointerLeave);
      canvas.removeEventListener('dblclick', handleDoubleClick);
      if (gl) {
        if (posBuf) gl.deleteBuffer(posBuf);
        if (colBuf) gl.deleteBuffer(colBuf);
        if (sizeBuf) gl.deleteBuffer(sizeBuf);
        if (program) gl.deleteProgram(program);
        if (vs) gl.deleteShader(vs);
        if (fs) gl.deleteShader(fs);
      }
    };
  }, []);

  const updateParam = useCallback((key: keyof ParticleTunerConfig, value: number) => {
    setAutoAdapt(false);
    setConfig((prev) => ({ ...prev, [key]: value }));
  }, []);

  const toggleAutoAdapt = () => {
    setAutoAdapt((prev) => {
      const next = !prev;
      if (next) {
        const adapted = getAdaptiveConfig();
        ceilingCountRef.current = adapted.particleCount;
        setConfig(adapted);
      }
      return next;
    });
  };

  const handleApplyText = () => {
    const cleaned = inputDraft.trim();
    if (!cleaned) return;
    setUploadError(null);
    setTextValue(cleaned.toUpperCase());
    setMode('text');
  };

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setUploadError('Please choose a PNG, JPG, WebP, or SVG image.');
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setUploadError('Image must be 8 MB or smaller.');
      return;
    }

    setUploadError(null);
    const reader = new FileReader();
    reader.onerror = () => {
      setUploadError('Could not read the selected image file.');
    };
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => {
        setUploadError('Unsupported or corrupted image file.');
      };
      img.onload = () => {
        setUploadedImg(img);
        setMode('image');
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const resetAll = () => {
    const adapted = getAdaptiveConfig();
    ceilingCountRef.current = adapted.particleCount;
    setAutoAdapt(true);
    setConfig(adapted);
    setUploadError(null);
    setMode('text');
    setTextValue('PERIYANNAN');
    setInputDraft('PERIYANNAN');
  };

  // Static mode (no GPU / software renderer / crawler): no canvas at all,
  // just the wordmark and bio as plain HTML that always renders.
  if (renderMode === 'static') {
    return (
      <section
        id="screen-hero"
        className="snap-screen relative flex h-[100dvh] min-h-[540px] w-full flex-col items-center justify-center overflow-hidden px-4 text-center"
      >
        <h1 className="sr-only">Periyannan M (Periy) — AI/ML Engineer &amp; Full-Stack Portfolio</h1>
        <div
          aria-hidden="true"
          className="font-sans text-[clamp(2.4rem,9vw,7.5rem)] font-bold uppercase leading-none tracking-[0.08em] text-sky-200"
        >
          {textValue}
        </div>
        <p className="mt-5 font-mono text-sm text-slate-200">
          {PROFILE.name} — AI/ML + Full-Stack
        </p>
        <p className="mt-2 font-mono text-xs text-slate-400">
          experience — InternCircle · Infosys · Novitech
        </p>
        <p className="mt-2 font-mono text-xs text-slate-400">
          B.Tech AI &amp; DS — V. S. B. Engineering
        </p>
        <a
          href="#screen-perit"
          className="mt-10 inline-flex items-center gap-2 text-sm font-medium tracking-[0.14em] text-slate-200 transition-colors hover:text-sky-200"
        >
          <ChevronDown className="chevron-bob h-4 w-4 text-sky-300" />
          <span>view project</span>
        </a>
      </section>
    );
  }

  return (
    <section
      id="screen-hero"
      ref={containerRef}
      className="snap-screen relative flex h-[100dvh] min-h-[540px] w-full flex-col justify-end overflow-hidden"
    >
      {/* Static wordmark shown until the particle canvas paints its first
          frame, and kept if WebGL/2D rendering is unavailable, so the hero
          is never blank for crawlers or GPU-less devices. */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 flex items-center justify-center px-4 transition-opacity duration-700 ${
          heroPainted ? 'opacity-40' : 'opacity-100'
        }`}
      >
        <span className="text-center font-sans text-[clamp(2.4rem,9vw,7.5rem)] font-bold uppercase leading-none tracking-[0.08em] text-sky-200">
          {textValue}
        </span>
      </div>

      <canvas
        ref={canvasRef}
        aria-label="Interactive WebGL particle sculpture — click to bounce, drag to draw, double click to pop"
        data-cursor-label=""
        className="absolute inset-0 h-full w-full touch-pan-y cursor-crosshair"
      />

      <div
        className={`hero-bio-lockup pointer-events-none fixed bottom-[126px] left-4 right-4 z-10 select-none font-mono text-[11px] font-light leading-tight text-slate-200/92 transition-opacity duration-500 sm:bottom-auto sm:left-[50%] sm:right-auto sm:top-[64%] sm:w-[440px] sm:max-w-[440px] sm:text-[15px] ${
          isScrolled ? 'opacity-0' : 'opacity-100'
        }`}
        style={{ textShadow: '0 2px 18px rgba(0, 0, 0, 0.72)' }}
      >
        <h1 className="sr-only">Periyannan M (Periy) — AI/ML Engineer &amp; Full-Stack Portfolio</h1>
        <div className="flex w-full items-center gap-2 sm:gap-3">
          <span className="shrink-0 whitespace-nowrap font-normal text-slate-50">{PROFILE.name}</span>
          <i className="bio-connector" aria-hidden="true" />
          <span className="shrink-0 whitespace-nowrap">AI/ML + Full-Stack</span>
        </div>
        <div className="mt-2 flex w-full items-center gap-2 text-slate-300/92 sm:mt-2.5 sm:gap-3">
          <span className="shrink-0 whitespace-nowrap">experience</span>
          <i className="bio-connector" aria-hidden="true" />
          <span className="truncate whitespace-nowrap">InternCircle · Infosys · Novitech</span>
        </div>
        <div className="mt-2 flex w-full items-center gap-2 text-slate-300/92 sm:mt-2.5 sm:gap-3">
          <span className="shrink-0 whitespace-nowrap">B.Tech AI &amp; DS</span>
          <i className="bio-connector" aria-hidden="true" />
          <span className="truncate whitespace-nowrap">V. S. B. Engineering</span>
        </div>
      </div>

      <div
        className={`hero-tune-wrap fixed right-4 top-[58px] z-30 transition-all duration-500 sm:right-5 sm:top-[72px] md:right-12 md:top-[84px] ${
          isScrolled ? 'pointer-events-none translate-y-2 opacity-0' : 'opacity-100'
        }`}
      >
        <button
          type="button"
          onClick={() => setPanelOpen((prev) => !prev)}
          aria-expanded={panelOpen}
          data-cursor-label="Tune particles"
          className="frosted-dock inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[11px] font-medium text-slate-100 transition-colors hover:border-sky-300/45 hover:text-sky-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 sm:min-h-[36px] sm:gap-2 sm:px-4 sm:text-xs"
        >
          <SlidersHorizontal className="h-3.5 w-3.5 text-sky-300" />
          <span>Tune</span>
        </button>

        {panelOpen && !isScrolled && (
          <div className="hero-tune-panel absolute right-0 top-11 z-30 max-h-[65dvh] w-[min(calc(100vw-2rem),320px)] overflow-y-auto rounded-2xl border border-slate-300/18 bg-[#040a18]/94 p-4 shadow-2xl backdrop-blur-xl sm:top-12">
            <div className="flex items-center justify-between border-b border-slate-300/12 pb-3">
              <div>
                <h2 className="text-xs font-semibold text-slate-100">Particle Tuner</h2>
                <p className="font-mono text-[11px] tabular-nums text-slate-400">
                  {(renderFallback ? Math.min(2600, config.particleCount) : config.particleCount).toLocaleString()} particles
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={toggleAutoAdapt}
                  aria-pressed={autoAdapt}
                  title="Automatically adapt particle density and quality to this device"
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                    autoAdapt
                      ? 'bg-sky-400/20 text-sky-100 hover:bg-sky-400/28'
                      : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-100'
                  }`}
                >
                  <Sparkles className="h-3 w-3" />
                  Auto
                </button>
                <button
                  type="button"
                  onClick={resetAll}
                  aria-label="Reset particle tuner defaults"
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-slate-300 transition-colors hover:bg-slate-800/70 hover:text-white"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => setPanelOpen(false)}
                  aria-label="Close particle tuner"
                  className="rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-800/70 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="mt-3 space-y-2.5">
              <div className="grid grid-cols-4 gap-1 rounded-lg border border-slate-300/10 bg-[#02050d] p-1 text-[11px]">
                {(
                  [
                    { id: 'text', label: 'Text' },
                    { id: 'sphere', label: 'Orb' },
                    { id: 'wave', label: 'Wave' },
                    { id: 'image', label: 'Image…' },
                  ] as Array<{ id: ShapeMode; label: string }>
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (item.id === 'image') {
                        fileInputRef.current?.click();
                      } else {
                        setUploadError(null);
                        setMode(item.id);
                      }
                    }}
                    className={`rounded-md py-1.5 font-medium transition-colors ${
                      mode === item.id
                        ? 'bg-sky-400/20 text-sky-100'
                        : 'text-slate-400 hover:text-slate-100'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />

              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Type className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    value={inputDraft}
                    onChange={(e) => setInputDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleApplyText();
                    }}
                    maxLength={18}
                    placeholder="Morph text..."
                    aria-label="Custom particle morph text"
                    className="w-full rounded-lg border border-slate-300/14 bg-[#02050d] py-1.5 pl-8 pr-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/50 focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleApplyText}
                  className="whitespace-nowrap rounded-lg bg-sky-400/18 px-3 py-1.5 text-xs font-medium text-sky-100 transition-colors hover:bg-sky-400/28"
                >
                  Morph
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  aria-label="Upload image to morph into particles"
                  title="Upload image"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-300/14 bg-[#02050d] text-slate-300 transition-colors hover:border-sky-300/40 hover:text-sky-100"
                >
                  <ImageIcon className="h-3.5 w-3.5" />
                </button>
              </div>

              {uploadError && (
                <p role="alert" className="text-[11px] text-amber-300">
                  {uploadError}
                </p>
              )}
            </div>

            <div className="mt-4 max-h-[290px] space-y-3 overflow-y-auto pr-1">
              <TunerSlider
                label="Particles"
                display={`${(config.particleCount / 1000).toFixed(0)}k`}
                min={4000}
                max={20000}
                step={2000}
                value={config.particleCount}
                onChange={(v) => updateParam('particleCount', v)}
              />
              <TunerSlider
                label="Point size"
                display={config.pointSize.toFixed(2)}
                min={0.4}
                max={2.2}
                step={0.05}
                value={config.pointSize}
                onChange={(v) => updateParam('pointSize', v)}
              />
              <TunerSlider
                label="Depth / blur"
                display={config.depthBlur.toFixed(2)}
                min={0}
                max={1.5}
                step={0.05}
                value={config.depthBlur}
                onChange={(v) => updateParam('depthBlur', v)}
              />
              <TunerSlider
                label="Liveliness"
                display={config.liveliness.toFixed(2)}
                min={0}
                max={4}
                step={0.05}
                value={config.liveliness}
                onChange={(v) => updateParam('liveliness', v)}
              />
              <TunerSlider
                label="Home spring"
                display={config.homeSpring.toFixed(0)}
                min={4}
                max={28}
                step={1}
                value={config.homeSpring}
                onChange={(v) => updateParam('homeSpring', v)}
              />
              <TunerSlider
                label="Settle (life)"
                display={config.settleLife.toFixed(1)}
                min={0.8}
                max={5.0}
                step={0.1}
                value={config.settleLife}
                onChange={(v) => updateParam('settleLife', v)}
              />
              <TunerSlider
                label="Float drift"
                display={config.floatDrift.toFixed(2)}
                min={0}
                max={2.0}
                step={0.05}
                value={config.floatDrift}
                onChange={(v) => updateParam('floatDrift', v)}
              />
              <TunerSlider
                label="Hover ripple"
                display={config.hoverRipple.toFixed(2)}
                min={0}
                max={1.8}
                step={0.05}
                value={config.hoverRipple}
                onChange={(v) => updateParam('hoverRipple', v)}
              />
              <TunerSlider
                label="Drag emit force"
                display={config.dragEmitForce.toFixed(2)}
                min={0}
                max={3.0}
                step={0.1}
                value={config.dragEmitForce}
                onChange={(v) => updateParam('dragEmitForce', v)}
              />
              <TunerSlider
                label="Cursor radius"
                display={config.cursorRadius.toFixed(2)}
                min={0.06}
                max={0.45}
                step={0.01}
                value={config.cursorRadius}
                onChange={(v) => updateParam('cursorRadius', v)}
              />
            </div>
          </div>
        )}
      </div>

      <div
        className={`hero-bottom-bar pointer-events-none relative z-10 flex w-full flex-col items-center justify-between gap-2 px-4 pb-16 transition-all duration-500 sm:flex-row sm:gap-3 sm:px-5 md:px-12 md:pb-16 ${
          isScrolled ? 'translate-y-2 opacity-0' : 'opacity-100'
        }`}
      >
        <a
          href="#screen-perit"
          className="pointer-events-auto inline-flex items-center gap-2 text-xs font-medium tracking-[0.14em] text-slate-200 transition-colors hover:text-sky-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 sm:gap-2.5 sm:text-sm"
        >
          <ChevronDown className="chevron-bob h-4 w-4 text-sky-300" />
          <span>view project</span>
        </a>

        <p className="text-center text-[10px] tracking-[0.16em] text-slate-400/88 sm:text-xs sm:tracking-[0.2em]">
          <span className="sm:hidden">Tap · bounce <span className="mx-1.5 opacity-50">—</span> Swipe up · projects</span>
          <span className="hidden sm:inline">
            Click · bounce <span className="mx-2 opacity-50">—</span> Drag · draw <span className="mx-2 opacity-50">—</span> Double click · pop
          </span>
        </p>
      </div>
    </section>
  );
}

interface TunerSliderProps {
  label: string;
  display: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
}

function TunerSlider({ label, display, min, max, step, value, onChange }: TunerSliderProps) {
  return (
    <label className="flex flex-col gap-1">
      <div className="flex items-center justify-between text-[11px] text-slate-300">
        <span>{label}</span>
        <span className="font-mono tabular-nums text-slate-400">{display}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="cosmic-slider w-full"
      />
    </label>
  );
}
