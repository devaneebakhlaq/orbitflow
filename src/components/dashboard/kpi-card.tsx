"use client";
import { motion } from "framer-motion";
import { TrendingDown, TrendingUp, type LucideIcon } from "lucide-react";
import { CountUp } from "@/components/ui/count-up";
import { fadeUp } from "@/components/ui/reveal";

export function KpiCard({ icon: Icon, label, value, prefix, suffix, decimals, compact, delta, tint = "from-brand-500 to-accent-500" }: {
  icon: LucideIcon; label: string; value: number; prefix?: string; suffix?: string; decimals?: number; compact?: boolean; delta?: number; tint?: string;
}) {
  const up = (delta ?? 0) >= 0;
  return (
    <motion.div variants={fadeUp} whileHover={{ y: -4 }} className="glass group relative overflow-hidden rounded-2xl p-4 sm:p-5">
      <div className={`absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br ${tint} opacity-20 blur-2xl transition-opacity duration-500 group-hover:opacity-40`} />
      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-muted text-xs sm:text-sm">{label}</p>
          <p className="font-display mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            <CountUp value={value} prefix={prefix} suffix={suffix} decimals={decimals} compact={compact} />
          </p>
        </div>
        <span className={`grid h-9 w-9 shrink-0 place-items-center sm:h-11 sm:w-11 rounded-xl bg-gradient-to-br ${tint} text-white shadow-lg transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6`}>
          <Icon className="h-5 w-5" />
        </span>
      </div>
      {delta !== undefined && (
        <div className={`relative mt-3 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${up ? "bg-emerald-500/15 text-emerald-500" : "bg-rose-500/15 text-rose-500"}`}>
          {up ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
          {up ? "+" : ""}{delta}% <span className="text-muted hidden font-normal sm:inline">vs last 15 days</span>
        </div>
      )}
    </motion.div>
  );
}

export function SkeletonCard({ className = "h-32" }: { className?: string }) {
  return <div className={`glass relative overflow-hidden rounded-2xl ${className}`}><div className="absolute inset-0 animate-shimmer bg-[linear-gradient(110deg,transparent_30%,rgba(124,77,255,0.08)_50%,transparent_70%)] bg-[length:200%_100%]" /></div>;
}
