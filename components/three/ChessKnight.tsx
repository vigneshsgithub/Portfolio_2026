'use client';
/**
 * ChessKnight — procedural low-poly knight for the Checkmate Arena card.
 * Head = extruded side-profile Shape with a single bevel segment and
 * curveSegments 1 (faceted look); pedestal = 10-sided lathe. Flat shading,
 * dark metallic body + neon edges, slowly rotating.
 */
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Edges } from '@react-three/drei';
import SceneCanvas from './SceneCanvas';

function useKnightGeometry() {
  return useMemo(() => {
    // Side profile of the knight (facing +x), roughly 1.25 units tall.
    const pts: [number, number][] = [
      [-0.36, 0], [0.36, 0], [0.3, 0.14], [0.17, 0.34], [0.26, 0.52], [0.46, 0.64], [0.56, 0.74],
      [0.55, 0.85], [0.4, 0.94], [0.24, 1.0], [0.2, 1.16], [0.1, 1.06], [0.02, 1.22], [-0.1, 1.04],
      [-0.24, 0.86], [-0.33, 0.6], [-0.32, 0.36], [-0.26, 0.18],
    ];
    const shape = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
    const head = new THREE.ExtrudeGeometry(shape, {
      depth: 0.4,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.04,
      bevelSegments: 1,
      curveSegments: 1,
    });
    head.translate(0, 0, -0.2);
    head.computeVertexNormals();

    const lathePts = [
      [0, 0], [0.56, 0], [0.56, 0.09], [0.46, 0.13], [0.43, 0.22], [0.36, 0.27], [0.3, 0.3], [0, 0.3],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    const base = new THREE.LatheGeometry(lathePts, 10);
    return { head, base };
  }, []);
}

function Knight() {
  const group = useRef<THREE.Group>(null!);
  const { head, base } = useKnightGeometry();
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    // Slow swaying turntable around the recognisable side profile
    // (never fully edge-on, where an extruded silhouette reads as a slab).
    group.current.rotation.y = -0.45 + Math.sin(t * 0.4) * 0.8;
    group.current.position.y = -0.8 + Math.sin(t * 1.2) * 0.05;
  });
  return (
    <group ref={group} rotation={[0.08, 0, 0]}>
      <mesh geometry={base}>
        <meshStandardMaterial color="#1c140e" metalness={0.7} roughness={0.32} flatShading />
        <Edges threshold={20} color="#FF5A1F" />
      </mesh>
      <mesh geometry={head} position={[0, 0.3, 0]}>
        <meshStandardMaterial color="#22180f" metalness={0.65} roughness={0.28} flatShading emissive="#3a1405" emissiveIntensity={0.6} />
        <Edges threshold={15} color="#FF8A5C" />
      </mesh>
      {/* Eye */}
      <mesh position={[0.3, 1.12, 0.23]}>
        <sphereGeometry args={[0.025, 6, 6]} />
        <meshBasicMaterial color="#3DF5C8" />
      </mesh>
    </group>
  );
}

export default function ChessKnight() {
  return (
    <SceneCanvas camera={{ position: [0, 0.15, 5.2], fov: 35 }}>
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 4, 2]} intensity={1.6} color="#ffffff" />
      <pointLight position={[-2, 1, 2]} intensity={6} color="#FFB000" />
      <pointLight position={[2, -1, 2]} intensity={5} color="#FF5A1F" />
      <Knight />
    </SceneCanvas>
  );
}
