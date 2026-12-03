"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Eye, EyeOff, Loader2, Lock, Mail, Sparkles, User } from "lucide-react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { OrbitCluster } from "@/components/three/orbit-cluster";

const DEMO = { email: "demo@orbitflow.io", password: "demo1234" };

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const isLogin = mode === "login";

  async function submit(data = form) {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isLogin ? { email: data.email, password: data.password } : data),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Something went wrong");
      const next = new URLSearchParams(window.location.search).get("next");
      router.push(next && next.startsWith("/dashboard") ? next : "/dashboard");
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
      setLoading(false);
    }
  }

  function useDemo() {
    const d = { ...form, ...DEMO };
    setForm(d);
    submit(d);
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left: form */}
      <div className="relative flex flex-col px-6 py-6 sm:px-12">
        <div className="flex items-center justify-between">
          <Logo />
          <ThemeToggle />
        </div>
        <div className="flex flex-1 items-center justify-center py-10">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }} className="w-full max-w-sm">
            <h1 className="font-display text-3xl font-bold tracking-tight">{isLogin ? "Welcome back" : "Create your workspace"}</h1>
            <p className="text-muted mt-2 text-sm">{isLogin ? "Log in to manage your projects, tasks, and team." : "Launch your OrbitFlow workspace in under a minute."}</p>

            <form onSubmit={(e) => { e.preventDefault(); submit(); }} className="mt-8 space-y-4">
              {!isLogin && (
                <Field icon={<User className="h-4 w-4" />} label="Full name">
                  <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" className="w-full bg-transparent outline-none" autoComplete="name" />
                </Field>
              )}
              <Field icon={<Mail className="h-4 w-4" />} label="Email">
                <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@company.com" className="w-full bg-transparent outline-none" autoComplete="email" />
              </Field>
              <Field icon={<Lock className="h-4 w-4" />} label="Password">
                <input required type={show ? "text" : "password"} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder={isLogin ? "Your password" : "At least 6 characters"} className="w-full bg-transparent outline-none" autoComplete={isLogin ? "current-password" : "new-password"} />
                <button type="button" onClick={() => setShow(!show)} className="text-muted" aria-label="Show password">{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
              </Field>

              <AnimatePresence>
                {error && (
                  <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto", x: [0, -6, 6, -4, 4, 0] }} exit={{ opacity: 0, height: 0 }} className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-500">
                    {error}
                  </motion.p>
                )}
              </AnimatePresence>

              <Button type="submit" disabled={loading} className="w-full py-3">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <>{isLogin ? "Log in" : "Create workspace"} <ArrowRight className="h-4 w-4" /></>}
              </Button>
            </form>

            {isLogin && (
              <>
                <div className="text-muted my-6 flex items-center gap-3 text-xs"><span className="h-px flex-1 bg-[var(--border)]" />or<span className="h-px flex-1 bg-[var(--border)]" /></div>
                <Button variant="outline" onClick={useDemo} disabled={loading} className="w-full py-3">
                  <Sparkles className="h-4 w-4 text-brand-400" /> Use demo workspace
                </Button>
                <p className="text-muted mt-3 text-center text-xs">demo@orbitflow.io · demo1234</p>
              </>
            )}

            <p className="text-muted mt-8 text-center text-sm">
              {isLogin ? "New to OrbitFlow? " : "Already have an account? "}
              <Link href={isLogin ? "/signup" : "/login"} className="font-semibold text-brand-400 hover:underline">{isLogin ? "Create an account" : "Log in"}</Link>
            </p>
          </motion.div>
        </div>
      </div>

      {/* Right: interactive Three.js showcase */}
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-accent-500 lg:block">
        <div className="bg-grid absolute inset-0 opacity-40 [--grid:rgba(255,255,255,0.08)]" />
        <div className="relative flex h-full flex-col justify-between px-14 py-14 text-white">
          <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2, duration: 0.8 }}>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur">
              Interactive 3D Workspace
            </span>
            <h2 className="font-display mt-4 text-4xl font-bold leading-tight">Plan clearly.<br />Deliver together.</h2>
            <p className="mt-3 max-w-md text-white/80">Drag the 3D orbit below — visualize projects, tasks, and team capacity in one unified command center.</p>
          </motion.div>

          <div className="my-4 rounded-3xl bg-black/20 p-3 ring-1 ring-white/15 backdrop-blur-md">
            <OrbitCluster height={310} showControls={false} />
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            {[
              ["Kanban", "Drag & move"],
              ["Projects", "Live progress"],
              ["Team", "Load balance"],
            ].map(([k, v]) => (
              <div key={k} className="rounded-2xl bg-white/10 px-3 py-3 backdrop-blur">
                <div className="font-display text-sm font-bold">{k}</div>
                <div className="text-xs text-white/75">{v}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      <span className="glass flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm transition focus-within:border-brand-500 focus-within:ring-4 focus-within:ring-brand-500/15">
        <span className="text-muted">{icon}</span>
        {children}
      </span>
    </label>
  );
}
