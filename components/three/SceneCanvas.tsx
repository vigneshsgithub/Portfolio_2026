'use client';
/**
 * SceneCanvas — shared R3F Canvas for the small section scenes.
 * Transparent, dpr [1,2], antialiased, and paused (frameloop 'never') while
 * off-screen or while the tab is hidden.
 */
import { ReactNode, useRef } from 'react';
import { Canvas, CanvasProps } from '@react-three/fiber';
import { useInView, usePageVisible } from '@/lib/hooks/useInView';

export default function SceneCanvas({ children, className = '', camera, ...rest }: { children: ReactNode; className?: string } & Partial<CanvasProps>) {
  const wrap = useRef<HTMLDivElement>(null);
  const inView = useInView(wrap, { rootMargin: '80px' });
  const visible = usePageVisible();
  return (
    <div ref={wrap} className={`absolute inset-0 ${className}`}>
      <Canvas
        frameloop={inView && visible ? 'always' : 'never'}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        camera={camera ?? { position: [0, 0, 5], fov: 40 }}
        {...rest}
      >
        {children}
      </Canvas>
    </div>
  );
}
