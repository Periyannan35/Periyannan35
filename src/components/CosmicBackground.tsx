import { useEffect, useRef } from 'react';

interface DotStar {
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseRadius: number;
  glowPhase: number;
  glowFreq: number;
  glowPeak: number;
  nextFlareAt: number;
  flareStrength: number;
  hue: 'white' | 'ice' | 'blue' | 'cyan';
}

const RGB_MAP: Record<DotStar['hue'], string> = {
  white: '248, 250, 252',
  ice: '186, 230, 253',
  blue: '96, 165, 250',
  cyan: '56, 189, 248',
};

export function CosmicBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let stars: DotStar[] = [];
    let rafId = 0;
    let lastTime = performance.now();

    const pointer = {
      x: -9999,
      y: -9999,
      active: false,
      radius: 175,
    };

    const ripples: Array<{ x: number; y: number; r: number; maxR: number; alpha: number }> = [];

    const buildStars = () => {
      const count = Math.min(68, Math.max(36, Math.floor((width * height) / 22000)));
      const now = performance.now();
      const hues: DotStar['hue'][] = ['white', 'ice', 'blue', 'cyan'];

      stars = Array.from({ length: count }, (_, idx) => {
        const hx = Math.random() * width;
        const hy = Math.random() * height;
        const big = Math.random() > 0.85;
        return {
          homeX: hx,
          homeY: hy,
          x: hx,
          y: hy,
          vx: 0,
          vy: 0,
          baseRadius: big ? 1.45 + Math.random() * 0.8 : 0.7 + Math.random() * 0.65,
          glowPhase: Math.random() * Math.PI * 2,
          glowFreq: 0.55 + Math.random() * 1.45,
          glowPeak: big ? 0.68 : 0.34 + Math.random() * 0.28,
          nextFlareAt: now + 1500 + Math.random() * 7500,
          flareStrength: 0,
          hue: hues[idx % hues.length],
        };
      });
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nw = window.innerWidth;
      const nh = window.innerHeight;
      if (nw === width && nh === height) return;
      width = nw;
      height = nh;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildStars();
    };

    const handlePointerMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    const handlePointerDown = (e: PointerEvent) => {
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        r: 10,
        maxR: 260,
        alpha: 0.85,
      });
      if (ripples.length > 6) ripples.shift();

      if (!prefersReducedMotion) {
        for (let i = 0; i < stars.length; i += 1) {
          const s = stars[i];
          const dx = s.x - e.clientX;
          const dy = s.y - e.clientY;
          const dist = Math.hypot(dx, dy);
          if (dist < 170 && dist > 0.1) {
            const u = 1 - dist / 170;
            const smooth = u * u * (3 - 2 * u);
            const push = smooth * 2.15;
            s.vx += (dx / dist) * push;
            s.vy += (dy / dist) * push;
            s.flareStrength = Math.max(s.flareStrength, smooth * 0.72);
          }
        }
      }
    };

    const buildGlowSprite = (rgb: string) => {
      const size = 64;
      const off = document.createElement('canvas');
      off.width = size;
      off.height = size;
      const octx = off.getContext('2d');
      if (!octx) return off;
      const half = size / 2;
      const grad = octx.createRadialGradient(half, half, 0, half, half, half);
      grad.addColorStop(0, `rgba(${rgb}, 0.62)`);
      grad.addColorStop(0.35, `rgba(${rgb}, 0.19)`);
      grad.addColorStop(1, `rgba(${rgb}, 0)`);
      octx.fillStyle = grad;
      octx.fillRect(0, 0, size, size);
      return off;
    };

    const glowSprites: Record<DotStar['hue'], HTMLCanvasElement> = {
      white: buildGlowSprite(RGB_MAP.white),
      ice: buildGlowSprite(RGB_MAP.ice),
      blue: buildGlowSprite(RGB_MAP.blue),
      cyan: buildGlowSprite(RGB_MAP.cyan),
    };

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.004, (now - lastTime) * 0.001));
      lastTime = now;
      const t = now * 0.001;

      ctx.clearRect(0, 0, width, height);

      // Track stars currently near cursor for delicate glowing constellation threads
      const nearCursor: DotStar[] = [];

      // Update star positions, random glowing flares, and cursor physics
      for (let i = 0; i < stars.length; i += 1) {
        const s = stars[i];

        if (!prefersReducedMotion) {
          // Random organic flare burst
          if (now >= s.nextFlareAt) {
            s.flareStrength = 0.85 + Math.random() * 0.45;
            s.nextFlareAt = now + 2200 + Math.random() * 6800;
          }
          s.flareStrength *= 0.968;

          // Subtle ambient drift around home anchor
          const targetX = s.homeX + Math.cos(t * 0.42 + s.glowPhase) * 6;
          const targetY = s.homeY + Math.sin(t * 0.36 + s.glowPhase * 1.2) * 6;

          // Cushioned elastic spring return
          s.vx += (targetX - s.x) * 0.055;
          s.vy += (targetY - s.y) * 0.055;

          // Direct cursor magnetic repel + glow reaction
          let cursorHeat = 0;
          if (pointer.active) {
            const dx = s.x - pointer.x;
            const dy = s.y - pointer.y;
            const dist = Math.hypot(dx, dy);
            if (dist < pointer.radius && dist > 0.1) {
              cursorHeat = 1 - dist / pointer.radius;
              const smoothHeat = cursorHeat * cursorHeat * (3 - 2 * cursorHeat);
              const push = smoothHeat * 0.72;
              s.vx += (dx / dist) * push;
              s.vy += (dy / dist) * push;
              s.flareStrength = Math.max(s.flareStrength, smoothHeat * 0.85);
              nearCursor.push(s);
            }
          }

          s.vx *= 0.89;
          s.vy *= 0.89;
          s.x += s.vx * (dt * 60);
          s.y += s.vy * (dt * 60);
        }
      }

      // Draw soft glowing constellation links between stars reacting to cursor
      if (nearCursor.length > 1) {
        ctx.lineWidth = 0.75;
        const maxLink = 115;
        for (let i = 0; i < nearCursor.length; i += 1) {
          const a = nearCursor[i];
          for (let j = i + 1; j < nearCursor.length; j += 1) {
            const b = nearCursor[j];
            const dx = a.x - b.x;
            const dy = a.y - b.y;
            if (Math.abs(dx) > maxLink || Math.abs(dy) > maxLink) continue;
            const d = Math.hypot(dx, dy);
            if (d < maxLink) {
              const linkAlpha = (1 - d / maxLink) * 0.34;
              ctx.strokeStyle = `rgba(125, 211, 252, ${linkAlpha})`;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.stroke();
            }
          }
        }
      }

      // Draw expanding click shockwave rings
      for (let i = ripples.length - 1; i >= 0; i -= 1) {
        const rip = ripples[i];
        rip.r += (rip.maxR - rip.r) * 0.08 + 2.2;
        rip.alpha *= 0.94;
        if (rip.r >= rip.maxR || rip.alpha < 0.02) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(125, 211, 252, ${rip.alpha * 0.35})`;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(rip.x, rip.y, rip.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Render glowing dot stars using cached offscreen sprites (zero per-frame gradient allocations)
      for (let i = 0; i < stars.length; i += 1) {
        const s = stars[i];
        const twinkle = prefersReducedMotion
          ? 0.85
          : 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(t * s.glowFreq + s.glowPhase), 1.6);
        const alpha = Math.min(0.92, s.glowPeak * twinkle + s.flareStrength * 0.48);
        const r = s.baseRadius * (1 + s.flareStrength * 0.55);

        const haloR = r * (4.0 + s.flareStrength * 2.8);
        ctx.globalAlpha = alpha;
        ctx.drawImage(glowSprites[s.hue], s.x - haloR, s.y - haloR, haloR * 2, haloR * 2);
        ctx.globalAlpha = 1;

        ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, alpha)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, r * 0.85, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const loop = (now: number) => {
      if (document.visibilityState === 'visible') {
        drawFrame(now);
      }
      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    resize();
    drawFrame(performance.now());
    if (!prefersReducedMotion) {
      rafId = window.requestAnimationFrame(loop);
    }

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    document.addEventListener('pointerleave', handlePointerLeave);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#02040a]"
    >
      {/* Animated deep navy blue <-> vanta black universe breathing loop */}
      <div
        className="cosmic-navy-loop absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 100% 85% at 24% 18%, #10326e 0%, #07193c 42%, #02040a 86%), radial-gradient(ellipse 80% 65% at 80% 78%, #0d2859 0%, #030a18 56%, #010104 100%)',
        }}
      />

      {/* Secondary soft cosmic nebula glow */}
      <div
        className="cosmic-nebula-loop absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 68% 24%, rgba(56, 130, 246, 0.30) 0%, rgba(16, 44, 102, 0.14) 38%, transparent 70%), radial-gradient(circle at 26% 80%, rgba(56, 189, 248, 0.18) 0%, transparent 55%)',
        }}
      />

      {/* Interactive randomly glowing dot stars reacting to cursor */}
      <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" />
    </div>
  );
}
