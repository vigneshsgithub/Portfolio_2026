'use client';
/**
 * Navbar: hides on scroll down, reappears on scroll up, glass background once
 * scrolled, and an animated indicator under the section currently in view.
 * Mobile: full-screen menu with focus trap-lite (Escape closes, focus returns).
 */
import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { nav, profile } from '@/data/profile';
import { scrollToId } from '@/lib/animations/smoothScroll';

export default function Navbar() {
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string>('');
  const [open, setOpen] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);

  // Hide on scroll down / show on scroll up
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > 200);
        last = y;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Active section indicator
  useEffect(() => {
    const els = nav.map((n) => document.getElementById(n.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    els.forEach((el) => io.observe(el));
    const top = () => window.scrollY < window.innerHeight * 0.5 && setActive('');
    window.addEventListener('scroll', top, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', top);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const btn = menuBtn.current;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      btn?.focus();
    };
  }, [open]);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    scrollToId(id);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-transform duration-500 ease-out ${hidden && !open ? '-translate-y-full' : ''}`}
    >
      <nav
        aria-label="Primary"
        className={`container-x mt-3 flex items-center justify-between rounded-full px-4 py-2.5 transition-colors duration-500 sm:px-6 ${
          scrolled ? 'glass' : 'border border-transparent'
        }`}
      >
        <a href="#top" onClick={go('top')} className="group flex items-center gap-2 font-mono text-sm font-semibold tracking-widest text-ink">
          <span className="grid h-7 w-7 place-items-center rounded-md border border-ember/50 text-ember shadow-neon transition-colors group-hover:bg-ember group-hover:text-void">
            V
          </span>
          <span className="hidden xs:inline">{profile.name.toUpperCase()}</span>
        </a>

        <ul className="hidden items-center gap-1 lg:flex">
          {nav.map((n) => (
            <li key={n.id} className="relative">
              <a
                href={`#${n.id}`}
                onClick={go(n.id)}
                aria-current={active === n.id ? 'true' : undefined}
                className={`relative block px-3 py-2 font-mono text-[12px] uppercase tracking-wider transition-colors ${
                  active === n.id ? 'text-ember' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {n.label}
                {active === n.id && (
                  <motion.span
                    layoutId="nav-indicator"
                    className="absolute inset-x-2 -bottom-0.5 h-px bg-ember"
                    style={{ boxShadow: '0 0 10px 1px rgba(255,90,31,.8)' }}
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
              </a>
            </li>
          ))}
        </ul>

        <a href="#contact" onClick={go('contact')} className="btn-ghost hidden !px-4 !py-2 !text-xs lg:inline-flex">
          Let&apos;s talk
        </a>

        <button
          ref={menuBtn}
          type="button"
          className="relative grid h-10 w-10 place-items-center rounded-full border border-white/10 lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((o) => !o)}
        >
          <span className={`absolute h-px w-4 bg-ink transition-transform ${open ? 'rotate-45' : '-translate-y-1'}`} />
          <span className={`absolute h-px w-4 bg-ink transition-transform ${open ? '-rotate-45' : 'translate-y-1'}`} />
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.5, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 -z-10 bg-void/95 pt-24 backdrop-blur-xl lg:hidden"
          >
            <ul className="container-x flex flex-col gap-1">
              {nav.map((n, i) => (
                <motion.li key={n.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + i * 0.04 }}>
                  <a
                    href={`#${n.id}`}
                    onClick={go(n.id)}
                    className={`flex items-baseline gap-4 border-b border-white/5 py-3 font-display text-3xl font-semibold ${
                      active === n.id ? 'text-ember' : 'text-ink'
                    }`}
                  >
                    <span className="font-mono text-xs text-ink-dim">0{i + 1}</span>
                    {n.label}
                  </a>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
