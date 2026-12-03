"use client";
import { createContext, useContext, useState } from "react";

export type DashUser = {
  id: string;
  name: string;
  email: string;
  plan: string;
  avatarColor: string;
  createdAt: string | Date;
};

const Ctx = createContext<{ user: DashUser; setUser: (u: DashUser) => void } | null>(null);

export function UserProvider({ initial, children }: { initial: DashUser; children: React.ReactNode }) {
  const [user, setUser] = useState(initial);
  return <Ctx.Provider value={{ user, setUser }}>{children}</Ctx.Provider>;
}

export function useUser() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useUser must be used inside UserProvider");
  return v;
}

export const avatarGradients: Record<string, string> = {
  violet: "from-violet-500 to-fuchsia-500",
  cyan: "from-cyan-400 to-blue-600",
  emerald: "from-emerald-400 to-teal-600",
  rose: "from-rose-400 to-pink-600",
  amber: "from-amber-400 to-orange-600",
};

export function Avatar({ name, color, className = "h-9 w-9 text-sm" }: { name: string; color: string; className?: string }) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return (
    <span className={`grid shrink-0 place-items-center rounded-xl bg-gradient-to-br font-semibold text-white ${avatarGradients[color] ?? avatarGradients.violet} ${className}`}>
      {initials || "?"}
    </span>
  );
}
