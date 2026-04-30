import React, { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Text } from "@react-three/drei";
import * as THREE from "three";
import type { HealthSceneData, ThemeMode } from "../types";
import { t } from "../i18n";

type Props = {
  data: HealthSceneData;
  theme: ThemeMode;
};

function CoreSphere({ data, theme }: { data: HealthSceneData; theme: ThemeMode }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.005 * data.motionIntensity;
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.3) * 0.1;
    }
    if (glowRef.current) {
      const scale = data.coreScale + Math.sin(state.clock.elapsedTime * 2) * 0.02;
      glowRef.current.scale.setScalar(scale);
    }
  });

  const color = useMemo(() => {
    if (data.healthScore >= 70) return new THREE.Color(theme === "dark" ? "#34d399" : "#059669");
    if (data.healthScore >= 40) return new THREE.Color(theme === "dark" ? "#fbbf24" : "#d97706");
    return new THREE.Color(theme === "dark" ? "#fb7185" : "#e11d48");
  }, [data.healthScore, theme]);

  const riskColor = useMemo(() => {
    return new THREE.Color(theme === "dark" ? "#fb7185" : "#e11d48");
  }, [theme]);

  return (
    <group>
      <mesh ref={meshRef} scale={data.coreScale}>
        <icosahedronGeometry args={[1, 2]} />
        <meshStandardMaterial
          color={color}
          wireframe
          transparent
          opacity={0.7}
        />
      </mesh>
      <mesh ref={glowRef} scale={data.coreScale * 1.15}>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial
          color={riskColor}
          wireframe
          transparent
          opacity={Math.min(0.3, data.riskTasks * 0.08)}
        />
      </mesh>
      <mesh scale={data.coreScale * 0.5}>
        <sphereGeometry args={[1, 16, 16]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.3}
          transparent
          opacity={0.4}
        />
      </mesh>
    </group>
  );
}

function OrbitNodes({ data, theme }: { data: HealthSceneData; theme: ThemeMode }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.003 * data.motionIntensity;
    }
  });

  const nodes = useMemo(() => {
    const result = [];
    for (let i = 0; i < data.nodeCount; i++) {
      const angle = (i / data.nodeCount) * Math.PI * 2;
      const radius = 2.2 + (i % 3) * 0.4;
      const y = Math.sin(angle * 2) * 0.5;
      result.push({
        x: Math.cos(angle) * radius,
        y,
        z: Math.sin(angle) * radius,
        scale: 0.08 + (i % 4) * 0.03,
      });
    }
    return result;
  }, [data.nodeCount]);

  const nodeColor = theme === "dark" ? "#38bdf8" : "#0284c7";

  return (
    <group ref={groupRef}>
      {nodes.map((node, i) => (
        <mesh key={i} position={[node.x, node.y, node.z]} scale={node.scale}>
          <sphereGeometry args={[1, 8, 8]} />
          <meshStandardMaterial
            color={nodeColor}
            emissive={nodeColor}
            emissiveIntensity={0.5}
          />
        </mesh>
      ))}
      {/* Orbit rings */}
      {[2.2, 2.6, 3.0].map((r, i) => (
        <mesh key={`ring-${i}`} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[r - 0.01, r + 0.01, 64]} />
          <meshBasicMaterial
            color={theme === "dark" ? "#1e293b" : "#e2e8f0"}
            transparent
            opacity={0.4}
          />
        </mesh>
      ))}
    </group>
  );
}

function RiskPillars({ data, theme }: { data: HealthSceneData; theme: ThemeMode }) {
  const pillarColor = theme === "dark" ? "#fb7185" : "#e11d48";
  const doneColor = theme === "dark" ? "#34d399" : "#059669";

  const pillars = useMemo(() => {
    const result = [];
    const count = Math.max(data.riskTasks, 1);
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
      result.push({
        x: Math.cos(angle) * 1.6,
        z: Math.sin(angle) * 1.6,
        height: 0.3 + (data.motionIntensity * 0.5),
        color: pillarColor,
      });
    }
    // Done pillars
    for (let i = 0; i < data.doneTasks; i++) {
      const angle = (i / Math.max(data.doneTasks, 1)) * Math.PI * 2 + Math.PI / 4;
      result.push({
        x: Math.cos(angle) * 1.8,
        z: Math.sin(angle) * 1.8,
        height: 0.2 + data.doneTasks * 0.15,
        color: doneColor,
      });
    }
    return result;
  }, [data.riskTasks, data.doneTasks, data.motionIntensity, pillarColor, doneColor]);

  return (
    <group>
      {pillars.map((p, i) => (
        <mesh key={i} position={[p.x, p.height / 2, p.z]}>
          <cylinderGeometry args={[0.04, 0.06, p.height, 8]} />
          <meshStandardMaterial color={p.color} transparent opacity={0.8} />
        </mesh>
      ))}
    </group>
  );
}

export default function HealthScene3D({ data, theme }: Props) {
  if (data.totalTasks === 0) {
    return (
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 flex flex-col items-center justify-center h-full min-h-[300px]">
        <p className="text-[var(--muted)] text-sm">No task data for 3D visualization</p>
      </div>
    );
  }

  return (
    <div
      className="rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-sm overflow-hidden relative"
      role="img"
      aria-label={t.accessibility.healthScene3D}
    >
      <div className="absolute top-3 left-3 z-10">
        <p className="text-xs font-medium text-[var(--muted)]">Health: {data.healthScore}</p>
        <p className="text-xs text-[var(--muted)]">Risk: {data.riskTasks} | Done: {data.doneTasks}</p>
      </div>
      <div className="h-[300px] w-full">
        <Canvas camera={{ position: [0, 2, 5], fov: 50 }}>
          <ambientLight intensity={0.5} />
          <pointLight position={[5, 5, 5]} intensity={1} />
          <pointLight position={[-5, 3, -5]} intensity={0.5} color={theme === "dark" ? "#38bdf8" : "#0284c7"} />
          <CoreSphere data={data} theme={theme} />
          <OrbitNodes data={data} theme={theme} />
          <RiskPillars data={data} theme={theme} />
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            autoRotate
            autoRotateSpeed={0.5}
            maxPolarAngle={Math.PI / 1.8}
            minPolarAngle={Math.PI / 4}
          />
        </Canvas>
      </div>
      <div className="px-3 pb-2">
        <p className="text-[10px] text-[var(--muted)] text-center">
          3D Health: {data.healthScore} | Nodes: {data.nodeCount} | Motion: {data.motionIntensity.toFixed(2)}
        </p>
      </div>
    </div>
  );
}
