'use client';
/** About — split-text heading (via SectionHeader), bio fade-up, count-up stats strip. */
import { useEffect, useRef } from 'react';
import { about, profile } from '@/data/profile';
import SectionHeader from '@/components/ui/SectionHeader';
import { countUp, fadeIn, splitReveal } from '@/lib/animations/reveal';

export default function About() {
  const bio = useRef<HTMLDivElement>(null);
  const quote = useRef<HTMLParagraphElement>(null);
  const stats = useRef<(HTMLSpanElement | null)[]>([]);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const undo = [
      splitReveal(quote.current!, { stagger: 0.012 }),
      fadeIn(bio.current!.querySelectorAll('p'), bio.current!),
      fadeIn(panel.current!, panel.current!, 40),
      ...about.stats.map((s, i) => countUp(stats.current[i]!, s.value, { prefix: s.prefix, suffix: s.suffix })),
    ];
    return () => undo.forEach((u) => u());
  }, []);

  return (
    <section id="about" aria-labelledby="about-title" className="section">
      <div className="container-x">
        <SectionHeader id="about-title" index="01" eyebrow="About" title="Builder. Lead. *AI-native.*" />
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
          <div>
            <p ref={quote} className="font-display text-2xl font-medium leading-snug text-ink sm:text-3xl lg:text-4xl [perspective:600px]">
              {about.heading}
            </p>
            <div ref={bio} className="mt-8 space-y-5 text-base leading-relaxed text-ink-muted sm:text-lg">
              {about.bio.map((p) => (
                <p key={p.slice(0, 20)}>{p}</p>
              ))}
            </div>
          </div>

          <div ref={panel} className="glass neon-border relative h-fit rounded-2xl p-6 font-mono text-sm sm:p-8">
            <div className="mb-6 flex items-center justify-between text-[11px] uppercase tracking-widest text-ink-dim">
              <span>profile.json</span>
              <span className="flex gap-1.5" aria-hidden>
                <i className="h-2 w-2 rounded-full bg-mint/70" />
                <i className="h-2 w-2 rounded-full bg-amber/80" />
                <i className="h-2 w-2 rounded-full bg-ember/80" />
              </span>
            </div>
            <dl className="space-y-3">
              {[
                ['name', profile.name],
                ['role', profile.title],
                ['base', profile.location],
                ['languages', profile.languages.join(', ')],
                ['interests', profile.interests.join(', ')],
              ].map(([k, v]) => (
                <div key={k} className="grid grid-cols-[96px_1fr] gap-3">
                  <dt className="text-amber-soft">{k}:</dt>
                  <dd className="text-ink">&quot;{v}&quot;</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <ul className="mt-16 grid grid-cols-1 divide-y divide-white/10 border-y border-white/10 sm:mt-24 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {about.stats.map((s, i) => (
            <li key={s.label} className="flex flex-col gap-2 px-2 py-8 sm:px-8 sm:py-10">
              <span ref={(el) => {
                  stats.current[i] = el;
                }} className="font-display text-5xl font-bold text-gradient sm:text-6xl">
                {s.prefix}
                {s.value}
                {s.suffix}
              </span>
              <span className="font-mono text-xs uppercase tracking-widest text-ink-muted">{s.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
