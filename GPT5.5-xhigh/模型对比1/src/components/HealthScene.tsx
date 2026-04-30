import { Suspense, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, OrbitControls } from "@react-three/drei";
import { motion } from "framer-motion";
import * as THREE from "three";
import type { VisualizationData } from "../types";

interface HealthSceneProps {
  visual: VisualizationData;
  onRiskFocus: () => void;
}

export function HealthScene({ visual, onRiskFocus }: HealthSceneProps) {
  return (
    <motion.section
      className="health-panel"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      aria-label="3D project health visualization"
    >
      <div className="section-heading">
        <div>
          <p className="eyebrow">Project health</p>
          <h2>3D command core</h2>
        </div>
        <button className="mini-button" type="button" onClick={onRiskFocus}>
          Focus risk
        </button>
      </div>
      <div className="scene-frame">
        <Canvas shadows camera={{ position: [4.6, 3.4, 5.2], fov: 42 }} dpr={[1, 1.6]}>
          <Suspense fallback={null}>
            <ambientLight intensity={0.55} />
            <directionalLight position={[4, 6, 4]} intensity={1.2} castShadow />
            <pointLight position={[-3, 1.8, -2]} intensity={2.2} color="#7dd3fc" />
            <EnergyCore visual={visual} onRiskFocus={onRiskFocus} />
            <Environment preset="city" />
            <OrbitControls enablePan={false} enableZoom={false} autoRotate autoRotateSpeed={0.35} />
          </Suspense>
        </Canvas>
      </div>
      <div className="scene-summary" aria-live="polite">
        <strong>{visual.healthScore}</strong>
        <span>{visual.summary}</span>
      </div>
    </motion.section>
  );
}

function EnergyCore({ visual, onRiskFocus }: HealthSceneProps) {
  const groupRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const particles = useMemo(() => buildParticlePositions(visual.particleCount), [visual.particleCount]);
  const coreColor = visual.riskIntensity > 0.45 ? "#fb7185" : visual.healthScore > 72 ? "#34d399" : "#7dd3fc";

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * visual.rotationSpeed;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        hovered ? 0.12 : 0,
        0.06
      );
    }
    if (coreRef.current) {
      const targetScale = visual.coreScale * (hovered ? 1.12 : 1);
      coreRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.08);
    }
  });

  return (
    <group ref={groupRef}>
      <mesh
        ref={coreRef}
        castShadow
        receiveShadow
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
        onClick={onRiskFocus}
      >
        <sphereGeometry args={[0.82, 48, 48]} />
        <meshStandardMaterial
          color={coreColor}
          emissive={coreColor}
          emissiveIntensity={hovered ? 0.6 : 0.28 + visual.riskIntensity * 0.35}
          roughness={0.28}
          metalness={0.45}
        />
      </mesh>

      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.42, 0.018, 16, 96]} />
        <meshStandardMaterial color="#7dd3fc" emissive="#7dd3fc" emissiveIntensity={0.35} />
      </mesh>
      <mesh rotation={[Math.PI / 2.7, 0.3, 0.1]}>
        <torusGeometry args={[1.82, 0.012, 16, 96]} />
        <meshStandardMaterial color="#c4b5fd" emissive="#c4b5fd" emissiveIntensity={0.22} />
      </mesh>

      {visual.statusColumns.map((column, index) => {
        const angle = (index / visual.statusColumns.length) * Math.PI * 2;
        const x = Math.cos(angle) * 2.65;
        const z = Math.sin(angle) * 2.65;
        return (
          <group key={column.status} position={[x, column.height / 2 - 0.7, z]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.34, column.height, 0.34]} />
              <meshStandardMaterial color={column.color} roughness={0.38} metalness={0.18} />
            </mesh>
            <mesh position={[0, column.height / 2 + 0.08, 0]}>
              <sphereGeometry args={[0.11 + column.count * 0.014, 16, 16]} />
              <meshStandardMaterial color={column.color} emissive={column.color} emissiveIntensity={0.32} />
            </mesh>
          </group>
        );
      })}

      {particles.map((position, index) => (
        <mesh key={`${position.join("-")}-${index}`} position={position}>
          <sphereGeometry args={[0.035, 10, 10]} />
          <meshStandardMaterial color={index % 3 === 0 ? "#f9a8d4" : "#a7f3d0"} emissive="#7dd3fc" emissiveIntensity={0.18} />
        </mesh>
      ))}
    </group>
  );
}

function buildParticlePositions(count: number): [number, number, number][] {
  return Array.from({ length: count }, (_, index) => {
    const radius = 2.05 + (index % 5) * 0.18;
    const angle = index * 2.399963;
    const y = Math.sin(index * 1.7) * 0.9;
    return [Math.cos(angle) * radius, y, Math.sin(angle) * radius];
  });
}
