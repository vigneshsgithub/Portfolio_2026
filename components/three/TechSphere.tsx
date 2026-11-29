'use client';
/**
 * TechSphere — draggable 3D "universe" of the tech stack.
 *  • nodes on a Fibonacci sphere, connected to their nearest neighbours
 *  • labels are real DOM buttons (drei <Html>) → crisp text, focusable, tooltips
 *  • drag / swipe to spin with inertia, arrow keys when focused, idle auto-rotate
 *  • on first view the nodes burst outward from the centre (elastic ease)
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import gsap from 'gsap';
import SceneCanvas from './SceneCanvas';
import type { TechNode } from '@/data/profile';

const R = 2.15;

function fibonacciSphere(n: number) {
  const pts: THREE.Vector3[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const th = golden * i;
    pts.push(new THREE.Vector3(Math.cos(th) * r, y, Math.sin(th) * r));
  }
  return pts;
}

type Drag = { vx: number; vy: number; dragging: boolean };

function Universe({ nodes, drag }: { nodes: TechNode[]; drag: React.MutableRefObject<Drag> }) {
  const group = useRef<THREE.Group>(null!);
  const burst = useRef({ r: 0 });
  const [hovered, setHovered] = useState<number | null>(null);
  const dirs = useMemo(() => fibonacciSphere(nodes.length), [nodes.length]);
  const labelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dotRefs = useRef<(THREE.Mesh | null)[]>([]);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const { size, camera } = useThree();

  // Neighbour lines (each node → its 3 nearest), built once on the unit sphere.
  const lineGeo = useMemo(() => {
    const seg: number[] = [];
    dirs.forEach((a, i) => {
      dirs
        .map((b, j) => ({ j, d: a.distanceTo(b) }))
        .filter((o) => o.j > i)
        .sort((x, y) => x.d - y.d)
        .slice(0, 3)
        .forEach(({ j }) => seg.push(a.x, a.y, a.z, dirs[j].x, dirs[j].y, dirs[j].z));
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(seg, 3));
    return g;
  }, [dirs]);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      burst.current.r = 1;
      return;
    }
    const t = gsap.to(burst.current, { r: 1, duration: 1.8, ease: 'elastic.out(1, 0.55)', delay: 0.15 });
    return () => {
      t.kill();
    };
  }, []);

  useFrame((s, dt) => {
    dt = Math.min(dt, 1 / 30);
    // Pull the camera back on narrow screens so edge labels aren't clipped.
    camera.position.z = THREE.MathUtils.lerp(8.2, 6.2, THREE.MathUtils.clamp((size.width - 320) / 260, 0, 1));
    const d = drag.current;
    if (!d.dragging) {
      d.vx *= Math.exp(-dt * 2.5);
      d.vy *= Math.exp(-dt * 2.5);
    }
    const auto = d.dragging || Math.abs(d.vx) > 0.02 ? 0 : 0.12;
    group.current.rotation.y += (d.vx + auto) * dt;
    group.current.rotation.x = THREE.MathUtils.clamp(group.current.rotation.x + d.vy * dt, -0.9, 0.9);

    const r = burst.current.r;
    group.current.scale.setScalar(Math.max(0.0001, r));

    // Depth cue: labels on the far side fade and stop catching the pointer.
    dirs.forEach((dir, i) => {
      tmp.copy(dir).multiplyScalar(R).applyMatrix4(group.current.matrixWorld);
      const depth = THREE.MathUtils.clamp((tmp.z + R) / (2 * R), 0, 1); // 0 back … 1 front
      const el = labelRefs.current[i];
      if (el) {
        el.style.opacity = String(0.18 + depth * 0.82);
        el.style.pointerEvents = depth > 0.35 ? 'auto' : 'none';
        el.style.filter = depth < 0.35 ? 'blur(1px)' : 'none';
      }
      const dot = dotRefs.current[i];
      if (dot) dot.scale.setScalar(hovered === i ? 2.4 : 1);
    });
  });

  return (
    <group ref={group}>
      {/* faint wire shell + core */}
      <mesh>
        <icosahedronGeometry args={[R * 0.985, 2]} />
        <meshBasicMaterial color="#FF5A1F" wireframe transparent opacity={0.06} />
      </mesh>
      <mesh>
        <icosahedronGeometry args={[0.22, 1]} />
        <meshBasicMaterial color="#FFD27A" wireframe transparent opacity={0.7} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshBasicMaterial color="#FF5A1F" />
      </mesh>
      <lineSegments geometry={lineGeo} scale={R}>
        <lineBasicMaterial color="#FF5A1F" transparent opacity={0.18} blending={THREE.AdditiveBlending} depthWrite={false} />
      </lineSegments>

      {nodes.map((n, i) => {
        const p = dirs[i].clone().multiplyScalar(R);
        return (
          <group key={n.name} position={p}>
            <mesh ref={(m) => {
                dotRefs.current[i] = m;
              }}>
              <sphereGeometry args={[0.045, 10, 10]} />
              <meshBasicMaterial color={n.color} />
            </mesh>
            <Html center zIndexRange={[20, 0]} style={{ transition: 'opacity .2s' }}>
              <div ref={(el) => {
                  labelRefs.current[i] = el;
                }} className="relative">
                <button
                  type="button"
                  onPointerEnter={() => setHovered(i)}
                  onPointerLeave={() => setHovered((h) => (h === i ? null : h))}
                  onFocus={() => setHovered(i)}
                  onBlur={() => setHovered((h) => (h === i ? null : h))}
                  className={`whitespace-nowrap rounded-full border px-2.5 py-1 font-mono text-[11px] transition-all duration-200 sm:text-xs ${
                    hovered === i ? 'scale-125 border-ember bg-void/90 text-white shadow-neon' : 'border-white/10 bg-void/70 text-ink-muted'
                  }`}
                  style={{ borderColor: hovered === i ? n.color : undefined }}
                  aria-describedby={hovered === i ? `tip-${i}` : undefined}
                >
                  <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full align-middle" style={{ background: n.color }} aria-hidden />
                  {n.name}
                </button>
                {hovered === i && (
                  <div
                    id={`tip-${i}`}
                    role="tooltip"
                    className="glass pointer-events-none absolute left-1/2 top-full z-10 mt-2 w-max max-w-[200px] -translate-x-1/2 rounded-lg px-3 py-2 text-center font-mono text-[11px] text-ink"
                  >
                    <span className="block text-[10px] uppercase tracking-widest text-ember">{n.group}</span>
                    {n.note}
                  </div>
                )}
              </div>
            </Html>
          </group>
        );
      })}
    </group>
  );
}

export default function TechSphere({ nodes }: { nodes: TechNode[] }) {
  const drag = useRef<Drag>({ vx: 0, vy: 0, dragging: false });
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrap.current!;
    let last = { x: 0, y: 0, t: 0 };
    const down = (e: PointerEvent) => {
      if ((e.target as Element).closest('button')) return;
      drag.current.dragging = true;
      last = { x: e.clientX, y: e.clientY, t: performance.now() };
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!drag.current.dragging) return;
      const now = performance.now();
      const dt = Math.max(1, now - last.t) / 1000;
      drag.current.vx = ((e.clientX - last.x) / dt) * 0.006;
      drag.current.vy = ((e.clientY - last.y) / dt) * 0.004;
      last = { x: e.clientX, y: e.clientY, t: now };
    };
    const up = () => (drag.current.dragging = false);
    const key = (e: KeyboardEvent) => {
      const k = { ArrowLeft: [-1.5, 0], ArrowRight: [1.5, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!k) return;
      e.preventDefault();
      drag.current.vx += k[0];
      drag.current.vy += k[1];
    };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('keydown', key);
    return () => {
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      el.removeEventListener('keydown', key);
    };
  }, []);

  return (
    <div
      ref={wrap}
      tabIndex={0}
      role="group"
      aria-label="Interactive tech stack sphere. Drag, or use arrow keys, to rotate."
      className="absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing"
      data-cursor
    >
      <SceneCanvas camera={{ position: [0, 0, 6.2], fov: 45 }}>
        <Universe nodes={nodes} drag={drag} />
      </SceneCanvas>
    </div>
  );
}
