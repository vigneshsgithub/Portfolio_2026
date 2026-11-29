'use client';
/**
 * Tiny global store (no dependency) shared by the DOM UI and the WebGL scenes.
 *  - loadProgress : 0…1 asset progress reported by the hero canvas
 *  - portraitReady: particles are sampled and on the GPU
 *  - introStarted : preloader finished → hero intro may play
 *  - heroTextReady: scan line done → name/title type in
 *  - reveal       : ASCII → photo reveal toggle in the hero
 */
import { useSyncExternalStore } from 'react';

type State = {
  loadProgress: number;
  portraitReady: boolean;
  introStarted: boolean;
  heroTextReady: boolean;
  reveal: boolean;
  webgl: 'unknown' | 'yes' | 'no';
};

let state: State = { loadProgress: 0, portraitReady: false, introStarted: false, heroTextReady: false, reveal: false, webgl: 'unknown' };
const listeners = new Set<() => void>();

export const store = {
  get: () => state,
  set(partial: Partial<State>) {
    state = { ...state, ...partial };
    listeners.forEach((l) => l());
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
};

export function useStore<T>(selector: (s: State) => T): T {
  return useSyncExternalStore(store.subscribe, () => selector(state), () => selector(state));
}
