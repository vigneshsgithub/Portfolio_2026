'use client';
import { RefObject } from 'react';
import { useInView } from './useInView';

/** True (and stays true) once the element is within ~1 viewport — used to lazy-mount 3D scenes. */
export const useNear = <T extends Element>(ref: RefObject<T>) => useInView(ref, { rootMargin: '100% 0px', once: true });
