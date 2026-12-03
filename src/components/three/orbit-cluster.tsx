"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Pause, Play, RotateCcw } from "lucide-react";

type NodeItem = {
  id: string;
  label: string;
  color: string;
  progress: number;
};

const COLOR_HEX: Record<string, number> = {
  violet: 0x7c4dff,
  cyan: 0x22d3ee,
  emerald: 0x34d399,
  rose: 0xf472b6,
  amber: 0xfbbf24,
};

/**
 * Interactive 3D orbital node visualizer powered by Three.js.
 * Users can drag to rotate, inspect orbiting project satellites, and toggle auto-spin.
 */
export function OrbitCluster({
  items = [],
  height = 280,
  showControls = true,
  className = "",
}: {
  items?: NodeItem[];
  height?: number;
  showControls?: boolean;
  className?: string;
}) {
  const mountRef = useRef<HTMLDivElement>(null);
  const autoSpinRef = useRef(true);
  const resetSignalRef = useRef(0);
  const [spinning, setSpinning] = useState(true);

  useEffect(() => {
    autoSpinRef.current = spinning;
  }, [spinning]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, container.clientWidth / (height || 1), 0.1, 100);
    camera.position.set(0, 1.2, 6.2);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, height);
    container.appendChild(renderer.domElement);

    const group = new THREE.Group();
    scene.add(group);

    // Central hub sphere
    const hubGeo = new THREE.IcosahedronGeometry(0.85, 1);
    const hubMat = new THREE.MeshBasicMaterial({
      color: 0x7c4dff,
      wireframe: true,
      transparent: true,
      opacity: 0.55,
    });
    const hub = new THREE.Mesh(hubGeo, hubMat);
    group.add(hub);

    const innerHubGeo = new THREE.SphereGeometry(0.42, 24, 24);
    const innerHubMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.35,
    });
    group.add(new THREE.Mesh(innerHubGeo, innerHubMat));

    const disposables: { dispose: () => void }[] = [hubGeo, hubMat, innerHubGeo, innerHubMat];
    const satellites: { orbit: THREE.Group; speed: number }[] = [];

    const nodes =
      items.length > 0
        ? items.slice(0, 6)
        : [
            { id: "1", label: "Design System", color: "violet", progress: 75 },
            { id: "2", label: "Operations Sprint", color: "cyan", progress: 60 },
            { id: "3", label: "Onboarding", color: "emerald", progress: 100 },
            { id: "4", label: "Security Audit", color: "rose", progress: 45 },
          ];

    nodes.forEach((node, idx) => {
      const radius = 1.65 + idx * 0.38;
      const ringGeo = new THREE.TorusGeometry(radius, 0.012, 8, 96);
      const hex = COLOR_HEX[node.color] ?? 0x7c4dff;
      const ringMat = new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.35 });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2 + (idx % 2 === 0 ? 0.25 : -0.25) * (idx * 0.22);
      ring.rotation.y = idx * 0.35;

      const orbitGroup = new THREE.Group();
      orbitGroup.rotation.copy(ring.rotation);

      const satSize = 0.11 + (node.progress / 100) * 0.08;
      const satGeo = new THREE.SphereGeometry(satSize, 16, 16);
      const satMat = new THREE.MeshBasicMaterial({ color: hex });
      const sat = new THREE.Mesh(satGeo, satMat);
      const angle = (idx / nodes.length) * Math.PI * 2;
      sat.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);

      orbitGroup.add(sat);
      group.add(ring);
      group.add(orbitGroup);

      satellites.push({ orbit: orbitGroup, speed: (0.28 + idx * 0.08) * (idx % 2 === 0 ? 1 : -1) });
      disposables.push(ringGeo, ringMat, satGeo, satMat);
    });

    // Subtle particle dust
    const pCount = 120;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 9;
      pPos[i * 3 + 1] = (Math.random() - 0.5) * 6;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 6;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({ color: 0x9171ff, size: 0.04, transparent: true, opacity: 0.45 });
    scene.add(new THREE.Points(pGeo, pMat));
    disposables.push(pGeo, pMat);

    // Interactive drag-to-orbit controls
    let dragging = false;
    let prevX = 0;
    let prevY = 0;
    let targetRotX = 0.15;
    let targetRotY = 0;
    let lastReset = resetSignalRef.current;

    const onDown = (e: PointerEvent) => {
      dragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      targetRotY += (e.clientX - prevX) * 0.008;
      targetRotX = Math.max(-1.1, Math.min(1.1, targetRotX + (e.clientY - prevY) * 0.008));
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onUp = () => {
      dragging = false;
    };

    const el = renderer.domElement;
    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);

    const ro = new ResizeObserver(() => {
      if (!container) return;
      camera.aspect = container.clientWidth / (height || 1);
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, height);
    });
    ro.observe(container);

    let raf = 0;
    const clock = new THREE.Clock();

    const loop = () => {
      raf = requestAnimationFrame(loop);
      const dt = clock.getDelta();

      if (lastReset !== resetSignalRef.current) {
        lastReset = resetSignalRef.current;
        targetRotX = 0.15;
        targetRotY = 0;
      }

      if (autoSpinRef.current && !dragging) {
        targetRotY += dt * 0.25;
      }

      hub.rotation.y += dt * 0.4;
      hub.rotation.x += dt * 0.2;

      for (const s of satellites) {
        s.orbit.rotation.z += dt * s.speed;
      }

      group.rotation.y += (targetRotY - group.rotation.y) * 0.08;
      group.rotation.x += (targetRotX - group.rotation.x) * 0.08;

      renderer.render(scene, camera);
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (el.parentNode === container) container.removeChild(el);
    };
  }, [items, height]);

  return (
    <div className={`relative select-none ${className}`}>
      <div ref={mountRef} style={{ height }} className="w-full cursor-grab active:cursor-grabbing" />
      {showControls && (
        <div className="absolute bottom-2 right-2 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSpinning((s) => !s)}
            className="glass flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition hover:border-brand-400/60"
            title={spinning ? "Pause orbit" : "Resume orbit"}
          >
            {spinning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {spinning ? "Pause" : "Orbit"}
          </button>
          <button
            type="button"
            onClick={() => {
              resetSignalRef.current += 1;
            }}
            className="glass grid h-7 w-7 place-items-center rounded-lg transition hover:border-brand-400/60"
            title="Reset camera angle"
            aria-label="Reset camera angle"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
