/**
 * Mutable, render-loop friendly state for the hero portrait.
 * DOM code (ScrollTrigger, buttons, pointer listeners) writes here; the R3F
 * useFrame loop reads it. No React re-renders involved.
 */
export const heroState = {
  /** 0 → 1 as the user scrolls out of the hero (scrubbed by ScrollTrigger). */
  progress: 0,
  /** Pointer in normalised device coords relative to the hero canvas. */
  pointer: { x: 0, y: 0, inside: false },
  /** Gyroscope tilt (−1…1) on mobile, null when unavailable. */
  gyro: null as null | { x: number; y: number },
  /** Increment to request an explosion; origin in NDC. */
  explodeId: 0,
  explodeAt: { x: 0, y: 0 },
  /** 0…1 bloom/aberration flash, animated on explode. */
  flash: 0,
  /** 0.35…1 fraction of particles drawn (PerformanceMonitor adaptive LOD). */
  lod: 1,
};

export function requestExplode(x = 0, y = 0) {
  heroState.explodeAt = { x, y };
  heroState.explodeId++;
}
