"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, KeyRound, Loader2, Palette, ShieldCheck, UserRound } from "lucide-react";
import { useTheme } from "next-themes";
import { Avatar, avatarGradients, useUser } from "@/components/dashboard/user-context";
import { Panel } from "@/components/dashboard/panel";
import { Button } from "@/components/ui/button";
import { stagger } from "@/components/ui/reveal";
import { cn } from "@/lib/utils";

function Toast({ msg, ok }: { msg: string; ok: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20 }}
      className={cn("fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-white shadow-2xl", ok ? "bg-emerald-500" : "bg-rose-500")}
    >
      {ok && <Check className="h-4 w-4" />} {msg}
    </motion.div>
  );
}

const PLANS = [
  { id: "FREE", label: "Free", price: "$0/mo", desc: "Up to 5 active projects" },
  { id: "PRO", label: "Pro", price: "$19/mo", desc: "Unlimited projects & analytics" },
  { id: "TEAM", label: "Team", price: "$49/mo", desc: "Unlimited members & audit logs" },
] as const;

export default function SettingsPage() {
  const { user, setUser } = useUser();
  const { resolvedTheme, setTheme } = useTheme();
  const [name, setName] = useState(user.name);
  const [color, setColor] = useState(user.avatarColor);
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "" });
  const [busy, setBusy] = useState<"" | "profile" | "password" | "plan">("");
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);

  async function save(kind: "profile" | "password" | "plan", planOverride?: "FREE" | "PRO" | "TEAM") {
    setBusy(kind);
    const body = kind === "profile" ? { name, avatarColor: color } : kind === "plan" ? { plan: planOverride } : pw;
    const res = await fetch("/api/user", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const json = await res.json().catch(() => ({}));
    setBusy("");
    if (res.ok) {
      setUser({ ...user, ...json.user });
      if (kind === "password") setPw({ currentPassword: "", newPassword: "" });
      setToast({
        msg: kind === "profile" ? "Profile saved" : kind === "plan" ? `Switched to ${planOverride} plan` : "Password changed",
        ok: true,
      });
    } else {
      setToast({ msg: json.error || "Could not save", ok: false });
    }
    setTimeout(() => setToast(null), 2500);
  }

  const input = "glass w-full rounded-xl px-3.5 py-2.5 text-sm outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15";

  return (
    <motion.div variants={stagger} initial="hidden" animate="show" className="mx-auto grid max-w-4xl gap-4">
      <Panel title="Profile" subtitle="How you appear in OrbitFlow" action={<UserRound className="text-muted h-5 w-5" />}>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <motion.div key={color + name} initial={{ scale: 0.8, rotate: -8 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 260, damping: 14 }}>
            <Avatar name={name || "?"} color={color} className="h-20 w-20 rounded-2xl text-2xl" />
          </motion.div>
          <div className="flex-1 space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">Full name</span>
              <input value={name} onChange={(e) => setName(e.target.value)} className={input} />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">Email</span>
              <input value={user.email} disabled className={cn(input, "opacity-60")} />
            </label>
            <div>
              <span className="mb-2 block text-sm font-medium">Avatar colour</span>
              <div className="flex gap-2.5">
                {Object.entries(avatarGradients).map(([key, g]) => (
                  <button
                    key={key}
                    onClick={() => setColor(key)}
                    aria-label={key}
                    className={cn(
                      "relative h-9 w-9 rounded-full bg-gradient-to-br transition hover:scale-110",
                      g,
                      color === key && "ring-2 ring-brand-400 ring-offset-2 ring-offset-[var(--bg)]"
                    )}
                  >
                    {color === key && <Check className="absolute inset-0 m-auto h-4 w-4 text-white" />}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="mt-6 flex justify-end">
          <Button onClick={() => save("profile")} disabled={busy !== ""}>
            {busy === "profile" ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save profile"}
          </Button>
        </div>
      </Panel>

      <div className="grid gap-4 md:grid-cols-2">
        <Panel title="Password" subtitle="Change your login password" action={<KeyRound className="text-muted h-5 w-5" />}>
          <div className="space-y-3">
            <input type="password" placeholder="Current password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} className={input} />
            <input type="password" placeholder="New password (6+ characters)" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} className={input} />
          </div>
          <div className="mt-4 flex justify-end">
            <Button variant="outline" onClick={() => save("password")} disabled={busy !== "" || !pw.currentPassword || !pw.newPassword}>
              {busy === "password" ? <Loader2 className="h-4 w-4 animate-spin" /> : "Update password"}
            </Button>
          </div>
        </Panel>

        <Panel title="Appearance" subtitle="Theme preference" action={<Palette className="text-muted h-5 w-5" />}>
          <div className="grid grid-cols-2 gap-3">
            {(["light", "dark"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTheme(t)}
                className={cn(
                  "rounded-xl border p-3 text-left text-sm capitalize transition",
                  resolvedTheme === t ? "border-brand-500 bg-brand-500/10" : "border-soft hover:border-brand-400/50"
                )}
              >
                <div className={cn("mb-2 h-14 rounded-lg", t === "light" ? "bg-gradient-to-br from-white to-slate-200" : "bg-gradient-to-br from-slate-800 to-black")} />
                {t}
              </button>
            ))}
          </div>
        </Panel>
      </div>

      <Panel title="Workspace Plan" subtitle="Manage your OrbitFlow subscription tier" action={<ShieldCheck className="text-muted h-5 w-5" />}>
        <div className="grid gap-3 sm:grid-cols-3">
          {PLANS.map((p) => {
            const active = user.plan === p.id;
            return (
              <button
                key={p.id}
                type="button"
                disabled={busy !== ""}
                onClick={() => !active && save("plan", p.id)}
                className={cn(
                  "rounded-2xl border p-4 text-left transition",
                  active ? "border-brand-500 bg-brand-500/10 ring-1 ring-brand-500/40" : "border-soft hover:border-brand-400/50"
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="font-display font-bold">{p.label}</span>
                  <span className="text-xs font-semibold text-brand-400">{p.price}</span>
                </div>
                <p className="text-muted mt-1 text-xs">{p.desc}</p>
                <div className="mt-3 text-xs font-semibold">
                  {active ? <span className="text-emerald-500">Current plan</span> : <span className="text-brand-400">Switch to {p.label} →</span>}
                </div>
              </button>
            );
          })}
        </div>
      </Panel>

      <AnimatePresence>{toast && <Toast {...toast} />}</AnimatePresence>
    </motion.div>
  );
}
