import { useEffect, useRef } from 'react';

interface FluidPuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  life: number;
  maxLife: number;
  hue: 'cyan' | 'blue' | 'indigo' | 'ice';
}

interface LiquidRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

interface DrawPoint {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  isBreak?: boolean;
}

const HUE_RGB: Record<FluidPuff['hue'], string> = {
  ice: '186, 230, 253',
  cyan: '56, 189, 248',
  blue: '59, 130, 246',
  indigo: '99, 102, 241',
};

export function LiquidFluidOverlay() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = 0;
    let hueIndex = 0;
    const hues: FluidPuff['hue'][] = ['cyan', 'blue', 'ice', 'indigo'];

    const puffs: FluidPuff[] = [];
    const ripples: LiquidRipple[] = [];
    const drawTrail: DrawPoint[] = [];

    // Tightly synced aura centered on the real cursor dot
    const cursor = {
      x: window.innerWidth * 0.5,
      y: window.innerHeight * 0.5,
      smoothX: window.innerWidth * 0.5,
      smoothY: window.innerHeight * 0.5,
      active: false,
      down: false,
      lastSpawnX: -999,
      lastSpawnY: -999,
    };

    const resize = () => {
      const nw = window.innerWidth;
      const nh = window.innerHeight;
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      if (nw === width && nh === height && nextDpr === dpr) return;
      width = nw;
      height = nh;
      dpr = nextDpr;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawnPuff = (x: number, y: number, vx: number, vy: number, speed: number) => {
      const hue = hues[hueIndex % hues.length];
      hueIndex += 1;
      puffs.push({
        x,
        y,
        vx: vx * 0.1 + (Math.random() - 0.5) * 8,
        vy: vy * 0.1 + (Math.random() - 0.5) * 8,
        radius: Math.min(88, 28 + speed * 1.15),
        life: 0,
        maxLife: 0.62 + Math.random() * 0.34,
        hue,
      });
      if (puffs.length > 64) puffs.shift();
    };

    const handleMove = (e: PointerEvent) => {
      const dx = e.clientX - cursor.x;
      const dy = e.clientY - cursor.y;
      cursor.x = e.clientX;
      cursor.y = e.clientY;
      cursor.active = true;

      if (cursor.down) {
        drawTrail.push({
          x: e.clientX,
          y: e.clientY,
          life: 0,
          maxLife: 0.68,
        });
        if (drawTrail.length > 140) drawTrail.shift();
      }

      const dist = Math.hypot(e.clientX - cursor.lastSpawnX, e.clientY - cursor.lastSpawnY);
      const speed = Math.hypot(dx, dy);
      if (dist > 14) {
        spawnPuff(e.clientX, e.clientY, dx * 4.5, dy * 4.5, speed);
        cursor.lastSpawnX = e.clientX;
        cursor.lastSpawnY = e.clientY;
      }
    };

    const handleDown = (e: PointerEvent) => {
      cursor.x = e.clientX;
      cursor.y = e.clientY;
      cursor.smoothX = e.clientX;
      cursor.smoothY = e.clientY;
      cursor.active = true;
      // Avoid leaving draw lines behind while users swipe vertically on phones
      cursor.down = e.pointerType !== 'touch';

      // Start fresh stroke right from exact center dot position
      const target = e.target as Element | null;
      const isControl = Boolean(target?.closest('button, a, input, textarea, select, [role="button"]'));
      if (!isControl && cursor.down) {
        drawTrail.push({ x: e.clientX, y: e.clientY, life: 0, maxLife: 0.68, isBreak: true });
      }

      ripples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 10,
        maxRadius: 128 + Math.random() * 28,
        alpha: 0.52,
      });
      if (ripples.length > 6) ripples.shift();

      for (let i = 0; i < 6; i += 1) {
        const ang = (Math.PI * 2 * i) / 6 + Math.random() * 0.25;
        const mag = 48 + Math.random() * 34;
        spawnPuff(e.clientX, e.clientY, Math.cos(ang) * mag, Math.sin(ang) * mag, 14);
      }
    };

    const handleUp = () => {
      cursor.down = false;
      if (drawTrail.length > 0 && !drawTrail[drawTrail.length - 1].isBreak) {
        drawTrail.push({ x: cursor.x, y: cursor.y, life: 0, maxLife: 0.01, isBreak: true });
      }
    };

    const handleLeave = () => {
      cursor.active = false;
      cursor.down = false;
    };

    const buildPuffSprite = (rgb: string) => {
      const size = 128;
      const off = document.createElement('canvas');
      off.width = size;
      off.height = size;
      const octx = off.getContext('2d');
      if (!octx) return off;
      const half = size / 2;
      const grad = octx.createRadialGradient(half, half, 0, half, half, half);
      grad.addColorStop(0, `rgba(${rgb}, 1)`);
      grad.addColorStop(0.45, `rgba(${rgb}, 0.34)`);
      grad.addColorStop(1, `rgba(${rgb}, 0)`);
      octx.fillStyle = grad;
      octx.fillRect(0, 0, size, size);
      return off;
    };

    const puffSprites: Record<FluidPuff['hue'], HTMLCanvasElement> = {
      ice: buildPuffSprite(HUE_RGB.ice),
      cyan: buildPuffSprite(HUE_RGB.cyan),
      blue: buildPuffSprite(HUE_RGB.blue),
      indigo: buildPuffSprite(HUE_RGB.indigo),
    };

    let lastTime = performance.now();
    const render = (now: number) => {
      const dt = Math.min(0.045, Math.max(0.005, (now - lastTime) * 0.001));
      lastTime = now;

      if (document.visibilityState === 'visible') {
        // Closely hug the center cursor dot so glow never drifts off-center
        cursor.smoothX += (cursor.x - cursor.smoothX) * 0.44;
        cursor.smoothY += (cursor.y - cursor.smoothY) * 0.44;

        ctx.clearRect(0, 0, width, height);
        ctx.save();
        ctx.globalCompositeOperation = 'screen';

        // Ambient liquid aura centered closely on the cursor dot
        if (cursor.active) {
          const auraR = cursor.down ? 175 : 145;
          const aura = ctx.createRadialGradient(
            cursor.smoothX,
            cursor.smoothY,
            0,
            cursor.smoothX,
            cursor.smoothY,
            auraR
          );
          aura.addColorStop(0, cursor.down ? 'rgba(56, 189, 248, 0.24)' : 'rgba(56, 189, 248, 0.14)');
          aura.addColorStop(0.4, 'rgba(37, 99, 235, 0.09)');
          aura.addColorStop(0.74, 'rgba(30, 58, 138, 0.03)');
          aura.addColorStop(1, 'rgba(2, 6, 20, 0)');
          ctx.fillStyle = aura;
          ctx.beginPath();
          ctx.arc(cursor.smoothX, cursor.smoothY, auraR, 0, Math.PI * 2);
          ctx.fill();
        }

        // Flowing liquid swirl puffs using cached offscreen sprites
        for (let i = puffs.length - 1; i >= 0; i -= 1) {
          const p = puffs[i];
          p.life += dt;
          if (p.life >= p.maxLife) {
            puffs.splice(i, 1);
            continue;
          }
          const t = p.life / p.maxLife;
          const easeOut = 1 - t;
          p.vx *= 0.93;
          p.vy *= 0.93;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          const r = p.radius * (0.64 + t * 0.62);
          ctx.globalAlpha = easeOut * easeOut * 0.22;
          ctx.drawImage(puffSprites[p.hue], p.x - r, p.y - r, r * 2, r * 2);
        }
        ctx.globalAlpha = 1;

        // Direct tapered luminous draw ribbon originating squarely at the center cursor dot
        for (let i = drawTrail.length - 1; i >= 0; i -= 1) {
          drawTrail[i].life += dt;
          if (drawTrail[i].life >= drawTrail[i].maxLife) {
            drawTrail.splice(i, 1);
          }
        }
        if (drawTrail.length > 1) {
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          for (let i = 1; i < drawTrail.length; i += 1) {
            const prev = drawTrail[i - 1];
            const curr = drawTrail[i];
            if (prev.isBreak || curr.isBreak) continue;
            const fade = Math.max(0, 1 - curr.life / curr.maxLife);
            const alpha = fade * fade * 0.68;
            ctx.strokeStyle = `rgba(125, 211, 252, ${alpha})`;
            ctx.lineWidth = 1.4 + fade * 2.8;
            ctx.beginPath();
            ctx.moveTo(prev.x, prev.y);
            ctx.lineTo(curr.x, curr.y);
            ctx.stroke();

            ctx.strokeStyle = `rgba(224, 242, 254, ${alpha * 0.85})`;
            ctx.lineWidth = 0.65 + fade * 1.1;
            ctx.beginPath();
            ctx.moveTo(prev.x, prev.y);
            ctx.lineTo(curr.x, curr.y);
            ctx.stroke();
          }
        }

        // Expanding concentric liquid click ripples centered on click coordinate
        for (let i = ripples.length - 1; i >= 0; i -= 1) {
          const rip = ripples[i];
          rip.radius += (rip.maxRadius - rip.radius) * 0.1 + 1.4;
          rip.alpha *= 0.935;
          if (rip.radius >= rip.maxRadius || rip.alpha < 0.015) {
            ripples.splice(i, 1);
            continue;
          }
          ctx.strokeStyle = `rgba(125, 211, 252, ${rip.alpha * 0.44})`;
          ctx.lineWidth = 1.35;
          ctx.beginPath();
          ctx.arc(rip.x, rip.y, rip.radius, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = `rgba(186, 230, 253, ${rip.alpha * 0.2})`;
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.arc(rip.x, rip.y, Math.max(2, rip.radius * 0.78), 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.restore();
      }

      rafId = window.requestAnimationFrame(render);
    };

    resize();
    rafId = window.requestAnimationFrame(render);

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerdown', handleDown, { passive: true });
    window.addEventListener('pointerup', handleUp, { passive: true });
    window.addEventListener('pointercancel', handleUp, { passive: true });
    document.addEventListener('pointerleave', handleLeave);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerdown', handleDown);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
      document.removeEventListener('pointerleave', handleLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[5] h-full w-full"
    />
  );
}
