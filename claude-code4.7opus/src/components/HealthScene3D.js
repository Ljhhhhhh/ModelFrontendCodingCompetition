import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Stars } from "@react-three/drei";
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { t } from "../i18n";
function Core({ data, theme }) {
    const meshRef = useRef(null);
    const color = useMemo(() => {
        if (data.healthScore > 70)
            return new THREE.Color("#34d399");
        if (data.healthScore > 40)
            return new THREE.Color("#38bdf8");
        if (data.healthScore > 20)
            return new THREE.Color("#f59e0b");
        return new THREE.Color("#fb7185");
    }, [data.healthScore]);
    useFrame((state) => {
        if (!meshRef.current)
            return;
        const elapsed = state.clock.getElapsedTime();
        const pulse = 1 + Math.sin(elapsed * (0.6 + data.motionIntensity * 0.4)) * 0.04;
        meshRef.current.scale.setScalar(data.coreScale * pulse);
        meshRef.current.rotation.y = elapsed * 0.18;
        meshRef.current.rotation.x = elapsed * 0.07;
    });
    return (_jsxs("mesh", { ref: meshRef, children: [_jsx("icosahedronGeometry", { args: [1.0, 1] }), _jsx("meshStandardMaterial", { color: color, emissive: color, emissiveIntensity: theme === "dark" ? 0.55 : 0.25, roughness: 0.35, metalness: 0.6, wireframe: true })] }));
}
function Node({ index, total, data, onHoverChange }) {
    const ref = useRef(null);
    const [hovered, setHovered] = useState(false);
    const baseRadius = 2.4;
    const angleOffset = (index / total) * Math.PI * 2;
    const orbitRadius = baseRadius + (index % 3) * 0.5;
    const isRisk = index < data.riskTasks;
    const isUrgent = index >= data.riskTasks && index < data.riskTasks + data.urgentTasks;
    useFrame((state) => {
        if (!ref.current)
            return;
        const elapsed = state.clock.getElapsedTime();
        const speed = 0.25 + data.motionIntensity * 0.15;
        const angle = angleOffset + elapsed * speed * (isRisk ? 1.4 : 1);
        const y = Math.sin(elapsed * 0.4 + index) * 0.3;
        ref.current.position.set(Math.cos(angle) * orbitRadius, y, Math.sin(angle) * orbitRadius);
        const scale = hovered ? 0.22 : 0.14;
        ref.current.scale.setScalar(scale);
    });
    const color = isRisk ? "#fb7185" : isUrgent ? "#fbbf24" : "#38bdf8";
    return (_jsxs("mesh", { ref: ref, onPointerOver: (e) => {
            e.stopPropagation();
            setHovered(true);
            onHoverChange(true, index);
        }, onPointerOut: () => {
            setHovered(false);
            onHoverChange(false, index);
        }, onClick: (e) => e.stopPropagation(), children: [_jsx("sphereGeometry", { args: [1, 16, 16] }), _jsx("meshStandardMaterial", { color: color, emissive: color, emissiveIntensity: hovered ? 1.2 : 0.6 })] }));
}
function Ring({ data }) {
    const ref = useRef(null);
    useFrame((state) => {
        if (!ref.current)
            return;
        const elapsed = state.clock.getElapsedTime();
        ref.current.rotation.z = elapsed * 0.1;
        const intensity = 0.5 + data.motionIntensity * 0.2;
        ref.current.scale.setScalar(1 + Math.sin(elapsed * 0.8) * 0.02 * intensity);
    });
    return (_jsxs("mesh", { ref: ref, "rotation-x": Math.PI / 2, children: [_jsx("torusGeometry", { args: [3.4, 0.025, 12, 96] }), _jsx("meshStandardMaterial", { color: "#38bdf8", emissive: "#38bdf8", emissiveIntensity: 0.4, opacity: 0.7, transparent: true })] }));
}
export function HealthScene3D({ data, theme }) {
    const [hoveredIndex, setHoveredIndex] = useState(null);
    const nodes = Array.from({ length: data.nodeCount });
    const summary = `${t.health.summaryPrefix} ${data.healthScore}/100. ${data.totalTasks} tasks, ${data.riskTasks} at risk or blocked, ${data.urgentTasks} urgent, average progress ${data.averageProgress}%.`;
    return (_jsxs("div", { className: "relative h-full w-full overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow)]", children: [_jsxs("div", { className: "absolute left-4 top-4 z-10", children: [_jsx("div", { className: "text-xs uppercase tracking-wider text-[var(--muted)]", children: t.health.title }), _jsxs("div", { className: "mt-1 text-3xl font-bold text-[var(--text)]", children: [data.healthScore, _jsx("span", { className: "text-sm text-[var(--muted)]", children: " / 100" })] }), _jsx("div", { className: "mt-1 max-w-[14rem] text-[11px] text-[var(--muted)]", children: summary })] }), _jsxs("div", { className: "absolute right-4 top-4 z-10 text-right text-[11px] text-[var(--muted)]", children: [_jsxs("div", { children: ["nodes: ", data.nodeCount] }), _jsxs("div", { children: ["motion: ", data.motionIntensity.toFixed(2)] }), hoveredIndex !== null && (_jsxs("div", { className: "text-[var(--accent)]", children: ["node #", hoveredIndex + 1, " highlighted"] }))] }), data.totalTasks === 0 ? (_jsx("div", { className: "absolute inset-0 flex items-center justify-center text-sm text-[var(--muted)]", children: "No tasks to visualize." })) : (_jsx("div", { className: "h-[320px] w-full md:h-[360px]", "aria-label": t.health.sceneAria, children: _jsxs(Canvas, { camera: { position: [0, 1.2, 6.2], fov: 55 }, dpr: [1, 1.6], gl: { antialias: true, alpha: true }, children: [_jsx("color", { attach: "background", args: [theme === "dark" ? "#08111f" : "#eef4ff"] }), _jsx("ambientLight", { intensity: 0.45 }), _jsx("pointLight", { position: [5, 5, 5], intensity: 1.2, color: "#38bdf8" }), _jsx("pointLight", { position: [-4, -3, -2], intensity: 0.8, color: "#fb7185" }), _jsx(Stars, { radius: 40, depth: 20, count: theme === "dark" ? 800 : 200, factor: 3, fade: true }), _jsx(Core, { data: data, theme: theme }), _jsx(Ring, { data: data }), nodes.map((_, i) => (_jsx(Node, { index: i, total: Math.max(nodes.length, 1), data: data, onHoverChange: (hovered, idx) => setHoveredIndex(hovered ? idx : null) }, i))), _jsx(OrbitControls, { enablePan: false, enableZoom: false, autoRotate: true, autoRotateSpeed: 0.6 })] }) })), _jsx("div", { className: "border-t border-[var(--border)] px-4 py-2 text-[11px] text-[var(--muted)]", children: summary })] }));
}
