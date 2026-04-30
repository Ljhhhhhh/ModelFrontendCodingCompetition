import React, { useRef, useContext, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sphere, MeshDistortMaterial, Text } from '@react-three/drei';
import * as THREE from 'three';
import { AppContext } from '../App';
import { getFilteredTasks, getDashboardStats, getHealthSceneData } from '../selectors';

function CoreNode({ coreScale, healthScore, motionIntensity }: { coreScale: number, healthScore: number, motionIntensity: number }) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.getElapsedTime() * 0.2 * motionIntensity;
      meshRef.current.rotation.y = state.clock.getElapsedTime() * 0.3 * motionIntensity;
    }
  });

  const color = new THREE.Color().setHSL(healthScore / 100 * 0.3 + 0.05, 0.8, 0.5);

  return (
    <Sphere ref={meshRef} args={[1, 64, 64]} scale={coreScale}>
      <MeshDistortMaterial
        color={color}
        envMapIntensity={1}
        clearcoat={1}
        clearcoatRoughness={0.1}
        metalness={0.1}
        distort={motionIntensity * 0.5}
        speed={motionIntensity * 2}
      />
    </Sphere>
  );
}

function OrbitingNodes({ count, motionIntensity }: { count: number, motionIntensity: number }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.getElapsedTime() * 0.1 * motionIntensity;
    }
  });

  const nodes = useMemo(() => {
    return Array.from({ length: count }).map((_, i) => {
      const angle = (i / count) * Math.PI * 2;
      const radius = 2.5 + Math.random() * 0.5;
      const y = (Math.random() - 0.5) * 2;
      return {
        position: [Math.cos(angle) * radius, y, Math.sin(angle) * radius] as [number, number, number],
        scale: 0.1 + Math.random() * 0.1,
        speed: 1 + Math.random()
      };
    });
  }, [count]);

  return (
    <group ref={groupRef}>
      {nodes.map((n, i) => (
        <Sphere key={i} position={n.position} scale={n.scale}>
          <meshStandardMaterial color="#38bdf8" roughness={0.2} metalness={0.8} />
        </Sphere>
      ))}
    </group>
  );
}

export default function HealthScene3D() {
  const { state } = useContext(AppContext);
  const filteredTasks = useMemo(() => getFilteredTasks(state.tasks, state.filters), [state.tasks, state.filters]);
  const stats = useMemo(() => getDashboardStats(filteredTasks), [filteredTasks]);
  const sceneData = useMemo(() => getHealthSceneData(stats), [stats]);

  if (state.tasks.length === 0) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <p className="text-[var(--muted)]">No data for 3D visualization</p>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full">
      <Canvas camera={{ position: [0, 0, 5], fov: 45 }}>
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <pointLight position={[-10, -10, -10]} color="#0284c7" intensity={0.5} />
        
        <CoreNode 
          coreScale={sceneData.coreScale} 
          healthScore={sceneData.healthScore} 
          motionIntensity={sceneData.motionIntensity} 
        />
        <OrbitingNodes 
          count={sceneData.nodeCount} 
          motionIntensity={sceneData.motionIntensity} 
        />
        
        <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.5} />
      </Canvas>
      <div className="absolute bottom-2 left-2 text-xs text-[var(--muted)] pointer-events-none">
        Score: {sceneData.healthScore} | Intensity: {sceneData.motionIntensity.toFixed(2)}
      </div>
    </div>
  );
}
