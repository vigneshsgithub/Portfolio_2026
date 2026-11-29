'use client';
/** Beyond code — chess, badminton and fitness as floating 3D objects with spring bobbing. */
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { beyond } from '@/data/profile';
import SectionHeader from '@/components/ui/SectionHeader';
import { useNear } from '@/lib/hooks/useNear';
import { hasWebGL } from '@/lib/device';
import { fadeIn } from '@/lib/animations/reveal';

const BeyondObject = dynamic(() => import('@/components/three/BeyondObject'), { ssr: false });

const fallbackGlyph = { chess: '♟', badminton: '🏸', fitness: '🏋' } as const;

function Card({ item }: { item: (typeof beyond)[number] }) {
  const ref = useRef<HTMLLIElement>(null);
  const impulse = useRef(0);
  const near = useNear(ref);
  const [gl, setGl] = useState(false);
  useEffect(() => setGl(hasWebGL() && !window.matchMedia('(prefers-reduced-motion: reduce)').matches), []);
  const kick = () => (impulse.current += 3.2);
  return (
    <li ref={ref} onPointerEnter={kick} onPointerDown={kick} className="glass neon-border group relative overflow-hidden rounded-2xl">
      <div className="relative h-56 sm:h-64">
        {near && gl ? (
          <BeyondObject kind={item.key} impulse={impulse} />
        ) : (
          <div className="grid h-full place-items-center text-6xl" aria-hidden>
            {fallbackGlyph[item.key]}
          </div>
        )}
        <div aria-hidden className="pointer-events-none absolute bottom-6 left-1/2 h-4 w-1/2 -translate-x-1/2 rounded-full bg-ember/20 blur-xl" />
      </div>
      <div className="border-t border-white/5 p-6">
        <h3 className="font-display text-2xl font-bold text-ink">{item.title}</h3>
        <p className="mt-1 text-sm text-ink-muted">{item.blurb}</p>
      </div>
    </li>
  );
}

export default function BeyondCode() {
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => fadeIn(list.current!.children, list.current!), []);
  return (
    <section id="beyond" aria-labelledby="beyond-title" className="section">
      <div className="container-x">
        <SectionHeader id="beyond-title" index="08" eyebrow="Beyond code" title="Off the *keyboard.*" />
        <ul ref={list} className="grid gap-5 md:grid-cols-3">
          {beyond.map((b) => (
            <Card key={b.key} item={b} />
          ))}
        </ul>
      </div>
    </section>
  );
}
