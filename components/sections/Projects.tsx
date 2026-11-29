'use client';
/**
 * Projects — large 3D-tilt cards with a WebGL image-distortion hover.
 * Checkmate Arena also hosts a slowly rotating low-poly 3D knight.
 */
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { projects, type Project } from '@/data/profile';
import SectionHeader from '@/components/ui/SectionHeader';
import TiltCard from '@/components/ui/TiltCard';
import DistortImage from '@/components/ui/DistortImage';
import Magnetic from '@/components/ui/Magnetic';
import { ArrowIcon } from '@/components/ui/Icons';
import { useNear } from '@/lib/hooks/useNear';
import { hasWebGL } from '@/lib/device';
import { fadeIn } from '@/lib/animations/reveal';

const ChessKnight = dynamic(() => import('@/components/three/ChessKnight'), { ssr: false });

function ProjectCard({ p, index }: { p: Project; index: number }) {
  const visual = useRef<HTMLDivElement>(null);
  const near = useNear(visual);
  const [gl, setGl] = useState(false);
  useEffect(() => setGl(hasWebGL() && !window.matchMedia('(prefers-reduced-motion: reduce)').matches), []);

  return (
    <TiltCard
      as="article"
      max={5}
      className={`glass neon-border group relative grid overflow-hidden rounded-3xl ${p.featured ? 'lg:grid-cols-[1.35fr_1fr]' : 'lg:grid-cols-[1fr_1.35fr]'}`}
      aria-labelledby={`proj-${p.slug}`}
    >
      <div ref={visual} className={`relative aspect-[16/10] overflow-hidden ${p.featured ? '' : 'lg:order-2'}`} data-cursor>
        <DistortImage src={p.cover} alt={`${p.name} — illustrative cover`} hoverRef={visual} />
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-void/80 via-transparent to-transparent" />
        {p.slug === 'checkmate-arena' && near && gl && (
          <div className="pointer-events-none absolute inset-y-0 right-0 w-[60%]" aria-hidden>
            <ChessKnight />
          </div>
        )}
      </div>

      <div className="flex flex-col justify-center gap-5 p-6 sm:p-10">
        <p className="font-mono text-xs uppercase tracking-widest text-ember">
          Project 0{index + 1} {p.featured && <span className="ml-2 rounded-full bg-mint/15 px-2 py-0.5 text-mint">Featured</span>}
        </p>
        <h3 id={`proj-${p.slug}`} className="font-display text-3xl font-bold text-ink sm:text-4xl lg:text-5xl [transform:translateZ(30px)]">
          {p.name}
        </h3>
        <p className="max-w-md text-ink-muted [transform:translateZ(20px)]">{p.description}</p>
        <ul className="flex flex-wrap gap-2" aria-label="Highlights">
          {p.stack.map((s) => (
            <li key={s} className="chip">
              {s}
            </li>
          ))}
        </ul>
        {p.href && (
          <div className="pt-2">
            <Magnetic>
              <a href={p.href} target="_blank" rel="noopener noreferrer" className="btn-primary">
                Live Demo <ArrowIcon />
                <span className="sr-only">(opens {p.name} in a new tab)</span>
              </a>
            </Magnetic>
          </div>
        )}
      </div>
    </TiltCard>
  );
}

export default function Projects() {
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => fadeIn(list.current!.children, list.current!, 60), []);
  return (
    <section id="projects" aria-labelledby="projects-title" className="section">
      <div className="container-x">
        <SectionHeader id="projects-title" index="06" eyebrow="Projects" title="Selected *projects.*" />
        <div ref={list} className="space-y-10 sm:space-y-14">
          {projects.map((p, i) => (
            <ProjectCard key={p.slug} p={p} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
