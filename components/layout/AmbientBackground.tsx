'use client';
/**
 * Ambient starfield + drifting dust shared across the whole page.
 * Deliberately Canvas2D (not WebGL): ~300 dots, one fixed canvas, capped at
 * DPR 1.5, paused when the tab is hidden, static frame for reduced motion.
 * Particles drift upward slightly faster while scrolling, continuing the
 * hero's "disintegrate upward" motion.
 */
import { useEffect, useRef } from 'react';

type Dot = { x: number; y: number; z: number; r: number; tw: number; hue: number };

export default function AmbientBackground() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d', { alpha: false })!;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    let w = 0,
      h = 0,
      raf = 0,
      lastY = window.scrollY,
      vel = 0;
    let dots: Dot[] = [];

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(320, (w * h) / 6000));
      dots = Array.from({ length: n }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        z: Math.random(),
        r: Math.random() * 1.2 + 0.2,
        tw: Math.random() * Math.PI * 2,
        hue: Math.random(),
      }));
    };

    const draw = (t: number) => {
      ctx.fillStyle = '#0A0807';
      ctx.fillRect(0, 0, w, h);
      const y = window.scrollY;
      vel = vel * 0.9 + (y - lastY) * 0.1;
      lastY = y;
      for (const d of dots) {
        if (!reduced) {
          d.y -= (0.05 + d.z * 0.25) + Math.max(0, vel) * d.z * 0.08;
          if (d.y < -4) {
            d.y = h + 4;
            d.x = Math.random() * w;
          }
        }
        const a = (0.25 + d.z * 0.6) * (0.7 + 0.3 * Math.sin(t * 0.002 + d.tw));
        ctx.fillStyle = d.hue > 0.85 ? `rgba(255,176,0,${a})` : d.hue > 0.7 ? `rgba(255,90,31,${a})` : `rgba(243,225,200,${a * 0.7})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r * (0.6 + d.z), 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const loop = (t: number) => {
      draw(t);
      raf = requestAnimationFrame(loop);
    };
    const onVis = () => {
      cancelAnimationFrame(raf);
      if (document.visibilityState === 'visible' && !reduced) raf = requestAnimationFrame(loop);
    };

    resize();
    draw(0);
    if (!reduced) raf = requestAnimationFrame(loop);
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
      <canvas ref={ref} className="h-full w-full" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_0%,rgba(255,176,0,0.12),transparent_55%),radial-gradient(ellipse_at_90%_60%,rgba(255,90,31,0.07),transparent_50%)]" />
      <div className="overlay-grid absolute inset-0 opacity-60" />
      <div className="overlay-scanlines absolute inset-0" />
      <div className="overlay-grain absolute -inset-[10%]" />
    </div>
  );
}
