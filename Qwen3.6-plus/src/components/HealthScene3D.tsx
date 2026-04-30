import React, { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Text } from "@react-three/drei";
import * as THREE from "three";
import { HealthSceneData } from "../types";
import { i18n } from "../i18n";

interface HealthScene3DProps {
  data: HealthSceneData;
}

function CoreSphere({ scale, color }: { scale: number; color: string }) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.3;
      meshRef.current.rotation.x += delta * 0.1;
    }
  });

  return (
    <mesh ref={meshRef} scale={scale}>
      <sphereGeometry args={[1, 32, 32]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.3} />
    </mesh>
  );
}

function DataNode({ position, color, onHover }: { position: [number, number, number]; color: string; onHover: () => void }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = React.useState(false);

  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.5 + position[0]) * 0.15;
    }
  });

  return (
    <mesh
      ref={meshRef}
      position={position}
      onPointerOver={() => { setHovered(true); onHover(); }}
      onPointerOut={() => setHovered(false)}
    >
      <sphereGeometry args={[0.15, 16, 16]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={hovered ? 0.6 : 0.2} />
    </mesh>
  );
}

function SceneContent({ data }: { data: HealthSceneData }) {
  const coreColor = data.healthScore > 60 ? "#059669" : data.healthScore > 30 ? "#f59e0b" : "#e11d48";
  const nodeColor = data.riskTasks > 2 ? "#e11d48" : data.riskTasks > 0 ? "#f59e0b" : "#059669";

  const nodes: [number, number, number][] = [];
  const count = Math.max(data.nodeCount, 3);
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const radius = 2 + Math.random() * 1.5;
    nodes.push([
      Math.cos(angle) * radius,
      (Math.random() - 0.5) * 2,
      Math.sin(angle) * radius,
    ]);
  }

  return (
    <>
      <ambientLight intensity={0.4} />
      <pointLight position={[5, 5, 5]} intensity={0.8} />
      <pointLight position={[-3, -2, 3]} intensity={0.3} color="#38bdf8" />

      <CoreSphere scale={data.coreScale * 0.5} color={coreColor} />

      {nodes.map((pos, i) => (
        <DataNode key={i} position={pos} color={nodeColor} onHover={() => {}} />
      ))}

      <Text
        position={[0, -2.5, 0]}
        fontSize={0.3}
        color="var(--text)"
        anchorX="center"
        anchorY="middle"
      >
        {i18n.healthScene.title}: {data.healthScore}
      </Text>
    </>
  );
}

export function HealthScene3D({ data }: HealthScene3DProps) {
  return (
    <div className="rounded-2xl border overflow-hidden" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
      <div className="p-3 border-b" style={{ borderColor: "var(--border)" }}>
        <h3 className="font-semibold text-sm" style={{ color: "var(--text)" }}>
          {i18n.healthScene.title}
        </h3>
        <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
          {i18n.healthScene.summary}
        </p>
        <div className="flex gap-4 mt-2 text-xs" style={{ color: "var(--muted)" }}>
          <span>Tasks: {data.totalTasks}</span>
          <span>Progress: {data.averageProgress}%</span>
          <span>Risk: {data.riskTasks}</span>
        </div>
      </div>
      <div className="h-64 md:h-72">
        <Canvas camera={{ position: [0, 2, 6], fov: 50 }}>
          <SceneContent data={data} />
          <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.5} />
        </Canvas>
      </div>
    </div>
  );
}
