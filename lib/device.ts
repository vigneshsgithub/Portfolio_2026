/** Device helpers — safe to call only in the browser. */
export const isTouch = () => typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export type Tier = 'low' | 'mid' | 'high';

/** Rough GPU tier from screen size, core count and touch — no heavy detection lib. */
export function deviceTier(): Tier {
  if (typeof window === 'undefined') return 'mid';
  const cores = navigator.hardwareConcurrency ?? 4;
  const small = window.innerWidth < 768;
  if (isTouch() || small) return cores >= 6 ? 'mid' : 'low';
  return cores >= 8 ? 'high' : 'mid';
}

export function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}
