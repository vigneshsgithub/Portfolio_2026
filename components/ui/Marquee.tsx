'use client';
/**
 * Giant marquee band. Drifts on its own, speeds up with scroll velocity,
 * flips direction with scroll direction and skews slightly while moving fast.
 */
import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/animations/gsap';

export default function Marquee({ items, reverse = false, outline = false, className = '' }: { items: string[]; reverse?: boolean; outline?: boolean; className?: string }) {
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = track.current!;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let x = 0;
    let dir = reverse ? 1 : -1;
    let lastY = window.scrollY;
    let vel = 0;
    const half = () => el.scrollWidth / 2;
    const tick = (_t: number, dtMs: number) => {
      const y = window.scrollY;
      const dy = y - lastY;
      lastY = y;
      vel = vel * 0.9 + dy * 0.1;
      if (Math.abs(dy) > 0.5) dir = (dy > 0 ? -1 : 1) * (reverse ? -1 : 1);
      const speed = 60 + Math.min(900, Math.abs(vel) * 40); // px / s
      x += dir * speed * (dtMs / 1000);
      const w = half();
      if (w > 0) {
        if (x <= -w) x += w;
        if (x > 0) x -= w;
      }
      el.style.transform = `translate3d(${x}px,0,0) skewX(${Math.max(-8, Math.min(8, -vel * 0.4))}deg)`;
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [reverse]);

  const row = (key: string) => (
    <div key={key} className="flex shrink-0 items-center" aria-hidden={key === 'b'}>
      {items.map((t) => (
        <span key={t + key} className="flex items-center">
          <span className={`px-6 font-display text-6xl font-extrabold uppercase tracking-[-0.04em] sm:text-8xl lg:text-[9rem] ${outline ? 'text-ink/[0.13]' : 'text-paper'}`}>{t}</span>
          <span className="font-serif text-5xl italic text-ember sm:text-7xl" aria-hidden>
            ✦
          </span>
        </span>
      ))}
    </div>
  );

  return (
    <div className={`relative overflow-hidden border-y border-ink/10 py-6 sm:py-8 ${className}`}>
      <div ref={track} className="marquee-track">
        {row('a')}
        {row('b')}
      </div>
    </div>
  );
}
