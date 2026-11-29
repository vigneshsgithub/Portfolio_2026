'use client';
/**
 * Custom cursor: a glowing dot that tracks 1:1 and a ring that lags behind,
 * growing over interactive elements. Only on fine pointers with motion allowed.
 */
import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/animations/gsap';

const INTERACTIVE = 'a, button, [role="button"], input, textarea, select, [data-cursor]';

export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const d = dot.current!;
    const r = ring.current!;
    document.documentElement.classList.add('has-custom-cursor');
    gsap.set([d, r], { xPercent: -50, yPercent: -50, opacity: 0 });
    const dx = gsap.quickTo(d, 'x', { duration: 0.08 });
    const dy = gsap.quickTo(d, 'y', { duration: 0.08 });
    const rx = gsap.quickTo(r, 'x', { duration: 0.45, ease: 'power3.out' });
    const ry = gsap.quickTo(r, 'y', { duration: 0.45, ease: 'power3.out' });

    let hovering = false;
    const move = (e: PointerEvent) => {
      gsap.to([d, r], { opacity: 1, duration: 0.2, overwrite: 'auto' });
      dx(e.clientX);
      dy(e.clientY);
      rx(e.clientX);
      ry(e.clientY);
      const over = !!(e.target as Element)?.closest?.(INTERACTIVE);
      if (over !== hovering) {
        hovering = over;
        gsap.to(r, { scale: over ? 1.9 : 1, borderColor: over ? 'rgba(255,176,0,0.9)' : 'rgba(255,90,31,0.6)', duration: 0.35 });
        gsap.to(d, { scale: over ? 0.5 : 1, duration: 0.25 });
      }
    };
    const leave = () => gsap.to([d, r], { opacity: 0, duration: 0.2 });
    const down = () => gsap.to(r, { scale: hovering ? 1.5 : 0.75, duration: 0.15 });
    const up = () => gsap.to(r, { scale: hovering ? 1.9 : 1, duration: 0.3 });
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', leave);
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    return () => {
      document.documentElement.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', leave);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[100] hidden [@media(pointer:fine)]:block">
      <div ref={ring} className="fixed left-0 top-0 h-9 w-9 rounded-full border border-ember/60 opacity-0 mix-blend-screen" />
      <div
        ref={dot}
        className="fixed left-0 top-0 h-2 w-2 rounded-full bg-ember opacity-0"
        style={{ boxShadow: '0 0 12px 3px rgba(255,90,31,.8)' }}
      />
    </div>
  );
}
