import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <span className={cn("relative grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 via-brand-600 to-accent-500 shadow-lg shadow-brand-500/30", className)}>
      <svg viewBox="0 0 24 24" className="h-5 w-5 text-white" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
        <ellipse cx="12" cy="12" rx="8.5" ry="3.8" transform="rotate(-28 12 12)" />
        <ellipse cx="12" cy="12" rx="8.5" ry="3.8" transform="rotate(28 12 12)" className="opacity-70" />
        <circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none" />
      </svg>
    </span>
  );
}

export function Logo({ href = "/", className }: { href?: string; className?: string }) {
  return (
    <Link href={href} className={cn("group flex items-center gap-2.5", className)}>
      <LogoMark className="transition-transform duration-500 group-hover:rotate-[30deg] group-hover:scale-105" />
      <span className="font-display text-lg font-bold tracking-tight">
        Orbit<span className="text-gradient">Flow</span>
      </span>
    </Link>
  );
}
