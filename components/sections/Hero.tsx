'use client';
/**
 * Hero — poster-style composition around a live ASCII portrait.
 *
 *  ┌ meta row: index · live Chennai clock ────────────────────────┐
 *  │ left column: greeting, role rotator, CTAs        ASCII figure │
 *  │                                                   (hover lens) │
 *  └ giant decoding title "VIGNESH S"  +  "still loading… 99%" ────┘
 *
 * The section is taller than the viewport: while the stage is sticky,
 * ScrollTrigger scrubs heroState.progress and the ASCII columns melt away.
 */
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

import { profile, socials } from '@/data/profile';
import { heroState, requestExplode } from '@/lib/heroState';
import { store, useStore } from '@/lib/store';
import { hasWebGL } from '@/lib/device';
import { gsap, ScrollTrigger } from '@/lib/animations/gsap';
import { scrollToId } from '@/lib/animations/smoothScroll';
import { useInView, usePageVisible } from '@/lib/hooks/useInView';
import Magnetic from '@/components/ui/Magnetic';
import { SocialIcon } from '@/components/ui/Icons';
import type { Layout } from '@/components/ascii/AsciiPortrait';

const AsciiPortrait = dynamic(() => import('@/components/ascii/AsciiPortrait'), { ssr: false });

const NAME = profile.name.toUpperCase(); // "VIGNESH S"
const SCRAMBLE = '!<>-_\\/[]{}—=+*^?#01@%&';

/** Where the figure sits: centre-right & bottom-anchored on wide screens, top-centre on tall ones. */
const figureLayout: Layout = (w, h, aspect) => {
  if (w / h > 1.05 && w >= 768) {
    const fh = h * 0.95;
    const fw = fh * aspect;
    return { x: w * 0.6 - fw / 2, y: h - fh + h * 0.02, w: fw, h: fh };
  }
  let fh = h * 0.6;
  let fw = fh * aspect;
  if (fw > w * 0.96) {
    fw = w * 0.96;
    fh = fw / aspect;
  }
  // Bottom of the figure tucks just under the title, like the desktop poster layout.
  return { x: (w - fw) / 2, y: Math.max(h * 0.08, h * 0.66 - fh), w: fw, h: fh };
};

export default function Hero() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const ui = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<'pending' | 'ascii' | 'static'>('pending');
  const inView = useInView(stage, { rootMargin: '100px' });
  const visible = usePageVisible();
  const textReady = useStore((s) => s.heroTextReady);
  const introStarted = useStore((s) => s.introStarted);
  const reveal = useStore((s) => s.reveal);

  useEffect(() => {
    if (!hasWebGL()) {
      setMode('static');
      store.set({ webgl: 'no', portraitReady: true });
    } else setMode('ascii');
  }, []);

  // Never leave the hero text hidden (slow devices / static mode).
  useEffect(() => {
    if (!introStarted) return;
    const t = setTimeout(() => store.set({ heroTextReady: true }), mode === 'ascii' ? 3500 : 150);
    return () => clearTimeout(t);
  }, [introStarted, mode]);

  /* Scroll → melt + fade the UI */
  useEffect(() => {
    const st = ScrollTrigger.create({
      trigger: section.current,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => (heroState.progress = self.progress),
    });
    const glow = gsap.to('[data-hero-glow]', {
      opacity: 0,
      ease: 'none',
      scrollTrigger: { trigger: section.current, start: 'top top', end: 'bottom bottom', scrub: true },
    });
    const fade = gsap.to(ui.current, {
      opacity: 0,
      y: -80,
      ease: 'none',
      scrollTrigger: { trigger: section.current, start: 'top top', end: '55% top', scrub: true },
    });
    return () => {
      st.kill();
      fade.scrollTrigger?.kill();
      fade.kill();
      glow.scrollTrigger?.kill();
      glow.kill();
      heroState.progress = 0;
    };
  }, []);

  /* Pointer → lens; click / tap → shockwave */
  useEffect(() => {
    const el = stage.current!;
    const ndc = (e: PointerEvent | MouseEvent) => {
      const r = el.getBoundingClientRect();
      return {
        x: ((e.clientX - r.left) / r.width) * 2 - 1,
        y: -((e.clientY - r.top) / r.height) * 2 + 1,
        inside: e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom,
      };
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      Object.assign(heroState.pointer, ndc(e));
    };
    const click = (e: MouseEvent) => {
      if ((e.target as Element).closest('a, button')) return;
      const p = ndc(e);
      requestExplode(p.x, p.y);
    };
    const leave = () => (heroState.pointer.inside = false);
    window.addEventListener('pointermove', move, { passive: true });
    el.addEventListener('click', click);
    el.addEventListener('pointerleave', leave);
    return () => {
      window.removeEventListener('pointermove', move);
      el.removeEventListener('click', click);
      el.removeEventListener('pointerleave', leave);
    };
  }, []);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    scrollToId(id);
  };

  return (
    <section id="top" ref={section} aria-label="Introduction" className="relative h-[165svh]">
      <div ref={stage} className="sticky top-0 h-[100svh] w-full overflow-hidden" data-cursor>
        {/* Warm backlight behind the figure */}
        <div
          data-hero-glow
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_45%_55%_at_60%_45%,rgba(255,90,31,0.22),transparent_70%),radial-gradient(ellipse_30%_35%_at_62%_30%,rgba(255,176,0,0.12),transparent_70%)] tall:bg-[radial-gradient(ellipse_70%_45%_at_50%_32%,rgba(255,90,31,0.24),transparent_70%)]"
        />
        {/* Vertical side rail */}
        <p aria-hidden className="absolute left-3 top-1/2 hidden -translate-y-1/2 -rotate-180 font-mono text-[10px] uppercase tracking-[0.5em] text-ink-dim [writing-mode:vertical-rl] lg:block">
          still loading · same boy · bigger story ·
        </p>

        {/* The portrait */}
        {mode === 'ascii' && <AsciiPortrait layout={figureLayout} active={inView && visible} reveal={reveal} />}
        {mode === 'static' && (
          <div className="pointer-events-none absolute inset-x-0 top-[8%] mx-auto h-[62%] wide:inset-x-auto wide:bottom-0 wide:left-[60%] wide:top-auto wide:h-[95%] wide:-translate-x-1/2">
            <Image src="/vicky.png" alt="Portrait of Vignesh S" width={1000} height={1214} priority className="h-full w-auto object-contain" />
          </div>
        )}

        {/* Bottom fade so the title sits on solid ground */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[38%] bg-gradient-to-t from-void via-void/70 to-transparent" />

        <div ref={ui} className="absolute inset-0">
          {/* Meta row */}
          <div className="container-x pointer-events-none absolute inset-x-0 top-24 flex items-start justify-between font-mono text-[10px] uppercase tracking-[0.25em] text-ink-dim sm:text-[11px]">
            <span>
              ( Portfolio — ’26 )<br />
              <span className="hidden text-ink-muted sm:inline">{profile.title}</span>
            </span>
            <LiveClock />
          </div>

          {/* Left column (desktop) */}
          <div className="container-x pointer-events-none absolute inset-x-0 top-[26%] hidden wide:block">
            <motion.div
              initial={false}
              animate={textReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto max-w-[min(34vw,420px)]"
            >
              <p className="font-serif text-3xl italic text-ink lg:text-4xl">Hi, I’m Vignesh —</p>
              <RoleRotator ready={textReady} />
              <p className="mt-5 text-[15px] leading-relaxed text-ink-muted">
                Core developer &amp; delivery lead of <span className="text-ink">BeeHub</span> — an HRMS built from scratch at Remitbee. I work AI-native and ship verified code.
              </p>
              <CtaRow go={go} />
            </motion.div>
          </div>

          {/* HUD (desktop) */}
          <motion.div
            initial={false}
            animate={textReady && mode === 'ascii' ? { opacity: 1 } : { opacity: 0 }}
            transition={{ delay: 0.6 }}
            className="absolute right-6 top-1/2 hidden -translate-y-1/2 flex-col items-end gap-3 lg:right-10 wide:flex"
          >
            <p className="text-right font-mono text-[10px] uppercase leading-relaxed tracking-[0.25em] text-ink-dim">
              hover → see through
              <br />
              click → shockwave
            </p>
            <HudButtons reveal={reveal} />
          </motion.div>

          {/* Title block */}
          <div className="container-x absolute inset-x-0 bottom-0 pb-6 sm:pb-8">
            <div className="relative">
              <h1 className="relative font-display text-[17vw] font-extrabold leading-[0.78] tracking-[-0.055em] text-paper wide:text-[15.5vw] 3xl:text-[15vw]">
                <span className="sr-only">
                  {profile.name} — {profile.tagline}
                </span>
                <ScrambleText text={NAME} ready={textReady} />
              </h1>
              <StillLoading ready={textReady} />
            </div>

            {/* Mobile copy under the title */}
            <motion.div
              initial={false}
              animate={textReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="mt-5 wide:hidden"
            >
              <RoleRotator ready={textReady} />
              <CtaRow go={go} compact />
              {mode === 'ascii' && (
                <div className="mt-4 flex items-center gap-3">
                  <HudButtons reveal={reveal} />
                  <span className="font-mono text-[10px] uppercase tracking-widest text-ink-dim">or tap him</span>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────── pieces ─────────────────────────────── */

function CtaRow({ go, compact = false }: { go: (id: string) => (e: React.MouseEvent) => void; compact?: boolean }) {
  return (
    <div className={`flex flex-wrap items-center gap-3 ${compact ? 'mt-5' : 'mt-8'}`}>
      <Magnetic>
        <a href="#projects" onClick={go('projects')} className="btn-primary">
          View Work
        </a>
      </Magnetic>
      <Magnetic>
        <a href="#contact" onClick={go('contact')} className="btn-ghost">
          Let&apos;s Talk
        </a>
      </Magnetic>
      <ul className={`flex items-center gap-1.5 ${compact ? 'w-full' : 'ml-1'}`} aria-label="Social links">
        {socials.map((s) => (
          <li key={s.label}>
            <a
              href={s.href}
              target={s.icon === 'linkedin' || s.icon === 'whatsapp' ? '_blank' : undefined}
              rel="noopener noreferrer"
              aria-label={s.label}
              className="grid h-10 w-10 place-items-center rounded-full border border-ink/10 text-ink-muted transition-colors hover:border-ember hover:text-ember"
            >
              <SocialIcon icon={s.icon} className="h-[17px] w-[17px]" />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function HudButtons({ reveal }: { reveal: boolean }) {
  return (
    <div className="flex gap-2">
      <button
        type="button"
        aria-pressed={reveal}
        className={`chip ${reveal ? 'border-ember text-ember' : 'hover:border-ember hover:text-ember'}`}
        onClick={() => store.set({ reveal: !store.get().reveal })}
      >
        {reveal ? '← ASCII' : 'Reveal photo'}
      </button>
      <button type="button" className="chip hover:border-ember hover:text-ember" onClick={() => requestExplode(0.2, 0.3)}>
        Shockwave
      </button>
    </div>
  );
}

/** Letters cycle through random glyphs, then lock in left → right. */
function ScrambleText({ text, ready }: { text: string; ready: boolean }) {
  const [out, setOut] = useState(text); // SSR / no-JS: real text
  const ran = useRef(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setOut(text.replace(/\S/g, ' '));
  }, [text]);

  useEffect(() => {
    if (!ready || ran.current) return;
    ran.current = true;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return setOut(text);
    let frame = 0;
    let raf = 0;
    const total = 8 + text.length * 4;
    const step = () => {
      frame++;
      setOut(
        text
          .split('')
          .map((ch, i) => (ch === ' ' ? ' ' : frame >= 8 + i * 4 ? ch : frame < i * 2 ? ' ' : SCRAMBLE[(Math.random() * SCRAMBLE.length) | 0]))
          .join(''),
      );
      if (frame < total) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [ready, text]);

  return (
    <span aria-hidden className="block whitespace-pre">
      {out}
    </span>
  );
}

/** "still loading… 99%" — counts up and hangs at 99, forever. */
function StillLoading({ ready }: { ready: boolean }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!ready) return;
    const o = { v: 0 };
    const t = gsap.to(o, { v: 99, duration: 2.6, ease: 'power3.out', delay: 0.4, onUpdate: () => setN(Math.round(o.v)) });
    return () => {
      t.kill();
    };
  }, [ready]);
  return (
    <motion.p
      initial={false}
      animate={ready ? { opacity: 1, x: 0 } : { opacity: 0, x: 20 }}
      transition={{ duration: 0.8, delay: 0.5 }}
      className="absolute -top-9 right-0 flex items-baseline gap-3 font-serif text-2xl italic text-ember sm:-top-14 sm:text-4xl lg:-top-16 lg:text-5xl"
    >
      <span className="caret">still loading…</span>
      <span className="font-mono text-xs not-italic tracking-widest text-ink-muted sm:text-sm">{String(n).padStart(2, '0')}%</span>
    </motion.p>
  );
}

function LiveClock() {
  const fmt = useCallback(
    () => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(new Date()),
    [],
  );
  const [time, setTime] = useState('--:--:--');
  useEffect(() => {
    setTime(fmt());
    const id = setInterval(() => setTime(fmt()), 1000);
    return () => clearInterval(id);
  }, [fmt]);
  return (
    <span className="text-right">
      Chennai, IN<span className="hidden sm:inline"> — 13.08°N 80.27°E</span>
      <br />
      <span className="text-ink-muted" suppressHydrationWarning>
        {time} IST
      </span>
    </span>
  );
}

function RoleRotator({ ready }: { ready: boolean }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!ready) return;
    const id = setInterval(() => setI((v) => (v + 1) % profile.roles.length), 2600);
    return () => clearInterval(id);
  }, [ready]);
  return (
    <p className="mt-4 flex h-8 items-center gap-3 font-mono text-sm text-ink sm:text-base">
      <span className="text-ember" aria-hidden>
        &gt;
      </span>
      <span className="relative inline-flex h-full min-w-[26ch] items-center overflow-hidden" aria-live="off">
        <AnimatePresence mode="wait">
          <motion.span
            key={i}
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            exit={{ y: '-100%', opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="absolute whitespace-nowrap"
          >
            {profile.roles[i]}
          </motion.span>
        </AnimatePresence>
      </span>
    </p>
  );
}
