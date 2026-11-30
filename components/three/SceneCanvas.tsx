'use client';
/**
 * SceneCanvas — shared R3F Canvas for the small section scenes.
 * Transparent, dpr [1,2], antialiased, and paused (frameloop 'never') while
 * off-screen or while the tab is hidden.
 */
import { ReactNode, useEffect, useRef } from 'react';
import { Canvas, CanvasProps, useThree } from '@react-three/fiber';
import { useInView, usePageVisible } from '@/lib/hooks/useInView';

/**
 * R3F's shared render loop stops when no canvas needs frames, and switching a
 * canvas from frameloop 'never' to 'always' does not restart it — only an
 * invalidate() (e.g. from a pointer event) does. Without this the scene stays
 * blank after scrolling into view until the user touches it.
 */
function WakeOnActive({ active }: { active: boolean }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    if (active) invalidate();
  }, [active, invalidate]);
  return null;
}

export default function SceneCanvas({ children, className = '', camera, ...rest }: { children: ReactNode; className?: string } & Partial<CanvasProps>) {
  const wrap = useRef<HTMLDivElement>(null);
  const inView = useInView(wrap, { rootMargin: '80px' });
  const visible = usePageVisible();
  const active = inView && visible;
  return (
    <div ref={wrap} className={`absolute inset-0 ${className}`}>
      <Canvas
        frameloop={active ? 'always' : 'never'}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        camera={camera ?? { position: [0, 0, 5], fov: 40 }}
        {...rest}
      >
        <WakeOnActive active={active} />
        {children}
      </Canvas>
    </div>
  );
}
