'use client';
/**
 * Section header with the global "section-transition wipe": a neon bar sweeps
 * across, revealing the eyebrow + title, whose characters then rise in
 * (split-text). Every section uses this, so transitions feel consistent.
 */
import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/animations/gsap';
import { splitReveal } from '@/lib/animations/reveal';

export default function SectionHeader({
  id,
  index,
  eyebrow,
  title,
  intro,
  align = 'left',
}: {
  id?: string;
  index: string;
  eyebrow: string;
  title: string;
  intro?: string;
  align?: 'left' | 'center';
}) {
  const root = useRef<HTMLDivElement>(null);
  // "Title *accent*" → plain part split-reveals, accent renders in italic serif ember.
  const m = title.match(/^(.*?)\s*\*(.+)\*\s*$/);
  const plain = m ? m[1] : title;
  const accent = m ? m[2] : null;
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = root.current!;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const undoSplit = splitReveal(titleRef.current!, { start: 'top 88%' });
    if (reduced) return undoSplit;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
      tl.fromTo('[data-wipe]', { scaleX: 0, transformOrigin: 'left' }, { scaleX: 1, duration: 0.6, ease: 'expo.inOut' })
        .to('[data-wipe]', { scaleX: 0, transformOrigin: 'right', duration: 0.6, ease: 'expo.inOut' })
        .fromTo('[data-eyebrow]', { opacity: 0, x: -12 }, { opacity: 1, x: 0, duration: 0.5 }, 0.45)
        .fromTo('.accent', { opacity: 0, x: 30, filter: 'blur(8px)' }, { opacity: 1, x: 0, filter: 'blur(0px)', duration: 0.9, ease: 'power3.out' }, 0.75);
      if (el.querySelector('[data-intro]')) tl.fromTo('[data-intro]', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.7 }, 0.7);
    }, el);
    return () => {
      undoSplit();
      ctx.revert();
    };
  }, []);

  return (
    <div ref={root} className={`relative mb-14 sm:mb-20 ${align === 'center' ? 'text-center' : ''}`}>
      <div data-wipe aria-hidden className="absolute -inset-x-2 top-0 z-10 h-full origin-left scale-x-0 bg-ember" />
      <p data-eyebrow className={`eyebrow mb-4 flex items-center gap-3 ${align === 'center' ? 'justify-center' : ''}`}>
        <span className="text-ink-dim">Ch.{index}</span>
        <span className="h-px w-10 bg-ember/60" aria-hidden />
        {eyebrow}
      </p>
      <h2 id={id} className="h-section">
        <span ref={titleRef} className="inline-block [perspective:600px]">
          {plain}
        </span>{' '}
        {accent && <span className="accent">{accent}</span>}
      </h2>
      {intro && (
        <p data-intro className={`mt-6 max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg ${align === 'center' ? 'mx-auto' : ''}`}>
          {intro}
        </p>
      )}
    </div>
  );
}
