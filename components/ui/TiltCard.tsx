'use client';
/**
 * 3D tilt on hover (+ sets --mx/--my for the holographic shimmer).
 * Pointer-fine only; disabled for reduced motion.
 */
import { ElementType, ReactNode, useEffect, useRef } from 'react';
import { gsap } from '@/lib/animations/gsap';

export default function TiltCard({ children, className = '', max = 10, as: Tag = 'div', ...rest }: { children: ReactNode; className?: string; max?: number; as?: ElementType } & Record<string, unknown>) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current!;
    if (!window.matchMedia('(pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rx = gsap.quickTo(el, 'rotateX', { duration: 0.5, ease: 'power3.out' });
    const ry = gsap.quickTo(el, 'rotateY', { duration: 0.5, ease: 'power3.out' });
    gsap.set(el, { transformPerspective: 900 });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      ry((px - 0.5) * max * 2);
      rx(-(py - 0.5) * max * 2);
      el.style.setProperty('--mx', `${px * 100}%`);
      el.style.setProperty('--my', `${py * 100}%`);
    };
    const leave = () => {
      rx(0);
      ry(0);
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    };
  }, [max]);
  return (
    <Tag ref={ref} className={`[transform-style:preserve-3d] will-change-transform ${className}`} {...rest}>
      {children}
    </Tag>
  );
}
