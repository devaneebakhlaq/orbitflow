"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/utils";

let registered = false;
function ensureGsap() {
  if (!registered && typeof window !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
    registered = true;
  }
}

/**
 * GSAP ScrollTrigger staggered entrance container.
 * Animates matching `[data-gsap-item]` children smoothly on scroll.
 */
export function GsapStaggerGrid({
  children,
  className,
  stagger = 0.09,
  y = 32,
}: {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
  y?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ensureGsap();
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const items = el.querySelectorAll("[data-gsap-item]");
      if (!items.length) return;
      gsap.from(items, {
        opacity: 0,
        y,
        scale: 0.96,
        duration: 0.75,
        stagger,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: el,
          start: "top 85%",
          once: true,
        },
      });
    }, el);

    return () => ctx.revert();
  }, [stagger, y]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/**
 * GSAP magnetic cursor-follow wrapper for buttons and interactive badges.
 */
export function GsapMagnetic({
  children,
  className,
  strength = 0.28,
}: {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const xTo = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3.out" });

    const onMove = (e: MouseEvent) => {
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) * strength;
      const dy = (e.clientY - (r.top + r.height / 2)) * strength;
      xTo(dx);
      yTo(dy);
    };
    const onLeave = () => {
      xTo(0);
      yTo(0);
    };

    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
    };
  }, [strength]);

  return (
    <div ref={ref} className={cn("inline-flex", className)}>
      {children}
    </div>
  );
}

/**
 * Interactive 3D tilt + spotlight card powered by GSAP quickTo.
 */
export function GsapTiltCard({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const glow = glowRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const rxTo = gsap.quickTo(el, "rotationX", { duration: 0.4, ease: "power2.out" });
    const ryTo = gsap.quickTo(el, "rotationY", { duration: 0.4, ease: "power2.out" });

    const onMove = (e: MouseEvent) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      rxTo((0.5 - py) * 10);
      ryTo((px - 0.5) * 10);
      if (glow) {
        glow.style.background = `radial-gradient(280px circle at ${e.clientX - r.left}px ${e.clientY - r.top}px, rgba(124,77,255,0.2), transparent 70%)`;
      }
    };
    const onLeave = () => {
      rxTo(0);
      ryTo(0);
      if (glow) glow.style.background = "transparent";
    };

    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <div
      ref={ref}
      style={{ transformStyle: "preserve-3d", perspective: 900 }}
      className={cn("glass group relative overflow-hidden rounded-2xl transition-shadow hover:shadow-xl hover:shadow-brand-500/10", className)}
    >
      <div ref={glowRef} className="pointer-events-none absolute inset-0 transition-opacity duration-300" />
      <div className="relative">{children}</div>
    </div>
  );
}
