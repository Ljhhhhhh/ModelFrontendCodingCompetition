import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useRef, useState } from "react";
import { useAppContext } from "../App";
import { getHealthSceneData } from "../selectors";
import { i18n } from "../i18n";
import { motion } from "framer-motion";
import * as THREE from "three";

function HealthCore({ scale, intensity }: { scale: number; intensity: number }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.01 * intensity;
      meshRef.current.rotation.x += 0.005 * intensity;
    }
  });

  return (
    <mesh
      ref={meshRef}
      scale={hovered ? scale * 1.2 : scale}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <icosahedronGeometry args={[1, 2]} />
      <meshStandardMaterial
        color={hovered ? "#38bdf8" : "#0284c7"}
        emissive={hovered ? "#38bdf8" : "#0284c7"}
        emissiveIntensity={0.2 + intensity * 0.1}
        transparent
        opacity={0.8}
      />
    </mesh>
  );
}

function HealthNode({ position, index }: { position: [number, number, number]; index: number }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime + index) * 0.1;
    }
  });

  return (
    <mesh
      ref={meshRef}
      position={position}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
      scale={hovered ? 1.3 : 1}
    >
      <sphereGeometry args={[0.15, 16, 16]} />
      <meshStandardMaterial
        color={hovered ? "#fb7185" : "#34d399"}
        emissive={hovered ? "#fb7185" : "#34d399"}
        emissiveIntensity={0.5}
      />
    </mesh>
  );
}

function HealthRing({ scale }: { scale: number }) {
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    if (ringRef.current) {
      ringRef.current.rotation.z += 0.02;
    }
  });

  return (
    <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]} scale={scale * 2}>
      <torusGeometry args={[1, 0.05, 16, 100]} />
      <meshStandardMaterial color="#0284c7" transparent opacity={0.5} />
    </mesh>
  );
}

function HealthScene() {
  const { state } = useAppContext();
  const data = getHealthSceneData(state.tasks);

  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      <pointLight position={[-10, -10, -10]} intensity={0.5} color="#fb7185" />

      <HealthCore scale={data.coreScale} intensity={data.motionIntensity} />
      <HealthRing scale={data.coreScale} />

      {Array.from({ length: Math.min(data.nodeCount, 10) }).map((_, i) => {
        const angle = (i / 10) * Math.PI * 2;
        const radius = 2 + ((i * 7) % 5) / 10;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        const y = ((i * 13) % 20 - 10) / 10;
        return <HealthNode key={i} position={[x, y, z]} index={i} />;
      })}

      <OrbitControls enableZoom={false} />
    </>
  );
}

export default function HealthScene3D() {
  const { state } = useAppContext();

  if (!state.tasks.length) {
    return (
      <div className="card p-6 h-[400px] flex items-center justify-center">
        <p className="text-[var(--muted)]">No data available</p>
      </div>
    );
  }

  const data = getHealthSceneData(state.tasks);
  const healthLabel = data.healthScore >= 50 ? i18n.health3d.healthy : data.healthScore >= 25 ? i18n.health3d.needsAttention : i18n.health3d.atRisk;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="card p-4"
    >
      <h2 className="text-lg font-semibold text-[var(--text)] mb-2">{i18n.health3d.title}</h2>
      <div className="h-[300px] rounded-xl overflow-hidden bg-[var(--surface-soft)]">
        <Canvas camera={{ position: [0, 0, 6], fov: 50 }}>
          <HealthScene />
        </Canvas>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-4 text-center">
        <div>
          <p className="text-2xl font-bold text-[var(--accent)]">{data.healthScore}</p>
          <p className="text-xs text-[var(--muted)]">{i18n.health3d.score}</p>
        </div>
        <div>
          <p className="text-2xl font-bold text-[var(--success)]">{data.totalTasks}</p>
          <p className="text-xs text-[var(--muted)]">{i18n.stats.totalTasks}</p>
        </div>
      </div>
      <p className={`text-center text-sm mt-2 ${data.healthScore >= 50 ? "text-[var(--success)]" : "text-[var(--warning)]"}`}>
        {healthLabel}
      </p>
    </motion.div>
  );
}