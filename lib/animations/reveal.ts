'use client';
/**
 * Reusable scroll animations. Each helper returns a cleanup function and
 * degrades to a simple fade when the user prefers reduced motion.
 */
import { gsap, ScrollTrigger } from './gsap';
import { splitChars } from './splitText';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Characters rise + fade in, staggered. */
export function splitReveal(el: HTMLElement, opts: { start?: string; stagger?: number } = {}) {
  if (reduced()) return fadeIn(el);
  const chars = splitChars(el);
  const tween = gsap.fromTo(
    chars,
    { yPercent: 110, opacity: 0, rotateX: -60 },
    {
      yPercent: 0,
      opacity: 1,
      rotateX: 0,
      duration: 0.9,
      ease: 'power4.out',
      stagger: opts.stagger ?? 0.018,
      scrollTrigger: { trigger: el, start: opts.start ?? 'top 85%', once: true },
    },
  );
  return () => {
    tween.scrollTrigger?.kill();
    tween.kill();
  };
}

/** Simple fade-up, used for paragraphs and as the reduced-motion fallback. */
export function fadeIn(targets: gsap.TweenTarget, trigger?: Element, y = 24) {
  const t = gsap.fromTo(
    targets,
    { opacity: 0, y: reduced() ? 0 : y },
    {
      opacity: 1,
      y: 0,
      duration: reduced() ? 0.4 : 0.9,
      ease: 'power3.out',
      stagger: 0.08,
      scrollTrigger: { trigger: (trigger ?? targets) as Element, start: 'top 88%', once: true },
    },
  );
  return () => {
    t.scrollTrigger?.kill();
    t.kill();
  };
}

/** Count a number up when it enters the viewport. */
export function countUp(el: HTMLElement, to: number, { prefix = '', suffix = '', duration = 1.6 } = {}) {
  const obj = { v: 0 };
  const render = () => {
    el.textContent = `${prefix}${Math.round(obj.v)}${suffix}`;
  };
  if (reduced()) {
    obj.v = to;
    render();
    return () => {};
  }
  render();
  const t = gsap.to(obj, {
    v: to,
    duration,
    ease: 'power2.out',
    onUpdate: render,
    scrollTrigger: { trigger: el, start: 'top 90%', once: true },
  });
  return () => {
    t.scrollTrigger?.kill();
    t.kill();
  };
}

export { ScrollTrigger };
