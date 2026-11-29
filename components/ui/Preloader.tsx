'use client';
/**
 * Preloader: a 0 → 100% counter driven by real asset progress (head.glb) with a
 * time floor and a hard cap, so slow networks never trap the visitor. At 100%
 * "VIGNESH S" scrambles/glitches into place, then the panel wipes away and the
 * hero intro starts (store.introStarted). Styled as an ASCII loader.
 */
import { useEffect, useRef, useState } from 'react';
import { gsap } from '@/lib/animations/gsap';
import { store } from '@/lib/store';
import { getLenis } from '@/lib/animations/smoothScroll';

const NAME = 'VIGNESH S';
const GLYPHS = '!<>-_\\/[]{}—=+*^?#01ABCDEFX';
const MIN_MS = 1600;
const MAX_MS = 4200;

export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [name, setName] = useState(NAME.replace(/\S/g, '_'));
  const [done, setDone] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const html = document.documentElement;
    html.style.overflow = 'hidden';
    getLenis()?.stop();

    const finish = () => {
      html.style.overflow = '';
      getLenis()?.start();
      store.set({ introStarted: true });
      setDone(true);
    };

    if (reduced) {
      setName(NAME);
      gsap.to(root.current, { opacity: 0, duration: 0.4, delay: 0.3, onComplete: finish });
      return;
    }

    const t0 = performance.now();
    let shown = 0;
    let raf = 0;
    let finished = false;

    const reveal = () => {
      // Scramble each letter for a few frames, settling left → right.
      let frame = 0;
      const scramble = () => {
        frame++;
        setName(
          NAME.split('')
            .map((ch, i) => (ch === ' ' ? ' ' : frame > 6 + i * 3 ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0]))
            .join(''),
        );
        if (frame < 6 + NAME.length * 3) requestAnimationFrame(scramble);
        else {
          gsap
            .timeline({ delay: 0.35, onComplete: finish })
            .to('[data-preloader-inner]', { opacity: 0, y: -24, duration: 0.45, stagger: 0.05, ease: 'power2.in' })
            .to(root.current, { clipPath: 'inset(0 0 100% 0)', duration: 0.8, ease: 'expo.inOut' }, '-=0.1');
        }
      };
      scramble();
    };

    const tick = () => {
      const elapsed = performance.now() - t0;
      const s = store.get();
      const timeP = Math.min(1, elapsed / MIN_MS);
      // Without the portrait we hold at 90% (unless WebGL is unavailable or we hit the cap).
      const gate = s.portraitReady || s.webgl === 'no' || elapsed > MAX_MS ? 1 : 0.6 + s.loadProgress * 0.3;
      const target = Math.min(timeP, gate);
      shown += (target - shown) * 0.12;
      if (target === 1 && shown > 0.995) shown = 1;
      const pct = Math.round(shown * 100);
      if (counter.current) counter.current.textContent = String(pct).padStart(3, '0');
      if (bar.current) {
        const filled = Math.round(shown * 24);
        bar.current.textContent = `[${'▓'.repeat(filled)}${'░'.repeat(24 - filled)}]`;
      }
      if (shown >= 1 && !finished) {
        finished = true;
        reveal();
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      html.style.overflow = '';
    };
  }, []);

  if (done) return null;

  return (
    <div
      ref={root}
      role="status"
      aria-live="polite"
      aria-label="Loading portfolio"
      className="fixed inset-0 z-[90] flex flex-col justify-between bg-void p-5 sm:p-10"
      style={{ clipPath: 'inset(0 0 0% 0)' }}
    >
      <div data-preloader-inner className="flex items-start justify-between font-mono text-[10px] uppercase tracking-[0.3em] text-ink-dim sm:text-[11px]">
        <span>( Portfolio — ’26 )</span>
        <span className="text-right">Chennai, IN</span>
      </div>

      <div data-preloader-inner className="flex flex-col items-center gap-6 text-center">
        <h2 className="glitch font-display text-6xl font-extrabold tracking-[-0.04em] text-paper sm:text-8xl lg:text-9xl" data-text={name} aria-label={NAME}>
          {name}
        </h2>
        <p className="caret font-serif text-2xl italic text-ember sm:text-3xl">still loading…</p>
      </div>

      <div data-preloader-inner className="flex items-end justify-between gap-6">
        <p className="font-mono text-[11px] leading-relaxed text-ink-muted sm:text-xs" aria-hidden>
          <span ref={bar} className="block whitespace-pre text-ember">
            [░░░░░░░░░░░░░░░░░░░░░░░░]
          </span>
          sys.boot → ascii.portrait
        </p>
        <span className="font-display text-7xl font-extrabold leading-none tracking-[-0.05em] text-paper sm:text-[9rem]">
          <span ref={counter}>000</span>
          <span className="text-ember">%</span>
        </span>
      </div>
    </div>
  );
}
