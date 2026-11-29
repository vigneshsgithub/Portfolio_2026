'use client';
/** Education & certifications — credential cards flip in 3D on scroll entry. */
import { useEffect, useRef } from 'react';
import { credentials } from '@/data/profile';
import SectionHeader from '@/components/ui/SectionHeader';
import { gsap } from '@/lib/animations/gsap';

export default function Education() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>('[data-flip]');
      if (reduced) {
        gsap.set(cards, { rotateY: 0 });
        return;
      }
      gsap.fromTo(
        cards,
        { rotateY: -180 },
        {
          rotateY: 0,
          duration: 1.2,
          ease: 'power3.inOut',
          stagger: 0.14,
          scrollTrigger: { trigger: '[data-cards]', start: 'top 78%', once: true },
        },
      );
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section id="education" ref={root} aria-labelledby="education-title" className="section">
      <div className="container-x">
        <SectionHeader id="education-title" index="07" eyebrow="Education & certifications" title="Learning, *on record.*" />
        <ul data-cards className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {credentials.map((c, i) => (
            <li key={c.title} className={`[perspective:1200px] ${c.kind === 'degree' ? 'sm:col-span-2 lg:col-span-1' : ''}`}>
              <div data-flip className="relative h-full min-h-[260px] [transform-style:preserve-3d]">
                {/* Front: the credential */}
                <article className="glass neon-border absolute inset-0 flex flex-col rounded-2xl p-6 [backface-visibility:hidden]">
                  <p className="font-mono text-[11px] uppercase tracking-widest text-ember">{c.kind === 'degree' ? 'Degree' : 'Certification'}</p>
                  <h3 className="mt-4 font-display text-xl font-bold leading-tight text-ink">{c.title}</h3>
                  <p className="mt-3 text-sm text-ink-muted">{c.issuer}</p>
                  {c.detail && <p className="mt-1 text-sm text-ink-dim">{c.detail}</p>}
                  <div className="mt-auto flex items-end justify-between pt-6">
                    <span className="font-mono text-sm text-ink">{c.year}</span>
                    <span aria-hidden className="grid h-10 w-10 place-items-center rounded-full border border-ember/40 font-mono text-[10px] text-ember">
                      0{i + 1}
                    </span>
                  </div>
                </article>
                {/* Back: holographic seal (seen during the flip) */}
                <div aria-hidden className="absolute inset-0 grid place-items-center overflow-hidden rounded-2xl border border-amber/40 bg-gradient-to-br from-amber/30 via-abyss to-ember/20 [backface-visibility:hidden] [transform:rotateY(180deg)]">
                  <div className="grid h-24 w-24 place-items-center rounded-full border-2 border-dashed border-ember/60">
                    <span className="font-mono text-xs uppercase tracking-widest text-ember">Credential</span>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
