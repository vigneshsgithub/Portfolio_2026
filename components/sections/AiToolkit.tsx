'use client';
/**
 * AI toolkit — a terminal that types out the spec → agent → review → test → ship
 * workflow when it scrolls into view, plus holographic, tilting tool cards.
 */
import { useEffect, useRef, useState } from 'react';
import { aiToolkit } from '@/data/profile';
import SectionHeader from '@/components/ui/SectionHeader';
import TiltCard from '@/components/ui/TiltCard';
import { useInView } from '@/lib/hooks/useInView';
import { fadeIn } from '@/lib/animations/reveal';

function Terminal() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, rootMargin: '-15% 0px' });
  const [lines, setLines] = useState<{ cmd: string; out: string; done: boolean }[]>([]);
  const [stage, setStage] = useState(-1);

  useEffect(() => {
    if (!inView) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setLines(aiToolkit.terminal.map((l) => ({ ...l, done: true })));
      setStage(aiToolkit.workflow.length - 1);
      return;
    }
    let cancelled = false;
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
    (async () => {
      for (let i = 0; i < aiToolkit.terminal.length; i++) {
        const l = aiToolkit.terminal[i];
        setStage(i);
        for (let c = 1; c <= l.cmd.length; c++) {
          if (cancelled) return;
          setLines((prev) => [...prev.slice(0, i), { cmd: l.cmd.slice(0, c), out: '', done: false }]);
          await sleep(32 + Math.random() * 40);
        }
        await sleep(250);
        if (cancelled) return;
        setLines((prev) => [...prev.slice(0, i), { cmd: l.cmd, out: l.out, done: true }]);
        await sleep(450);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [inView]);

  return (
    <div ref={ref} className="glass neon-border overflow-hidden rounded-2xl">
      <div className="flex items-center gap-2 border-b border-white/5 px-4 py-3">
        <span className="h-2.5 w-2.5 rounded-full bg-mint/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-ember/70" />
        <span className="ml-3 font-mono text-[11px] text-ink-dim">vignesh@ai-native: ~/workflow</span>
      </div>
      {/* Workflow pipeline */}
      <ol className="flex flex-wrap items-center gap-2 border-b border-white/5 px-4 py-3 font-mono text-[11px] uppercase tracking-wider sm:px-6" aria-label="Workflow: spec, agent, review, test, ship">
        {aiToolkit.workflow.map((w, i) => (
          <li key={w} className="flex items-center gap-2">
            <span className={`rounded-full px-2.5 py-1 transition-colors duration-300 ${i <= stage ? 'bg-ember/15 text-ember ring-1 ring-ember/50' : 'text-ink-dim ring-1 ring-white/10'}`}>{w}</span>
            {i < aiToolkit.workflow.length - 1 && <span className={i < stage ? 'text-ember' : 'text-ink-dim'} aria-hidden>→</span>}
          </li>
        ))}
      </ol>
      <div className="min-h-[260px] space-y-3 p-4 font-mono text-[13px] leading-relaxed sm:p-6 sm:text-sm" aria-live="off">
        {lines.map((l, i) => (
          <div key={i}>
            <p className="text-ink">
              <span className="text-ember">❯ </span>
              <span className={!l.done && i === lines.length - 1 ? 'caret' : ''}>{l.cmd}</span>
            </p>
            {l.out && <p className={l.out.startsWith('✓') ? 'text-ember' : 'text-ink-muted'}>{l.out}</p>}
          </div>
        ))}
        {/* Screen-reader version of the whole transcript */}
        <ol className="sr-only">
          {aiToolkit.terminal.map((l) => (
            <li key={l.cmd}>
              {l.cmd} {l.out}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

export default function AiToolkit() {
  const grid = useRef<HTMLUListElement>(null);
  useEffect(() => fadeIn(grid.current!.children, grid.current!), []);
  return (
    <section id="ai" aria-labelledby="ai-title" className="section">
      <div className="container-x">
        <SectionHeader
          id="ai-title"
          index="05"
          eyebrow="AI-native"
          title="Agents write. *I verify.*"
          intro="I use AI coding agents every day — and every change still goes through review and testing before it ships."
        />
        <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
          <Terminal />
          <ul ref={grid} className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {aiToolkit.tools.map((t) => (
              <li key={t.name}>
                <TiltCard className="holo glass relative h-full rounded-xl p-4 transition-colors hover:border-ember/40" max={12}>
                  <p className="font-display text-[15px] font-semibold text-ink [transform:translateZ(24px)]">{t.name}</p>
                  <p className="mt-1.5 font-mono text-[11px] leading-snug text-ink-muted [transform:translateZ(14px)]">{t.note}</p>
                </TiltCard>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
