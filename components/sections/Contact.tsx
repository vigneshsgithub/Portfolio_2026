'use client';
/**
 * Contact — big split-text heading, magnetic CTA, copy-email toast, tap-to-call,
 * WhatsApp + LinkedIn, over a Canvas2D particle field that parts around the cursor.
 */
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { profile, socials } from '@/data/profile';
import Magnetic from '@/components/ui/Magnetic';
import { ArrowIcon, CopyIcon, SocialIcon } from '@/components/ui/Icons';
import { splitReveal, fadeIn } from '@/lib/animations/reveal';
import { useInView, usePageVisible } from '@/lib/hooks/useInView';

function ParticleField() {
  const ref = useRef<HTMLCanvasElement>(null);
  const inView = useInView(ref);
  const visible = usePageVisible();
  const active = useRef(false);
  active.current = inView && visible;

  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext('2d')!;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    let w = 0,
      h = 0,
      raf = 0;
    type P = { x: number; y: number; hx: number; hy: number; vx: number; vy: number; c: string };
    let pts: P[] = [];
    const mouse = { x: -9999, y: -9999 };

    const resize = () => {
      const r = cv.getBoundingClientRect();
      w = r.width;
      h = r.height;
      cv.width = w * dpr;
      cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const gap = w < 640 ? 26 : 22;
      pts = [];
      for (let y = gap / 2; y < h; y += gap)
        for (let x = gap / 2; x < w; x += gap) {
          const r2 = Math.random();
          pts.push({ x, y, hx: x, hy: y, vx: 0, vy: 0, c: r2 > 0.92 ? '#3DF5C8' : r2 > 0.7 ? '#FFB000' : '#FF5A1F' });
        }
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of pts) {
        const dx = p.x - mouse.x,
          dy = p.y - mouse.y;
        const d2 = dx * dx + dy * dy;
        const R = 130;
        if (d2 < R * R) {
          const d = Math.sqrt(d2) || 1;
          const f = (1 - d / R) * 4;
          p.vx += (dx / d) * f;
          p.vy += (dy / d) * f;
        }
        p.vx += (p.hx - p.x) * 0.045;
        p.vy += (p.hy - p.y) * 0.045;
        p.vx *= 0.84;
        p.vy *= 0.84;
        p.x += p.vx;
        p.y += p.vy;
        const disp = Math.min(1, Math.hypot(p.x - p.hx, p.y - p.hy) / 30);
        ctx.globalAlpha = 0.18 + disp * 0.8;
        ctx.fillStyle = p.c;
        ctx.fillRect(p.x - 1, p.y - 1, 2 + disp * 1.5, 2 + disp * 1.5);
      }
      ctx.globalAlpha = 1;
    };
    const loop = () => {
      if (active.current) draw();
      raf = requestAnimationFrame(loop);
    };
    const move = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    };
    const leave = () => {
      mouse.x = mouse.y = -9999;
    };
    resize();
    draw();
    if (!reduced) raf = requestAnimationFrame(loop);
    const host = cv.parentElement!;
    host.addEventListener('pointermove', move);
    host.addEventListener('pointerleave', leave);
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(raf);
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerleave', leave);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full [mask-image:radial-gradient(ellipse_at_center,#000_35%,transparent_75%)]" />;
}

export default function Contact() {
  const title = useRef<HTMLSpanElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const a = splitReveal(title.current!, { stagger: 0.03 });
    const b = fadeIn(body.current!.children, body.current!);
    return () => {
      a();
      b();
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setToast('Email copied to clipboard');
    } catch {
      setToast(profile.email);
    }
  };

  const others = socials.filter((s) => s.icon !== 'email');

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative overflow-hidden pb-16 pt-28 sm:pt-40">
      <ParticleField />
      <div className="container-x relative text-center">
        <p className="eyebrow mb-6">Ch.09 — Contact</p>
        <h2 id="contact-title" className="mx-auto max-w-6xl font-display text-6xl font-extrabold leading-[0.9] tracking-[-0.045em] text-ink sm:text-8xl lg:text-[9rem] 3xl:text-[11rem]">
          <span ref={title} className="inline-block [perspective:600px]">
            Let&apos;s build
          </span>{' '}
          <span className="accent">something.</span>
        </h2>

        <div ref={body} className="mt-12 flex flex-col items-center gap-10">
          <Magnetic strength={0.45}>
            <a href={`mailto:${profile.email}`} className="group relative grid h-36 w-36 place-items-center rounded-full bg-ember font-mono text-sm font-semibold uppercase tracking-wider text-void shadow-[0_0_60px_-10px_rgba(255,90,31,.9)] transition-colors hover:bg-white sm:h-44 sm:w-44">
              <span className="flex flex-col items-center gap-1">
                Say hello <ArrowIcon className="h-5 w-5 transition-transform group-hover:rotate-45" />
              </span>
            </a>
          </Magnetic>

          <div className="glass neon-border flex w-full max-w-xl flex-col items-stretch gap-3 rounded-2xl p-3 sm:flex-row sm:items-center">
            <a href={`mailto:${profile.email}`} className="flex-1 truncate rounded-xl px-4 py-3 text-left font-mono text-sm text-ink hover:text-ember sm:text-base">
              {profile.email}
            </a>
            <button type="button" onClick={copy} className="btn-ghost !py-2.5">
              <CopyIcon /> Copy
            </button>
          </div>

          <ul className="flex flex-wrap justify-center gap-3" aria-label="Other ways to reach me">
            {others.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target={s.icon === 'phone' ? undefined : '_blank'}
                  rel="noopener noreferrer"
                  className="chip gap-2 !px-4 !py-2.5 !text-xs text-ink transition-colors hover:border-ember/60 hover:text-ember"
                >
                  <SocialIcon icon={s.icon} className="h-4 w-4" />
                  {s.icon === 'whatsapp' ? 'WhatsApp' : s.display}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <AnimatePresence>
        {toast && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10 }}
            className="glass neon-border fixed bottom-6 left-1/2 z-[80] -translate-x-1/2 rounded-full px-5 py-3 font-mono text-sm text-ember"
          >
            ✓ {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
