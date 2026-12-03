"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowRight, CheckCircle2, FolderKanban, Layers, Sparkles, TrendingUp, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HeroCanvas } from "@/components/three/hero-canvas";
import { GsapMagnetic } from "@/components/gsap/motion-primitives";

const words = ["Manage", "every", "project", "in", "orbit."];

const previewTabs = [
  { id: "board", label: "Kanban Board" },
  { id: "projects", label: "Projects" },
  { id: "team", label: "Team Load" },
] as const;

export function Hero() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState<(typeof previewTabs)[number]["id"]>("board");

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from("[data-hero-badge]", { opacity: 0, y: 18, scale: 0.92, duration: 0.55 })
        .from("[data-hero-word]", { opacity: 0, y: 44, rotateX: -25, duration: 0.75, stagger: 0.08 }, "-=0.25")
        .from("[data-hero-sub]", { opacity: 0, y: 20, duration: 0.65 }, "-=0.35")
        .from("[data-hero-cta]", { opacity: 0, y: 20, duration: 0.6 }, "-=0.4")
        .from("[data-hero-preview]", { opacity: 0, y: 55, scale: 0.96, duration: 0.9, ease: "power4.out" }, "-=0.35")
        .from("[data-hero-chip]", { opacity: 0, scale: 0.75, duration: 0.6, stagger: 0.14, ease: "back.out(1.7)" }, "-=0.45");

      // Subtle continuous float for chips
      gsap.to("[data-hero-chip]", {
        y: -10,
        duration: 2.8,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        stagger: 0.4,
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative overflow-hidden pt-32 pb-28 sm:pt-40 sm:pb-36">
      {/* Grid + Three.js Interactive 3D Canvas */}
      <div className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
      <HeroCanvas />

      <div
        aria-hidden
        className="pointer-events-none absolute -top-44 left-1/2 h-[540px] w-[860px] -translate-x-1/2 rounded-full bg-gradient-to-r from-brand-600/30 via-accent-500/20 to-pink-500/25 blur-[120px]"
      />

      <div className="relative mx-auto max-w-6xl px-6 text-center">
        <div
          data-hero-badge
          className="glass mx-auto inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium"
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          Projects · Kanban Tasks · Team Capacity
          <Sparkles className="h-3.5 w-3.5 text-brand-400" />
        </div>

        <h1 className="font-display mx-auto mt-7 max-w-4xl text-5xl font-extrabold leading-[1.05] tracking-tight sm:text-7xl [perspective:1000px]">
          {words.map((w, i) => (
            <span
              key={i}
              data-hero-word
              className={`mr-[0.25em] inline-block ${i === 4 ? "text-gradient" : ""}`}
            >
              {w}
            </span>
          ))}
        </h1>

        <p data-hero-sub className="text-muted mx-auto mt-6 max-w-2xl text-lg">
          Plan sprints, assign tasks across your team, and track delivery in real time — inside a tactile 3D-infused management workspace.
        </p>

        <div data-hero-cta className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <GsapMagnetic>
            <Button href="/signup" className="px-6 py-3 text-base">
              Start managing free <ArrowRight className="h-4 w-4" />
            </Button>
          </GsapMagnetic>
          <GsapMagnetic strength={0.2}>
            <Button href="/login" variant="outline" className="px-6 py-3 text-base">
              Explore live workspace
            </Button>
          </GsapMagnetic>
        </div>

        {/* Interactive Dashboard Preview */}
        <div data-hero-preview className="relative mx-auto mt-20 max-w-5xl">
          <div className="glass relative rounded-3xl p-3 shadow-2xl shadow-brand-900/25">
            <HeroPreview tab={tab} onTabChange={setTab} />
          </div>

          <FloatingChip
            className="-left-32 top-24 hidden xl:flex"
            icon={<CheckCircle2 className="h-4 w-4" />}
            title="Sprint velocity"
            sub="94% on-time delivery"
          />
          <FloatingChip
            className="-right-24 top-1/2 hidden xl:flex"
            icon={<TrendingUp className="h-4 w-4" />}
            title="+42% throughput"
            sub="vs last month"
          />
          <FloatingChip
            className="-bottom-7 left-[38%] hidden lg:flex"
            icon={<Users className="h-4 w-4" />}
            title="4 active squads"
            sub="74% avg capacity"
          />
        </div>
      </div>
    </section>
  );
}

function FloatingChip({ className, icon, title, sub }: { className: string; icon: React.ReactNode; title: string; sub: string }) {
  return (
    <div data-hero-chip className={`glass absolute z-10 items-center gap-3 rounded-2xl px-4 py-3 text-left shadow-xl ${className}`}>
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 text-white">
        {icon}
      </span>
      <div>
        <div className="text-sm font-semibold">{title}</div>
        <div className="text-muted text-xs">{sub}</div>
      </div>
    </div>
  );
}

function HeroPreview({ tab, onTabChange }: { tab: "board" | "projects" | "team"; onTabChange: (t: "board" | "projects" | "team") => void }) {
  return (
    <div className="bg-soft overflow-hidden rounded-2xl border border-soft text-left">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-soft px-4 py-3">
        <div className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-rose-400/80" />
          <span className="h-3 w-3 rounded-full bg-amber-400/80" />
          <span className="h-3 w-3 rounded-full bg-emerald-400/80" />
          <span className="text-muted ml-3 text-xs">app.orbitflow.io/dashboard</span>
        </div>
        <div className="glass flex rounded-xl p-1 text-xs">
          {previewTabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onTabChange(t.id)}
              className={`rounded-lg px-3 py-1 font-medium transition ${
                tab === t.id
                  ? "bg-gradient-to-r from-brand-500 to-accent-500 text-white shadow"
                  : "text-muted hover:text-[var(--text)]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-5">
        {tab === "board" && (
          <div className="grid gap-4 md:grid-cols-3">
            {[
              { col: "To Do", badge: "bg-slate-500/15 text-slate-400", items: [{ t: "Build Kanban GSAP transitions", tag: "UX · High" }, { t: "Prepare Q4 metrics deck", tag: "Ops · Medium" }] },
              { col: "In Progress", badge: "bg-brand-500/15 text-brand-400", items: [{ t: "Finalize 3D hero shaders", tag: "3D · High" }, { t: "Audit role-based permissions", tag: "Security · Urgent" }] },
              { col: "Done", badge: "bg-emerald-500/15 text-emerald-500", items: [{ t: "Command palette shortcuts", tag: "Shipped" }, { t: "Weekly capacity digest", tag: "Shipped" }] },
            ].map((col) => (
              <div key={col.col} className="rounded-xl border border-soft p-3.5">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-semibold">{col.col}</span>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${col.badge}`}>{col.items.length}</span>
                </div>
                <div className="space-y-2.5">
                  {col.items.map((item) => (
                    <div key={item.t} className="glass rounded-xl p-3 transition hover:-translate-y-0.5 hover:border-brand-400/50">
                      <div className="text-xs font-medium">{item.t}</div>
                      <div className="text-muted mt-1.5 text-[11px]">{item.tag}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "projects" && (
          <div className="grid gap-4 md:grid-cols-3">
            {[
              { name: "Platform Redesign v3", pct: 78, tasks: "14 / 18 tasks", bar: "from-brand-500 to-accent-400" },
              { name: "Q4 Operations Sprint", pct: 62, tasks: "10 / 16 tasks", bar: "from-cyan-400 to-blue-600" },
              { name: "Customer Onboarding", pct: 100, tasks: "12 / 12 tasks", bar: "from-emerald-400 to-teal-500" },
            ].map((p) => (
              <div key={p.name} className="rounded-xl border border-soft p-4">
                <div className="flex items-center justify-between">
                  <FolderKanban className="h-4 w-4 text-brand-400" />
                  <span className="text-xs font-bold">{p.pct}%</span>
                </div>
                <div className="mt-3 text-sm font-semibold">{p.name}</div>
                <div className="text-muted mt-1 text-xs">{p.tasks}</div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                  <div className={`h-full rounded-full bg-gradient-to-r ${p.bar}`} style={{ width: `${p.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "team" && (
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
            {[
              { name: "Aria Chen", role: "Design Lead", cap: 82, color: "from-violet-500 to-fuchsia-500" },
              { name: "Liam Vance", role: "Systems Architect", cap: 90, color: "from-cyan-400 to-blue-600" },
              { name: "Nora Patel", role: "Product Manager", cap: 68, color: "from-emerald-400 to-teal-600" },
              { name: "Kai Morales", role: "Operations Lead", cap: 54, color: "from-amber-400 to-orange-600" },
            ].map((m) => (
              <div key={m.name} className="rounded-xl border border-soft p-4">
                <div className="flex items-center gap-2.5">
                  <span className={`grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br text-xs font-bold text-white ${m.color}`}>
                    {m.name.split(" ").map((x) => x[0]).join("")}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold">{m.name}</div>
                    <div className="text-muted truncate text-[11px]">{m.role}</div>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between text-[11px]">
                  <span className="text-muted flex items-center gap-1"><Layers className="h-3 w-3" /> Workload</span>
                  <span className="font-semibold">{m.cap}%</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                  <div className={`h-full rounded-full bg-gradient-to-r ${m.color}`} style={{ width: `${m.cap}%` }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
