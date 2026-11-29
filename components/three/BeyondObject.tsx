'use client';
/**
 * BeyondObject — floating procedural 3D icons for the "Beyond code" section
 * (chess pawn, shuttlecock, dumbbell). Bobbing is a damped spring: hovering
 * or tapping the card gives the object an upward impulse, after which it
 * settles back into its idle float — "physics-like" without a physics engine.
 */
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Edges } from '@react-three/drei';
import SceneCanvas from './SceneCanvas';

type Kind = 'chess' | 'badminton' | 'fitness';

const mat = { color: '#22180f', metalness: 0.6, roughness: 0.3, flatShading: true } as const;

function Pawn() {
  const geo = useMemo(() => {
    const p = [[0, 0], [0.5, 0], [0.5, 0.1], [0.4, 0.16], [0.36, 0.24], [0.22, 0.34], [0.16, 0.7], [0.3, 0.76], [0.3, 0.8], [0.14, 0.84]].map(
      ([x, y]) => new THREE.Vector2(x, y),
    );
    return new THREE.LatheGeometry(p, 12);
  }, []);
  return (
    <group position={[0, -0.6, 0]}>
      <mesh geometry={geo}>
        <meshStandardMaterial {...mat} />
        <Edges threshold={20} color="#FF5A1F" />
      </mesh>
      <mesh position={[0, 1.0, 0]}>
        <icosahedronGeometry args={[0.24, 1]} />
        <meshStandardMaterial {...mat} />
        <Edges color="#FF5A1F" />
      </mesh>
    </group>
  );
}

function Shuttlecock() {
  return (
    <group rotation={[0, 0, 0.5]} position={[0, -0.1, 0]}>
      <mesh position={[0, -0.55, 0]} rotation={[Math.PI, 0, 0]}>
        <sphereGeometry args={[0.22, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#F3EBDD" roughness={0.6} flatShading />
      </mesh>
      <mesh position={[0, -0.55, 0]}>
        <cylinderGeometry args={[0.22, 0.22, 0.08, 10]} />
        <meshStandardMaterial color="#FFB000" emissive="#FFB000" emissiveIntensity={0.4} />
      </mesh>
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.56, 0.21, 1.0, 16, 1, true]} />
        <meshStandardMaterial color="#1c140e" transparent opacity={0.55} side={THREE.DoubleSide} flatShading />
        <Edges threshold={1} color="#FF5A1F" />
      </mesh>
    </group>
  );
}

function Dumbbell() {
  return (
    <group rotation={[0.3, 0, Math.PI / 2.6]}>
      <mesh>
        <cylinderGeometry args={[0.06, 0.06, 1.5, 8]} />
        <meshStandardMaterial color="#A89F92" metalness={0.9} roughness={0.25} />
      </mesh>
      {[-0.55, -0.42, 0.42, 0.55].map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <cylinderGeometry args={[Math.abs(y) > 0.5 ? 0.3 : 0.38, Math.abs(y) > 0.5 ? 0.3 : 0.38, 0.11, 8]} />
          <meshStandardMaterial {...mat} />
          <Edges color={Math.abs(y) > 0.5 ? '#3DF5C8' : '#FF5A1F'} />
        </mesh>
      ))}
    </group>
  );
}

function Floater({ kind, impulse }: { kind: Kind; impulse: React.MutableRefObject<number> }) {
  const g = useRef<THREE.Group>(null!);
  const sp = useRef({ y: 0, v: 0 });
  const phase = useMemo(() => Math.random() * 10, []);
  useFrame((s, dt) => {
    dt = Math.min(dt, 1 / 30);
    const t = s.clock.elapsedTime + phase;
    if (impulse.current) {
      sp.current.v += impulse.current;
      impulse.current = 0;
    }
    // Damped spring toward 0 (k = 40, c = 5)
    sp.current.v += (-40 * sp.current.y - 5 * sp.current.v) * dt;
    sp.current.y += sp.current.v * dt;
    g.current.position.y = Math.sin(t * 1.3) * 0.08 + sp.current.y;
    g.current.rotation.y += dt * (0.4 + Math.abs(sp.current.v) * 0.8);
    g.current.rotation.z = Math.sin(t * 0.9) * 0.08 + sp.current.v * 0.05;
  });
  return <group ref={g}>{kind === 'chess' ? <Pawn /> : kind === 'badminton' ? <Shuttlecock /> : <Dumbbell />}</group>;
}

export default function BeyondObject({ kind, impulse }: { kind: Kind; impulse: React.MutableRefObject<number> }) {
  return (
    <SceneCanvas camera={{ position: [0, 0, 3.4], fov: 38 }}>
      <ambientLight intensity={0.4} />
      <directionalLight position={[2, 3, 3]} intensity={1.5} />
      <pointLight position={[-2, 0, 2]} intensity={5} color="#FFB000" />
      <pointLight position={[2, -1, 2]} intensity={4} color="#FF5A1F" />
      <Floater kind={kind} impulse={impulse} />
    </SceneCanvas>
  );
}
