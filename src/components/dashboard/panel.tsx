"use client";
import { motion } from "framer-motion";
import { fadeUp } from "@/components/ui/reveal";
import { cn } from "@/lib/utils";

export function Panel({ title, subtitle, action, className, children }: { title: string; subtitle?: string; action?: React.ReactNode; className?: string; children: React.ReactNode }) {
  return (
    <motion.section variants={fadeUp} className={cn("glass rounded-2xl p-5", className)}>
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h2 className="font-display font-semibold">{title}</h2>
          {subtitle && <p className="text-muted mt-0.5 text-xs">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </motion.section>
  );
}
