'use client';
/**
 * Experience — a glowing vertical line draws itself with scroll
 * (SVG stroke-dashoffset, scrubbed) and role cards slide in from alternating
 * sides with a short glitch flicker.
 */
import { useEffect, useRef } from 'react';
import { experience } from '@/data/profile';
import SectionHeader from '@/components/ui/SectionHeader';
import { gsap } from '@/lib/animations/gsap';

export default function Experience() {
  const root = useRef<HTMLElement>(null);
  const path = useRef<SVGPathElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      // pathLength="1" on the <path> normalises the dash maths regardless of size.
      gsap.set(path.current, { strokeDasharray: 1, strokeDashoffset: reduced ? 0 : 1 });
      if (!reduced) {
        gsap.to(path.current, {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: { trigger: '[data-timeline]', start: 'top 70%', end: 'bottom 60%', scrub: 0.6 },
        });
        gsap.to('[data-spark]', {
          top: '100%',
          ease: 'none',
          scrollTrigger: { trigger: '[data-timeline]', start: 'top 70%', end: 'bottom 60%', scrub: 0.6 },
        });
      }
      gsap.utils.toArray<HTMLElement>('[data-role]').forEach((card, i) => {
        const fromLeft = i % 2 === 0 && window.innerWidth >= 768;
        if (reduced) {
          gsap.from(card, { opacity: 0, duration: 0.5, scrollTrigger: { trigger: card, start: 'top 85%', once: true } });
          return;
        }
        gsap
          .timeline({ scrollTrigger: { trigger: card, start: 'top 82%', once: true } })
          .from(card, { x: fromLeft ? -120 : 120, opacity: 0, duration: 0.9, ease: 'power4.out' })
          // glitch flicker: a few stepped opacity/skew jumps
          .to(card, { keyframes: [{ opacity: 0.3, skewX: 8, duration: 0.05 }, { opacity: 1, skewX: -4, duration: 0.05 }, { opacity: 0.5, skewX: 0, duration: 0.04 }, { opacity: 1, duration: 0.06 }] }, '-=0.35')
          .from(card.querySelectorAll('li'), { opacity: 0, x: 12, stagger: 0.05, duration: 0.4 }, '-=0.2');
        gsap.from(card.parentElement!.querySelector('[data-node]'), {
          scale: 0,
          duration: 0.5,
          ease: 'back.out(3)',
          scrollTrigger: { trigger: card, start: 'top 80%', once: true },
        });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section id="experience" ref={root} aria-labelledby="experience-title" className="section overflow-x-clip">
      <div className="container-x">
        <SectionHeader id="experience-title" index="02" eyebrow="Experience" title="From intern to *delivery lead.*" />

        <div data-timeline className="relative">
          {/* The self-drawing line */}
          <svg aria-hidden className="absolute left-3 top-0 h-full w-4 -translate-x-1/2 overflow-visible md:left-1/2" preserveAspectRatio="none" viewBox="0 0 4 100">
            <line x1="2" y1="0" x2="2" y2="100" stroke="rgba(255,255,255,.08)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            <path ref={path} d="M2 0 L2 100" pathLength={1} stroke="url(#tl-grad)" strokeWidth="0.6" fill="none" style={{ filter: 'drop-shadow(0 0 4px #FF5A1F)' }} />
            <defs>
              <linearGradient id="tl-grad" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="100">
                <stop offset="0%" stopColor="#FF5A1F" />
                <stop offset="60%" stopColor="#FFB000" />
                <stop offset="100%" stopColor="#3DF5C8" />
              </linearGradient>
            </defs>
          </svg>
          <span data-spark aria-hidden className="absolute left-3 top-0 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_16px_4px_rgba(255,90,31,.9)] md:left-1/2" />

          <ol className="space-y-16 sm:space-y-24">
            {experience.map((r, i) => (
              <li key={r.title} className="relative grid md:grid-cols-2 md:gap-16">
                <span data-node aria-hidden className="absolute left-3 top-8 h-4 w-4 -translate-x-1/2 rounded-full border-2 border-ember bg-void shadow-neon md:left-1/2" />
                <article
                  data-role
                  className={`glass neon-border relative ml-10 rounded-2xl p-6 sm:p-8 md:ml-0 ${i % 2 ? 'md:col-start-2' : 'md:col-start-1'}`}
                >
                  <header className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <p className="font-mono text-xs uppercase tracking-widest text-ember">{r.period}</p>
                      <h3 className="mt-2 font-display text-2xl font-bold text-ink sm:text-3xl">
                        {r.title}
                      </h3>
                      <p className="mt-1 text-ink-muted">
                        {r.company} <span className="text-ink-dim">·</span> {r.sector} <span className="text-ink-dim">·</span> {r.location}
                      </p>
                    </div>
                  </header>
                  <p className="mb-5 text-ink">{r.summary}</p>
                  <ul className="space-y-2.5 text-sm text-ink-muted sm:text-[15px]">
                    {r.points.map((p) => (
                      <li key={p} className="flex gap-3">
                        <span aria-hidden className="mt-2 h-1 w-3 shrink-0 bg-ember/70" />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
