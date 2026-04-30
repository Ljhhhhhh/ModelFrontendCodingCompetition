import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Text, OrbitControls, Float } from '@react-three/drei';
import type { HealthSceneData } from '../types';
import * as THREE from 'three';

type HealthScene3DProps = {
  data: HealthSceneData;
};

function CoreSphere({ scale, healthScore }: { scale: number; healthScore: number }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const color = useMemo(() => {
    if (healthScore >= 70) return new THREE.Color('#34d399');
    if (healthScore >= 40) return new THREE.Color('#fbbf24');
    return new THREE.Color('#fb7185');
  }, [healthScore]);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.3;
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.2) * 0.1;
    }
  });

  return (
    <mesh ref={meshRef} scale={[scale, scale, scale]}>
      <icosahedronGeometry args={[1, 2]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.3} roughness={0.3} metalness={0.6} />
    </mesh>
  );
}

function OrbitingNode({ position, index, motionIntensity }: { position: THREE.Vector3; index: number; motionIntensity: number }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const initialY = position.y;

  useFrame((state) => {
    if (meshRef.current) {
      const t = state.clock.elapsedTime * (0.5 + motionIntensity) + index * 1.2;
      meshRef.current.position.y = initialY + Math.sin(t) * 0.3 * (1 + motionIntensity);
      meshRef.current.rotation.x = t;
      meshRef.current.rotation.z = t * 0.5;
    }
  });

  return (
    <mesh ref={meshRef} position={position}>
      <octahedronGeometry args={[0.15, 0]} />
      <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={0.5} roughness={0.4} />
    </mesh>
  );
}

function OrbitRing({ radius, motionIntensity }: { radius: number; motionIntensity: number }) {
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (ringRef.current) {
      ringRef.current.rotation.x = Math.PI / 2 + Math.sin(state.clock.elapsedTime * motionIntensity * 0.3) * 0.15;
      ringRef.current.rotation.z = state.clock.elapsedTime * 0.1;
    }
  });

  return (
    <mesh ref={ringRef}>
      <torusGeometry args={[radius, 0.02, 8, 64]} />
      <meshStandardMaterial color="#64748b" transparent opacity={0.4} />
    </mesh>
  );
}

function SceneContent({ data }: { data: HealthSceneData }) {
  const nodes = useMemo(() => {
    const result: { position: THREE.Vector3; orbit: number }[] = [];
    for (let i = 0; i < data.nodeCount; i++) {
      const orbit = 1.5 + (i % 3) * 0.6;
      const angle = (i / data.nodeCount) * Math.PI * 2 + i * 0.3;
      const x = Math.cos(angle) * orbit;
      const z = Math.sin(angle) * orbit;
      const y = (i % 3 - 1) * 0.4;
      result.push({ position: new THREE.Vector3(x, y, z), orbit });
    }
    return result;
  }, [data.nodeCount]);

  return (
    <>
      <ambientLight intensity={0.4} />
      <pointLight position={[10, 10, 10]} intensity={0.8} />
      <pointLight position={[-10, -5, -10]} intensity={0.3} />
      <CoreSphere scale={data.coreScale} healthScore={data.healthScore} />
      <OrbitRing radius={1.5} motionIntensity={data.motionIntensity} />
      <OrbitRing radius={2.1} motionIntensity={data.motionIntensity} />
      <OrbitRing radius={2.7} motionIntensity={data.motionIntensity} />
      {nodes.map((node, i) => (
        <Float key={i} speed={1 + data.motionIntensity} rotationIntensity={0.3} floatIntensity={0.3}>
          <OrbitingNode position={node.position} index={i} motionIntensity={data.motionIntensity} />
        </Float>
      ))}
      <Text
        position={[0, -1.8, 0]}
        fontSize={0.22}
        color="var(--text)"
        anchorX="center"
        anchorY="middle"
      >
        {`Health: ${data.healthScore}%`}
      </Text>
      <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.5} />
    </>
  );
}

export default function HealthScene3D({ data }: HealthScene3DProps) {
  if (data.totalTasks === 0) {
    return (
      <div className="flex h-full items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
        <p className="text-[var(--muted)] text-sm">No data for 3D visualization</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden" style={{ height: 360 }}>
      <div className="px-4 pt-3 pb-1">
        <h3 className="text-sm font-semibold text-[var(--text)]">Project Health</h3>
        <p className="text-xs text-[var(--muted)]">
          Score: {data.healthScore} | Risk tasks: {data.riskTasks} | Nodes: {data.nodeCount}
        </p>
      </div>
      <Canvas
        camera={{ position: [0, 2, 5], fov: 50 }}
        style={{ height: 300 }}
        gl={{ alpha: true }}
      >
        <SceneContent data={data} />
      </Canvas>
    </div>
  );
}