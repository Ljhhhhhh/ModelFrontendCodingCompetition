import { useRef, useMemo, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Text, OrbitControls, Sphere } from "@react-three/drei";
import * as THREE from "three";
import type { HealthSceneData } from "../types";
import { DICT } from "../i18n";

type HealthScene3DProps = {
  data: HealthSceneData;
};

function CoreSphere({ scale, riskTasks }: { scale: number; riskTasks: number }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((_state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.3;
      meshRef.current.rotation.x += delta * 0.1;
    }
  });

  const color = useMemo(() => {
    if (riskTasks >= 4) return new THREE.Color("#ef4444");
    if (riskTasks >= 2) return new THREE.Color("#f59e0b");
    return new THREE.Color("#38bdf8");
  }, [riskTasks]);

  return (
    <mesh
      ref={meshRef}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <icosahedronGeometry args={[scale * 1.2, 1]} />
      <meshStandardMaterial
        color={hovered ? color.multiplyScalar(1.3) : color}
        wireframe={false}
        roughness={0.3}
        metalness={0.1}
        emissive={hovered ? color : new THREE.Color("#000000")}
        emissiveIntensity={hovered ? 0.4 : 0.1}
      />
    </mesh>
  );
}

function OrbitNodes({
  count,
  motionIntensity,
  scale,
}: {
  count: number;
  motionIntensity: number;
  scale: number;
}) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * motionIntensity * 0.5;
      groupRef.current.rotation.z += delta * motionIntensity * 0.2;
    }
  });

  const nodes = useMemo(() => {
    const result: { pos: [number, number, number]; size: number; color: string }[] = [];
    const radius = scale * 2.5;
    for (let i = 0; i < count; i++) {
      const theta = (i / count) * Math.PI * 2;
      const phi = (i / count) * Math.PI;
      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.sin(phi) * Math.sin(theta);
      const z = radius * Math.cos(phi);
      result.push({
        pos: [x, y, z],
        size: 0.08 + Math.random() * 0.12,
        color: i % 3 === 0 ? "#38bdf8" : i % 3 === 1 ? "#34d399" : "#a78bfa",
      });
    }
    return result;
  }, [count, scale]);

  return (
    <group ref={groupRef}>
      {nodes.map((node, i) => (
        <mesh key={i} position={node.pos}>
          <sphereGeometry args={[node.size, 8, 8]} />
          <meshStandardMaterial
            color={node.color}
            roughness={0.2}
            emissive={node.color}
            emissiveIntensity={0.3}
          />
        </mesh>
      ))}
    </group>
  );
}

function Pillars({ count, scale, riskTasks }: { count: number; scale: number; riskTasks: number }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.15;
    }
  });

  const pillars = useMemo(() => {
    const result: { pos: [number, number, number]; h: number; color: string }[] = [];
    const radius = scale * 3.5;
    for (let i = 0; i < Math.min(count, 12); i++) {
      const angle = (i / Math.min(count, 12)) * Math.PI * 2;
      const x = radius * Math.cos(angle);
      const z = radius * Math.sin(angle);
      const height = 0.3 + Math.random() * scale * 1.5;
      const r = riskTasks > 2 ? "#ef4444" : riskTasks > 1 ? "#f59e0b" : "#38bdf8";
      result.push({ pos: [x, height / 2 - scale * 0.3, z], h: height, color: r });
    }
    return result;
  }, [count, scale, riskTasks]);

  return (
    <group ref={groupRef}>
      {pillars.map((p, i) => (
        <mesh key={i} position={p.pos}>
          <boxGeometry args={[0.08, p.h, 0.08]} />
          <meshStandardMaterial
            color={p.color}
            roughness={0.4}
            emissive={p.color}
            emissiveIntensity={0.2}
          />
        </mesh>
      ))}
    </group>
  );
}

export default function HealthScene3D({ data }: HealthScene3DProps) {
  if (data.totalTasks === 0) {
    return (
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-4 h-full flex items-center justify-center">
        <p className="text-[var(--muted)] text-sm">{DICT.health3d.idleState}</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] overflow-hidden">
      <div className="p-4 pb-0">
        <h3 className="text-xs font-semibold text-[var(--text)] uppercase tracking-wide">
          {DICT.health3d.label}
        </h3>
      </div>
      <div className="h-[320px] relative">
        <Canvas camera={{ position: [0, 1, 6], fov: 50 }} gl={{ alpha: true, antialias: true }}>
          <ambientLight intensity={0.4} />
          <pointLight position={[5, 5, 5]} intensity={0.8} />
          <pointLight position={[-5, -2, -5]} intensity={0.3} color="#38bdf8" />
          <CoreSphere scale={data.coreScale} riskTasks={data.riskTasks} />
          <OrbitNodes count={data.nodeCount} motionIntensity={data.motionIntensity} scale={data.coreScale} />
          <Pillars count={data.nodeCount} scale={data.coreScale} riskTasks={data.riskTasks} />
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            rotateSpeed={0.5}
            minPolarAngle={Math.PI / 3}
            maxPolarAngle={Math.PI * 2 / 3}
          />
        </Canvas>
      </div>
      <div className="p-4 pt-0 grid grid-cols-3 gap-2 text-center">
        <div>
          <p className="text-[10px] text-[var(--muted)]">{DICT.health3d.score}</p>
          <p className="text-lg font-bold text-[var(--accent)]">{data.healthScore}</p>
        </div>
        <div>
          <p className="text-[10px] text-[var(--muted)]">{DICT.health3d.riskTasks}</p>
          <p className="text-lg font-bold text-[var(--danger)]">{data.riskTasks}</p>
        </div>
        <div>
          <p className="text-[10px] text-[var(--muted)]">{DICT.health3d.nodes}</p>
          <p className="text-lg font-bold text-[var(--text)]">{data.nodeCount}</p>
        </div>
      </div>
    </div>
  );
}
