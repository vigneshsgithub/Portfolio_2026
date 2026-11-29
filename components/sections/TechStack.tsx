'use client';
/** Tech stack universe — lazy-mounted 3D sphere + an accessible grouped list. */
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { techStack } from '@/data/profile';
import SectionHeader from '@/components/ui/SectionHeader';
import { useNear } from '@/lib/hooks/useNear';
import { useReducedMotion } from '@/lib/hooks/useReducedMotion';
import { hasWebGL } from '@/lib/device';
import { fadeIn } from '@/lib/animations/reveal';

const TechSphere = dynamic(() => import('@/components/three/TechSphere'), { ssr: false });

const groups: { key: (typeof techStack)[number]['group']; label: string }[] = [
  { key: 'core', label: 'Core' },
  { key: 'styling', label: 'Styling' },
  { key: 'backend', label: 'APIs & data' },
  { key: 'tooling', label: 'Tooling' },
  { key: 'practice', label: 'Practices' },
];

export default function TechStack() {
  const stage = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const near = useNear(stage);
  const reduced = useReducedMotion();
  const [gl, setGl] = useState(false);
  useEffect(() => setGl(hasWebGL()), []);
  useEffect(() => fadeIn(list.current!.querySelectorAll('[data-group]'), list.current!), []);

  const show3d = near && gl && !reduced;

  return (
    <section id="stack" aria-labelledby="stack-title" className="section">
      <div className="container-x">
        <SectionHeader id="stack-title" index="04" eyebrow="Tech stack" title="A universe of *tools.*" intro="Drag the sphere to explore. Hover a node for context." />
        <div className="grid items-center gap-10 lg:grid-cols-[1.25fr_1fr]">
          <div ref={stage} className="relative mx-auto aspect-square w-full max-w-[640px]">
            <div aria-hidden className="absolute inset-[12%] rounded-full bg-[radial-gradient(circle,rgba(255,176,0,.25),transparent_65%)] blur-2xl" />
            {show3d ? (
              <TechSphere nodes={techStack} />
            ) : (
              <div className="absolute inset-0 grid place-items-center">
                <div className="h-3/4 w-3/4 rounded-full border border-ember/20 shadow-[inset_0_0_80px_rgba(255,90,31,.12)]" />
              </div>
            )}
          </div>

          <div ref={list} className="space-y-6">
            {groups.map((g) => (
              <div data-group key={g.key}>
                <h3 className="mb-3 font-mono text-[11px] uppercase tracking-[0.25em] text-ink-dim">{g.label}</h3>
                <ul className="flex flex-wrap gap-2">
                  {techStack
                    .filter((t) => t.group === g.key)
                    .map((t) => (
                      <li key={t.name} className="chip gap-2 text-ink">
                        <span className="h-1.5 w-1.5 rounded-full" style={{ background: t.color }} aria-hidden />
                        {t.name}
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
