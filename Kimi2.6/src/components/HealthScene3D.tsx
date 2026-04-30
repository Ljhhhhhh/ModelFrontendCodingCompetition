import { useRef, useMemo, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Html } from "@react-three/drei";
import * as THREE from "three";
import { HealthSceneData } from "../types";
import { i18n } from "../i18n";

function CoreSphere({
  scale,
  healthScore,
  riskTasks,
}: {
  scale: number;
  healthScore: number;
  riskTasks: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const color = useMemo(() => {
    if (healthScore >= 70) return new THREE.Color("#34d399");
    if (healthScore >= 40) return new THREE.Color("#fbbf24");
    return new THREE.Color(riskTasks > 0 ? "#fb7185" : "#f59e0b");
  }, [healthScore, riskTasks]);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.2;
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.3) * 0.1;
    }
  });

  return (
    <mesh
      ref={meshRef}
      scale={hovered ? scale * 1.15 : scale}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <sphereGeometry args={[1, 32, 32]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={hovered ? 0.6 : 0.3 + healthScore / 200}
        roughness={0.3}
        metalness={0.6}
      />
    </mesh>
  );
}

function OrbitRing({
  radius,
  speed,
  nodeCount,
  healthScore,
  riskTasks,
}: {
  radius: number;
  speed: number;
  nodeCount: number;
  healthScore: number;
  riskTasks: number;
}) {
  const groupRef = useRef<THREE.Group>(null);

  const nodes = useMemo(() => {
    const arr = [];
    for (let i = 0; i < nodeCount; i++) {
      const angle = (i / Math.max(nodeCount, 1)) * Math.PI * 2;
      arr.push({
        angle,
        offset: Math.random() * 0.3,
        speedVar: 0.8 + Math.random() * 0.4,
      });
    }
    return arr;
  }, [nodeCount]);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.z = state.clock.elapsedTime * speed * 0.15;
      groupRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.1) * 0.05 * riskTasks;
    }
  });

  const nodeColor = healthScore >= 60 ? "#38bdf8" : healthScore >= 30 ? "#fbbf24" : "#fb7185";

  return (
    <group ref={groupRef}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius, 0.02, 8, 64]} />
        <meshStandardMaterial color={nodeColor} transparent opacity={0.4} />
      </mesh>
      {nodes.map((node, i) => {
        const x = Math.cos(node.angle + (Date.now() * 0.0001 * node.speedVar)) * radius;
        const y = Math.sin(node.angle + (Date.now() * 0.0001 * node.speedVar)) * radius;
        return (
          <mesh key={i} position={[x, y, 0]}>
            <sphereGeometry args={[0.06 + node.offset * 0.05, 8, 8]} />
            <meshStandardMaterial color={nodeColor} emissive={nodeColor} emissiveIntensity={0.5} />
          </mesh>
        );
      })}
    </group>
  );
}

function FloatingParticles({ count, intensity }: { count: number; intensity: number }) {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 6;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 6;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 6;
    }
    return pos;
  }, [count]);

  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y = state.clock.elapsedTime * 0.05 * intensity;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial size={0.03} color="#94a3b8" transparent opacity={0.5} />
    </points>
  );
}

function SceneContent({ data }: { data: HealthSceneData }) {
  const { healthScore, riskTasks, nodeCount, coreScale, motionIntensity, totalTasks } = data;

  if (totalTasks === 0) {
    return (
      <Html center>
        <div className="text-center text-[var(--muted)]">
          <p className="text-sm font-medium">{i18n.emptyState.noData}</p>
        </div>
      </Html>
    );
  }

  return (
    <>
      <ambientLight intensity={0.6} />
      <pointLight position={[5, 5, 5]} intensity={1.2} />
      <pointLight position={[-5, -3, 2]} intensity={0.4} color="#38bdf8" />

      <CoreSphere scale={coreScale} healthScore={healthScore} riskTasks={riskTasks} />

      <OrbitRing
        radius={2}
        speed={1}
        nodeCount={Math.max(3, Math.floor(nodeCount * 0.6))}
        healthScore={healthScore}
        riskTasks={riskTasks}
      />
      <OrbitRing
        radius={3}
        speed={-0.7}
        nodeCount={Math.max(3, Math.floor(nodeCount * 0.4))}
        healthScore={healthScore}
        riskTasks={riskTasks}
      />

      <FloatingParticles count={Math.min(nodeCount * 8, 120)} intensity={motionIntensity} />

      <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.8} />
    </>
  );
}

export default function HealthScene3D({ data }: { data: HealthSceneData }) {
  const summary = i18n.health3D.summary(data.healthScore, data.riskTasks, data.doneTasks, data.totalTasks);

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold">{i18n.health3D.title}</h2>
        <span
          className="text-xs font-bold px-2 py-0.5 rounded"
          style={{
            backgroundColor: data.healthScore >= 70 ? "rgba(52,211,153,0.15)" : data.healthScore >= 40 ? "rgba(251,191,36,0.15)" : "rgba(251,113,133,0.15)",
            color: data.healthScore >= 70 ? "#34d399" : data.healthScore >= 40 ? "#fbbf24" : "#fb7185",
          }}
        >
          {data.healthScore}%
        </span>
      </div>

      <div className="h-64 rounded-xl overflow-hidden bg-[var(--bg)]">
        <Canvas camera={{ position: [0, 0, 5], fov: 50 }}>
          <SceneContent data={data} />
        </Canvas>
      </div>

      <p className="text-xs text-[var(--muted)] mt-3 leading-relaxed">{summary}</p>

      <div className="grid grid-cols-3 gap-2 mt-3">
        <div className="text-center p-2 rounded-lg bg-[var(--surface-soft)]">
          <p className="text-[10px] text-[var(--muted)]">{i18n.health3D.nodesLabel}</p>
          <p className="text-sm font-bold">{data.nodeCount}</p>
        </div>
        <div className="text-center p-2 rounded-lg bg-[var(--surface-soft)]">
          <p className="text-[10px] text-[var(--muted)]">{i18n.health3D.riskLabel}</p>
          <p className="text-sm font-bold">{data.riskTasks}</p>
        </div>
        <div className="text-center p-2 rounded-lg bg-[var(--surface-soft)]">
          <p className="text-[10px] text-[var(--muted)]">{i18n.stats.doneTasks}</p>
          <p className="text-sm font-bold">{data.doneTasks}</p>
        </div>
      </div>
    </div>
  );
}
