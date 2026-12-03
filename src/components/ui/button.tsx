"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type Variant = "primary" | "ghost" | "outline" | "white";
const styles: Record<Variant, string> = {
  primary:
    "text-white bg-gradient-to-r from-brand-500 via-brand-600 to-accent-500 bg-[length:200%_auto] hover:bg-right shadow-lg shadow-brand-500/30",
  ghost: "hover:bg-black/5 dark:hover:bg-white/5",
  outline: "glass hover:border-brand-400/60",
  white: "bg-white text-brand-700 shadow-lg shadow-black/10 hover:bg-white/90",
};

type Props = {
  href?: string;
  variant?: Variant;
  className?: string;
  children: React.ReactNode;
  type?: "button" | "submit";
  disabled?: boolean;
  onClick?: () => void;
};

export function Button({ href, variant = "primary", className, children, type = "button", disabled, onClick }: Props) {
  const cls = cn(
    "inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all duration-500 disabled:opacity-60 disabled:pointer-events-none",
    styles[variant],
    className
  );
  const motionProps = { whileHover: { y: -2 }, whileTap: { scale: 0.97 } };
  if (href)
    return (
      <motion.span {...motionProps} className="inline-flex">
        <Link href={href} className={cls}>{children}</Link>
      </motion.span>
    );
  return (
    <motion.button {...motionProps} type={type} disabled={disabled} onClick={onClick} className={cls}>
      {children}
    </motion.button>
  );
}
