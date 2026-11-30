'use client';
/**
 * BeeHub case study — pinned horizontal scroll (desktop ≥ 768px).
 * One panel per module; each has a floating CSS-3D glass dashboard mockup
 * that rotates as its panel travels across the viewport (GSAP
 * containerAnimation). On mobile / reduced motion it becomes a vertical
 * stack with a gentle tilt-in instead.
 *
 * The mockups are deliberately abstract (bars, rows, nodes) — no invented
 * numbers or screenshots of the real product.
 */
import { useEffect, useRef } from 'react';
import { beehub } from '@/data/profile';
import { gsap } from '@/lib/animations/gsap';

type ModKey = 'Onboarding' | 'Employee Mgmt' | 'Attendance' | 'Leave' | 'Payroll Integration' | 'Reporting';

function Mockup({ name }: { name: ModKey }) {
  const bar = 'rounded bg-white/10';
  switch (name) {
    case 'Onboarding':
      return (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex flex-1 items-center gap-2">
                <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border text-[10px] ${i < 2 ? 'border-ember bg-ember/20 text-ember' : 'border-white/20 text-ink-dim'}`}>{i + 1}</span>
                {i < 3 && <span className={`h-px flex-1 ${i < 1 ? 'bg-ember' : 'bg-white/15'}`} />}
              </div>
            ))}
          </div>
          {[0, 1, 2].map((i) => (
            <div key={i} className="space-y-1.5">
              <div className={`${bar} h-2 w-20`} />
              <div className={`h-8 rounded-md border ${i === 1 ? 'border-mint/60' : 'border-white/10'} bg-white/[0.03]`} />
              {i === 1 && <div className="h-1.5 w-28 rounded bg-mint/50" />}
            </div>
          ))}
          <div className="ml-auto h-8 w-24 rounded-full bg-ember/80" />
        </div>
      );
    case 'Employee Mgmt':
      return (
        <div className="space-y-2">
          <div className="mb-3 flex gap-2">
            <div className="h-8 flex-1 rounded-md border border-white/10 bg-white/[0.03]" />
            <div className="h-8 w-20 rounded-md bg-amber/60" />
          </div>
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className={`flex items-center gap-3 rounded-md px-2 py-2 ${i === 1 ? 'bg-ember/10 ring-1 ring-ember/40' : 'bg-white/[0.02]'}`}>
              <span className="h-7 w-7 rounded-full bg-gradient-to-br from-ember/60 to-amber/60" />
              <div className={`${bar} h-2 w-24`} />
              <div className={`${bar} ml-auto h-2 w-12`} />
              <span className="h-4 w-10 rounded-full bg-ember/30" />
            </div>
          ))}
        </div>
      );
    case 'Attendance':
      return (
        <div>
          <div className="mb-3 flex justify-between">
            <div className={`${bar} h-2.5 w-24`} />
            <div className="flex gap-1">
              <span className="h-5 w-5 rounded bg-white/10" />
              <span className="h-5 w-5 rounded bg-white/10" />
            </div>
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: 35 }).map((_, i) => (
              <span
                key={i}
                className={`aspect-square rounded ${[5, 6, 12, 13, 19, 20, 26, 27, 33, 34].includes(i) ? 'bg-white/[0.03]' : i === 16 ? 'bg-mint/60' : i % 9 === 3 ? 'bg-amber/50' : 'bg-ember/35'}`}
              />
            ))}
          </div>
        </div>
      );
    case 'Leave':
      return (
        <div className="space-y-4">
          {[78, 45, 60].map((w, i) => (
            <div key={i} className="space-y-1.5">
              <div className="flex justify-between">
                <div className={`${bar} h-2 w-16`} />
                <div className={`${bar} h-2 w-8`} />
              </div>
              <div className="h-2 rounded-full bg-white/5">
                <div className={`h-full rounded-full ${i === 0 ? 'bg-ember' : i === 1 ? 'bg-amber' : 'bg-mint/80'}`} style={{ width: `${w}%` }} />
              </div>
            </div>
          ))}
          <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3">
            <div className={`${bar} mb-2 h-2 w-28`} />
            <div className={`${bar} mb-3 h-2 w-40`} />
            <div className="flex gap-2">
              <span className="h-7 flex-1 rounded-full bg-ember/70" />
              <span className="h-7 flex-1 rounded-full border border-white/15" />
            </div>
          </div>
        </div>
      );
    case 'Payroll Integration':
      return (
        <div className="relative flex h-[200px] items-center justify-between px-2">
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 300 200" aria-hidden preserveAspectRatio="none">
            <path d="M60 100 C120 40, 180 40, 240 100" stroke="#FF5A1F" strokeOpacity=".6" fill="none" strokeDasharray="4 6">
              <animate attributeName="stroke-dashoffset" from="20" to="0" dur="1s" repeatCount="indefinite" />
            </path>
            <path d="M60 100 C120 160, 180 160, 240 100" stroke="#FFB000" strokeOpacity=".7" fill="none" strokeDasharray="4 6">
              <animate attributeName="stroke-dashoffset" from="0" to="20" dur="1.2s" repeatCount="indefinite" />
            </path>
          </svg>
          {['BeeHub', 'REST API', 'Payroll'].map((n, i) => (
            <div key={n} className={`relative grid h-16 w-16 place-items-center rounded-xl border font-mono text-[9px] uppercase ${i === 1 ? 'border-amber/70 bg-amber/20 text-amber-soft' : 'border-ember/60 bg-ember/10 text-ember'}`}>
              {n}
            </div>
          ))}
        </div>
      );
    case 'Reporting':
      return (
        <div>
          <div className="mb-4 grid grid-cols-3 gap-2">
            {[0, 1, 2].map((i) => (
              <div key={i} className="rounded-md bg-white/[0.03] p-2">
                <div className={`${bar} mb-2 h-1.5 w-10`} />
                <div className={`h-3 w-14 rounded ${i === 0 ? 'bg-ember/60' : i === 1 ? 'bg-amber/60' : 'bg-mint/50'}`} />
              </div>
            ))}
          </div>
          <div className="flex h-32 items-end gap-2">
            {[40, 65, 50, 85, 60, 95, 75].map((h, i) => (
              <div key={i} className="flex-1 rounded-t bg-gradient-to-t from-amber/40 to-ember/80" style={{ height: `${h}%` }} />
            ))}
          </div>
        </div>
      );
  }
}

export default function BeeHub() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(
      { desktop: '(min-width: 768px) and (min-aspect-ratio: 21/20) and (prefers-reduced-motion: no-preference)', mobile: '(prefers-reduced-motion: no-preference) and ((max-width: 767px) or (max-aspect-ratio: 21/20))' },
      (c) => {
        const { desktop } = c.conditions as { desktop: boolean; mobile: boolean };
        if (desktop) {
          const el = track.current!;
          const distance = () => el.scrollWidth - window.innerWidth;
          const scroll = gsap.to(el, {
            x: () => -distance(),
            ease: 'none',
            scrollTrigger: {
              trigger: root.current,
              pin: true,
              scrub: 0.8,
              start: 'top top',
              end: () => `+=${distance()}`,
              invalidateOnRefresh: true,
              anticipatePin: 1,
            },
          });
          gsap.to('[data-progress]', {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: { trigger: root.current, start: 'top top', end: () => `+=${distance()}`, scrub: true },
          });
          // Each mockup rotates as its panel crosses the screen.
          gsap.utils.toArray<HTMLElement>('[data-mock]').forEach((m) => {
            gsap.fromTo(
              m,
              { rotateY: -32, rotateX: 10, z: -80 },
              {
                rotateY: 28,
                rotateX: -6,
                z: 0,
                ease: 'none',
                scrollTrigger: { trigger: m, containerAnimation: scroll, start: 'left right', end: 'right left', scrub: true },
              },
            );
          });
        } else {
          gsap.utils.toArray<HTMLElement>('[data-mock]').forEach((m) => {
            gsap.fromTo(m, { rotateX: 25, rotateY: -12, opacity: 0.2 }, { rotateX: 0, rotateY: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: m, start: 'top 95%', end: 'top 45%', scrub: true } });
          });
        }
      },
    );
    return () => mm.revert();
  }, []);

  return (
    <section id="beehub" ref={root} aria-labelledby="beehub-title" className="relative overflow-hidden wide:h-[100svh]">
      <div ref={track} className="flex flex-col wide:h-full wide:w-max wide:flex-row wide:items-center">
        {/* Intro panel */}
        <div className="flex w-full shrink-0 flex-col justify-center px-5 py-24 sm:px-8 wide:h-full wide:w-[52vw] wide:px-12 wide:py-0 lg:pl-[max(3rem,calc((100vw-1400px)/2+3rem))]">
          <p className="eyebrow mb-4 flex items-center gap-3">
            <span className="text-ink-dim">Ch.03</span>
            <span className="h-px w-8 bg-ember/60" aria-hidden />
            Case study
          </p>
          <h2 id="beehub-title" className="h-section">
            Bee<span className="text-gradient">Hub</span>
            <span className="mt-4 block text-2xl font-semibold tracking-tight text-ink-muted sm:text-3xl">
              An HRMS, <span className="accent">built from scratch.</span>
            </span>
          </h2>
          <p className="mt-6 max-w-lg text-base leading-relaxed text-ink-muted sm:text-lg">{beehub.intro}</p>
          <ul className="mt-8 flex max-w-lg flex-wrap gap-2">
            {beehub.pillars.map((p) => (
              <li key={p} className="chip border-ember/30 text-ember">
                {p}
              </li>
            ))}
          </ul>
          <p className="mt-10 hidden items-center gap-3 font-mono text-xs uppercase tracking-widest text-ink-dim wide:flex" aria-hidden>
            Scroll <span className="h-px w-12 bg-ink-dim" /> modules
          </p>
        </div>

        {/* Module panels */}
        {beehub.modules.map((m, i) => (
          <article
            key={m.name}
            aria-label={`BeeHub module: ${m.name}`}
            className="flex w-full shrink-0 flex-col items-center justify-center gap-8 px-5 pb-20 sm:px-8 wide:h-full wide:w-[62vw] wide:flex-row wide:gap-10 wide:px-10 wide:pb-0 lg:w-[52vw]"
          >
            <div className="w-full max-w-sm wide:w-[42%]">
              <p className="font-mono text-xs uppercase tracking-widest text-ember">
                {m.code} <span className="text-ink-dim">/ 0{beehub.modules.length}</span>
              </p>
              <h3 className="mt-3 font-display text-3xl font-bold text-ink sm:text-4xl">{m.name}</h3>
              <p className="mt-4 text-ink-muted">{m.blurb}</p>
              <p className="mt-5 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-amber-soft">
                <span className="h-1.5 w-1.5 rounded-full bg-amber" aria-hidden /> {m.pillar}
              </p>
            </div>
            <div className="w-full max-w-md [perspective:1200px] wide:w-[58%]" aria-hidden>
              <div data-mock className="glass neon-border relative rounded-2xl p-5 [transform-style:preserve-3d] will-change-transform">
                <div className="mb-4 flex items-center gap-2 border-b border-white/5 pb-3">
                  <span className="h-2 w-2 rounded-full bg-mint/70" />
                  <span className="h-2 w-2 rounded-full bg-amber/70" />
                  <span className="h-2 w-2 rounded-full bg-ember/70" />
                  <span className="ml-3 font-mono text-[10px] uppercase tracking-widest text-ink-dim">beehub / {m.name.toLowerCase()}</span>
                </div>
                <div className="[transform:translateZ(30px)]">
                  <Mockup name={m.name as ModKey} />
                </div>
                <div className="pointer-events-none absolute -inset-px rounded-2xl bg-gradient-to-br from-white/[0.07] via-transparent to-transparent" />
                <div className="pointer-events-none absolute -bottom-10 left-1/2 h-10 w-3/4 -translate-x-1/2 rounded-full bg-ember/20 blur-2xl" />
              </div>
            </div>
            {i === beehub.modules.length - 1 && <div className="hidden w-[8vw] wide:block" />}
          </article>
        ))}
      </div>
      {/* Pinned progress */}
      <div aria-hidden className="absolute bottom-8 left-1/2 hidden h-px w-48 -translate-x-1/2 bg-white/10 wide:block">
        <div data-progress className="h-full origin-left scale-x-0 bg-ember shadow-neon" />
      </div>
    </section>
  );
}
