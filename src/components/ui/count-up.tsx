"use client";
import { useEffect, useRef } from "react";
import { animate, useInView } from "framer-motion";

export function CountUp({ value, decimals = 0, prefix = "", suffix = "", duration = 1.6, compact = false }: {
  value: number; decimals?: number; prefix?: string; suffix?: string; duration?: number; compact?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView || !ref.current) return;
    const fmt = (v: number) => {
      if (compact && v >= 1000) {
        const unit = v >= 1_000_000 ? "M" : "k";
        const div = v >= 1_000_000 ? 1_000_000 : 1000;
        return prefix + (v / div).toFixed(1) + unit + suffix;
      }
      return prefix + v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;
    };
    const controls = animate(0, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => { if (ref.current) ref.current.textContent = fmt(v); },
    });
    return () => controls.stop();
  }, [inView, value, decimals, prefix, suffix, duration, compact]);

  return <span ref={ref}>{prefix}0{suffix}</span>;
}
