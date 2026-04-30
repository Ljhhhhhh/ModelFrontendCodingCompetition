import { useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { Group, Mesh } from "three";
import { useCommandCenter } from "../appContext";
import type { HealthSceneData } from "../types";
import { EmptyState } from "./EmptyState";

function Core({ data, color }: { data: HealthSceneData; color: string }) {
  const ref = useRef<Mesh>(null);

  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * (0.35 + data.motionIntensity * 0.12);
      ref.current.rotation.x += delta * 0.08;
    }
  });

  return (
    <mesh ref={ref} scale={data.coreScale}>
      <icosahedronGeometry args={[0.82, 2]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.28 + data.healthScore / 240} roughness={0.42} metalness={0.2} />
    </mesh>
  );
}

function OrbitNodes({ data, setHovered }: { data: HealthSceneData; setHovered: (value: string | null) => void }) {
  const groupRef = useRef<Group>(null);
  const nodes = useMemo(() => {
    return Array.from({ length: data.nodeCount }, (_, index) => {
      const angle = (index / data.nodeCount) * Math.PI * 2;
      const radius = 2.05 + (index % 3) * 0.22;
      const y = ((index % 5) - 2) * 0.14;
      return {
        id: index,
        position: [Math.cos(angle) * radius, y, Math.sin(angle) * radius] as [number, number, number],
        size: index < data.doneTasks ? 0.16 : 0.11,
        color: index < data.riskTasks ? "#e11d48" : index < data.urgentTasks + data.riskTasks ? "#f59e0b" : "#38bdf8"
      };
    });
  }, [data.doneTasks, data.nodeCount, data.riskTasks, data.urgentTasks]);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * data.motionIntensity * 0.25;
    }
  });

  return (
    <group ref={groupRef}>
      {nodes.map((node) => (
        <mesh
          key={node.id}
          position={node.position}
          onPointerOver={(event) => {
            event.stopPropagation();
            setHovered(node.color === "#e11d48" ? "Risk node" : "Workstream node");
          }}
          onPointerOut={() => setHovered(null)}
        >
          <sphereGeometry args={[node.size, 18, 18]} />
          <meshStandardMaterial color={node.color} emissive={node.color} emissiveIntensity={0.2} />
        </mesh>
      ))}
    </group>
  );
}

function OrbitRings({ riskTasks }: { riskTasks: number }) {
  const ref = useRef<Mesh>(null);
  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.z += delta * 0.15;
    }
  });

  return (
    <mesh ref={ref} rotation={[Math.PI / 2.8, 0, 0]}>
      <torusGeometry args={[2.25, 0.018 + riskTasks * 0.002, 12, 120]} />
      <meshStandardMaterial color={riskTasks > 2 ? "#e11d48" : "#38bdf8"} emissive={riskTasks > 2 ? "#e11d48" : "#38bdf8"} emissiveIntensity={0.18} />
    </mesh>
  );
}

export function HealthScene3D() {
  const { healthData, state } = useCommandCenter();
  const [hovered, setHovered] = useState<string | null>(null);
  const coreColor = healthData.riskTasks > 2 ? "#f59e0b" : state.theme === "dark" ? "#38bdf8" : "#0284c7";

  return (
    <section className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm" aria-label="3D project health scene">
      <div className="mb-3 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-[var(--text)]">Project health field</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Health {healthData.healthScore}, {healthData.riskTasks} risk tasks, {healthData.averageProgress}% average progress.
          </p>
        </div>
        <span className="rounded-full border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-1 text-sm font-semibold text-[var(--text)]">
          {hovered ?? `${healthData.nodeCount} nodes`}
        </span>
      </div>
      {healthData.totalTasks === 0 ? (
        <EmptyState title="No health data" body="Filtered tasks are empty, so the scene is paused." />
      ) : (
        <div className="h-[22rem] overflow-hidden rounded-lg border border-[var(--border)] bg-[linear-gradient(180deg,var(--surface-soft),transparent)]">
          <Canvas camera={{ position: [0, 2.2, 5], fov: 45 }} dpr={[1, 1.6]}>
            <ambientLight intensity={0.65} />
            <pointLight position={[3, 4, 4]} intensity={1.4} color={coreColor} />
            <pointLight position={[-3, -2, -2]} intensity={0.5} color="#34d399" />
            <Core data={healthData} color={coreColor} />
            <OrbitNodes data={healthData} setHovered={setHovered} />
            <OrbitRings riskTasks={healthData.riskTasks} />
            <OrbitControls enablePan={false} enableZoom={false} autoRotate autoRotateSpeed={0.6 + healthData.motionIntensity * 0.2} />
          </Canvas>
        </div>
      )}
    </section>
  );
}
