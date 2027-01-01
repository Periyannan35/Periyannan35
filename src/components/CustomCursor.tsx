import { useEffect, useRef, useState } from 'react';

interface BouncePulse {
  el: HTMLDivElement;
  progress: number;
  active: boolean;
}

export function CustomCursor() {
  const anchorRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const drawAuraRef = useRef<HTMLDivElement | null>(null);
  const pulseARef = useRef<HTMLDivElement | null>(null);
  const pulseBRef = useRef<HTMLDivElement | null>(null);

  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hoveringInteractive, setHoveringInteractive] = useState(false);
  const [drawing, setDrawing] = useState(false);
  const [label, setLabel] = useState<string | null>(null);

  const stateRef = useRef({
    x: 0,
    y: 0,
    lastX: 0,
    lastY: 0,
    speed: 0,
    visible: false,
    down: false,
    drawing: false,
    hovering: false,
    hasLabel: false,
    ringScale: 1,
    ringScaleVel: 0,
    dotScale: 1,
    dotScaleVel: 0,
    pressHold: false,
    nextPulse: 0,
  });

  useEffect(() => {
    stateRef.current.hovering = hoveringInteractive;
    stateRef.current.hasLabel = Boolean(label);
  }, [hoveringInteractive, label]);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduced) return;

    setEnabled(true);
    document.documentElement.classList.add('has-custom-cursor');

    const s = stateRef.current;
    s.x = window.innerWidth / 2;
    s.y = window.innerHeight / 2;
    s.lastX = s.x;
    s.lastY = s.y;

    const pulses: BouncePulse[] = [];
    if (pulseARef.current) pulses.push({ el: pulseARef.current, progress: 1, active: false });
    if (pulseBRef.current) pulses.push({ el: pulseBRef.current, progress: 1, active: false });

    const triggerPulse = () => {
      const list = [pulseARef.current, pulseBRef.current].filter(Boolean) as HTMLDivElement[];
      if (list.length === 0) return;
      const idx = s.nextPulse % list.length;
      s.nextPulse += 1;
      if (pulses.length < list.length) {
        pulses.length = 0;
        list.forEach((el) => pulses.push({ el, progress: 1, active: false }));
      }
      if (pulses[idx]) {
        pulses[idx].progress = 0;
        pulses[idx].active = true;
      }
    };

    const inspectTarget = (el: EventTarget | null) => {
      if (!(el instanceof Element)) {
        setLabel(null);
        setHoveringInteractive(false);
        return;
      }
      if (el.tagName === 'IFRAME' || el.closest('iframe')) {
        s.visible = false;
        setVisible(false);
        setLabel(null);
        setHoveringInteractive(false);
        return;
      }
      const labeled = el.closest('[data-cursor-label]') as HTMLElement | null;
      if (labeled && labeled.dataset.cursorLabel) {
        setLabel(labeled.dataset.cursorLabel);
        setHoveringInteractive(true);
        return;
      }
      const interactive = el.closest('a, button, [role="button"], input, textarea, select');
      setLabel(null);
      setHoveringInteractive(Boolean(interactive));
    };

    const handleMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const target = e.target;
      if (target instanceof Element && (target.tagName === 'IFRAME' || target.closest('iframe'))) {
        s.visible = false;
        setVisible(false);
        return;
      }
      const dx = e.clientX - s.x;
      const dy = e.clientY - s.y;
      s.speed = Math.min(48, Math.hypot(dx, dy));
      s.x = e.clientX;
      s.y = e.clientY;
      if (!s.visible) {
        s.visible = true;
        setVisible(true);
      }
      if (s.down && !s.drawing && Math.hypot(dx, dy) > 1.5) {
        s.drawing = true;
        setDrawing(true);
      }
      inspectTarget(e.target);
    };

    const handleDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      s.x = e.clientX;
      s.y = e.clientY;
      s.down = true;
      s.pressHold = true;
      s.drawing = false;
      setDrawing(false);
      // Unified concentric squash-and-bounce impulse on the outer circle + crisp center dot
      s.ringScale = 0.8;
      s.ringScaleVel = 0.14;
      s.dotScale = 1.32;
      s.dotScaleVel = -0.08;
      triggerPulse();
      inspectTarget(e.target);
    };

    const handleUp = () => {
      if (s.down) {
        // Gentle release bounce settling smoothly back around the center dot
        s.ringScaleVel += 0.24;
        s.dotScaleVel += 0.05;
      }
      s.down = false;
      s.pressHold = false;
      s.drawing = false;
      setDrawing(false);
    };

    const handleLeave = () => {
      s.visible = false;
      s.down = false;
      s.pressHold = false;
      s.drawing = false;
      setVisible(false);
      setDrawing(false);
    };

    let rafId = 0;
    let lastTime = performance.now();

    const animate = (now: number) => {
      const dt = Math.min(0.04, Math.max(0.004, (now - lastTime) * 0.001));
      lastTime = now;
      const step = dt * 60;

      // Single shared anchor locked directly to the main pointer coordinates — zero separation
      if (anchorRef.current) {
        anchorRef.current.style.transform = `translate3d(${s.x}px, ${s.y}px, 0)`;
      }

      // Smooth spring-bounce reaction for the outer circle (concentric around the dot)
      const velocityBoost = s.down ? Math.min(0.24, s.speed * 0.012) : Math.min(0.08, s.speed * 0.0028);
      const targetRingScale = s.hasLabel
        ? s.pressHold
          ? 0.94
          : 1.0
        : s.drawing
          ? 0.96 + velocityBoost
          : s.pressHold
            ? 0.82
            : s.hovering
              ? 1.24 + velocityBoost * 0.4
              : 1.0 + velocityBoost * 0.5;

      const stiffness = s.pressHold ? 0.24 : 0.16;
      const damping = s.pressHold ? 0.72 : 0.68;
      s.ringScaleVel += (targetRingScale - s.ringScale) * stiffness * step;
      s.ringScaleVel *= Math.pow(damping, step);
      s.ringScale += s.ringScaleVel * step;

      // Center main cursor dot crisp micro-response
      const targetDotScale = s.down ? 1.22 : s.hovering ? 0.92 : 1.0;
      s.dotScaleVel += (targetDotScale - s.dotScale) * 0.28 * step;
      s.dotScaleVel *= Math.pow(0.7, step);
      s.dotScale += s.dotScaleVel * step;

      s.speed *= Math.pow(0.8, step);

      if (ringRef.current) {
        ringRef.current.style.transform = `translate(-50%, -50%) scale(${s.ringScale.toFixed(4)})`;
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate(-50%, -50%) scale(${s.dotScale.toFixed(4)})`;
      }
      if (drawAuraRef.current) {
        const auraScale = 1 + velocityBoost * 1.1;
        drawAuraRef.current.style.transform = `translate(-50%, -50%) scale(${auraScale.toFixed(4)})`;
      }

      // Concentric expanding bounce pulse rings centered squarely on the dot
      const pulseRefs = [pulseARef.current, pulseBRef.current];
      for (let i = 0; i < pulses.length; i += 1) {
        const p = pulses[i];
        const el = pulseRefs[i];
        if (!el) continue;
        if (!p.active) {
          el.style.opacity = '0';
          continue;
        }
        p.progress += dt * 1.9;
        if (p.progress >= 1) {
          p.active = false;
          el.style.opacity = '0';
          continue;
        }
        const ease = 1 - Math.pow(1 - p.progress, 3);
        const scale = 0.85 + ease * 1.55;
        const opacity = (1 - p.progress) * (1 - p.progress) * 0.72;
        el.style.transform = `translate(-50%, -50%) scale(${scale.toFixed(4)})`;
        el.style.opacity = opacity.toFixed(3);
      }

      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);
    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerdown', handleDown, { passive: true });
    window.addEventListener('pointerup', handleUp, { passive: true });
    window.addEventListener('pointercancel', handleUp, { passive: true });
    document.addEventListener('pointerleave', handleLeave);

    return () => {
      document.documentElement.classList.remove('has-custom-cursor');
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerdown', handleDown);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
      document.removeEventListener('pointerleave', handleLeave);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[90]">
      {/* Unified anchor keeping the main center dot, outer circle, bounce pulses, and draw ring locked together */}
      <div
        ref={anchorRef}
        className={`fixed left-0 top-0 transition-opacity duration-150 ${visible ? 'opacity-100' : 'opacity-0'}`}
      >
        {/* Concentric click/bounce pulse rings */}
        <div
          ref={pulseARef}
          className="absolute left-0 top-0 h-9 w-9 rounded-full border border-sky-300/80 opacity-0 will-change-transform"
        />
        <div
          ref={pulseBRef}
          className="absolute left-0 top-0 h-9 w-9 rounded-full border border-cyan-200/70 opacity-0 will-change-transform"
        />

        {/* Soft concentric glow when dragging / drawing */}
        <div
          ref={drawAuraRef}
          className={`absolute left-0 top-0 h-14 w-14 rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.28)_0%,rgba(56,189,248,0.08)_48%,transparent_72%)] transition-opacity duration-150 will-change-transform ${
            drawing && !label ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Spring-animated outer circle / morphing contextual pill centered on the exact dot */}
        <div
          ref={ringRef}
          className={`absolute left-0 top-0 flex items-center justify-center rounded-full border will-change-transform transition-[width,height,background-color,border-color,box-shadow,padding] duration-150 ease-out ${
            label
              ? 'h-8 w-auto border-sky-200/55 bg-[#071630]/88 px-3.5 shadow-[0_0_24px_rgba(56,189,248,0.34)] backdrop-blur-md'
              : drawing
                ? 'h-10 w-10 border-sky-200/95 bg-sky-400/14 shadow-[0_0_22px_rgba(56,189,248,0.55),inset_0_0_12px_rgba(125,211,252,0.25)]'
                : hoveringInteractive
                  ? 'h-10 w-10 border-sky-300/75 bg-sky-400/12 shadow-[0_0_18px_rgba(56,189,248,0.3)]'
                  : 'h-9 w-9 border-sky-100/52 bg-sky-300/[0.03] shadow-[0_0_14px_rgba(56,189,248,0.16)]'
          }`}
        >
          {label && (
            <span className="whitespace-nowrap font-mono text-[11px] font-medium tracking-tight text-sky-50">
              {label}
            </span>
          )}
        </div>

        {/* Main cursor center point — locked at exact (0, 0) pointer hotspot */}
        <div
          ref={dotRef}
          className={`absolute left-0 top-0 rounded-full transition-[width,height,opacity,background-color,box-shadow] duration-150 will-change-transform ${
            label
              ? 'h-1.5 w-1.5 opacity-0'
              : drawing
                ? 'h-2 w-2 bg-white opacity-100 shadow-[0_0_14px_rgba(186,230,253,1),0_0_4px_rgba(255,255,255,1)]'
                : 'h-1.5 w-1.5 bg-sky-50 opacity-100 shadow-[0_0_10px_rgba(125,211,252,0.95)]'
          }`}
        />
      </div>
    </div>
  );
}
