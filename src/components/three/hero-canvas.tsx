"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useTheme } from "next-themes";

/**
 * Interactive Three.js WebGL backdrop for the landing hero.
 * Features an orbital wireframe core, dual gyroscope rings, and a 3D particle constellation
 * that responds to cursor movement and scroll depth.
 */
export function HeroCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isDark = resolvedTheme !== "light";

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, container.clientWidth / (container.clientHeight || 1), 0.1, 100);
    camera.position.set(0, 0, 8.5);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    // Master group for mouse parallax
    const root = new THREE.Group();
    scene.add(root);

    // Central crystalline icosahedron wireframe
    const coreGeo = new THREE.IcosahedronGeometry(1.75, 1);
    const coreMat = new THREE.MeshBasicMaterial({
      color: isDark ? 0x9171ff : 0x7c4dff,
      wireframe: true,
      transparent: true,
      opacity: isDark ? 0.32 : 0.24,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    root.add(coreMesh);

    // Inner glowing octahedron
    const innerGeo = new THREE.OctahedronGeometry(0.95, 0);
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      wireframe: true,
      transparent: true,
      opacity: isDark ? 0.45 : 0.35,
    });
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    root.add(innerMesh);

    // Dual orbital rings
    const ringGeo1 = new THREE.TorusGeometry(2.85, 0.018, 12, 120);
    const ringMat1 = new THREE.MeshBasicMaterial({
      color: 0x7c4dff,
      transparent: true,
      opacity: isDark ? 0.45 : 0.3,
    });
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.rotation.set(Math.PI / 3, 0.4, 0);
    root.add(ring1);

    const ringGeo2 = new THREE.TorusGeometry(3.45, 0.014, 12, 120);
    const ringMat2 = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: isDark ? 0.38 : 0.25,
    });
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.rotation.set(-Math.PI / 3.5, -0.5, 0.3);
    root.add(ring2);

    // Satellite nodes along the orbits
    const satGeo = new THREE.SphereGeometry(0.08, 16, 16);
    const satMat1 = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
    const satMat2 = new THREE.MeshBasicMaterial({ color: 0xf472b6 });
    const sat1 = new THREE.Mesh(satGeo, satMat1);
    const sat2 = new THREE.Mesh(satGeo, satMat2);
    ring1.add(sat1);
    ring2.add(sat2);
    sat1.position.set(2.85, 0, 0);
    sat2.position.set(-3.45, 0, 0);

    // Particle constellation
    const count = 420;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const palette = [new THREE.Color(0x9171ff), new THREE.Color(0x22d3ee), new THREE.Color(0xf472b6)];

    for (let i = 0; i < count; i++) {
      const radius = 3.2 + Math.random() * 5.8;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.72;
      positions[i * 3 + 2] = radius * Math.cos(phi) - 1.5;

      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const particlesGeo = new THREE.BufferGeometry();
    particlesGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    particlesGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const particlesMat = new THREE.PointsMaterial({
      size: 0.055,
      vertexColors: true,
      transparent: true,
      opacity: isDark ? 0.75 : 0.6,
    });
    const particles = new THREE.Points(particlesGeo, particlesMat);
    scene.add(particles);

    // Position the core gently up so it frames behind the hero text
    root.position.set(0, 0.55, 0);

    let mouseX = 0;
    let mouseY = 0;
    let scrollFactor = 0;

    const onPointerMove = (e: PointerEvent) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    const onScroll = () => {
      scrollFactor = Math.min(1, window.scrollY / 800);
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });

    const ro = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight || 1;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (!prefersReduced) {
        coreMesh.rotation.y = t * 0.14;
        coreMesh.rotation.x = Math.sin(t * 0.2) * 0.22;
        innerMesh.rotation.y = -t * 0.28;
        innerMesh.rotation.z = t * 0.18;

        ring1.rotation.z = t * 0.22;
        ring2.rotation.z = -t * 0.18;
        particles.rotation.y = t * 0.03 + mouseX * 0.15;
        particles.rotation.x = mouseY * 0.08;
      }

      // Smooth damped pointer & scroll response
      root.rotation.y += (mouseX * 0.45 - root.rotation.y) * 0.05;
      root.rotation.x += (mouseY * 0.25 - root.rotation.x) * 0.05;
      camera.position.z += (8.5 - scrollFactor * 1.4 - camera.position.z) * 0.06;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      coreGeo.dispose();
      coreMat.dispose();
      innerGeo.dispose();
      innerMat.dispose();
      ringGeo1.dispose();
      ringMat1.dispose();
      ringGeo2.dispose();
      ringMat2.dispose();
      satGeo.dispose();
      satMat1.dispose();
      satMat2.dispose();
      particlesGeo.dispose();
      particlesMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [resolvedTheme]);

  return (
    <div
      ref={containerRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden opacity-90"
    />
  );
}
