"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { motion } from "framer-motion";
import { Activity, ArrowUpRight, CheckCircle2, FolderKanban, Kanban, Layers, Plus, Sparkles, Users } from "lucide-react";
import { useUser } from "@/components/dashboard/user-context";
import { useAnalytics } from "@/components/dashboard/use-analytics";
import { KpiCard, SkeletonCard } from "@/components/dashboard/kpi-card";
import { Panel } from "@/components/dashboard/panel";
import { VelocityAreaChart } from "@/components/dashboard/charts";
import { OrbitCluster } from "@/components/three/orbit-cluster";
import { stagger, fadeUp } from "@/components/ui/reveal";
import { Button } from "@/components/ui/button";

type ActivityItem = { id: string; action: string; entityType: string; entityTitle: string; createdAt: string };

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

export default function OverviewPage() {
  const { user } = useUser();
  const { data, error } = useAnalytics();
  const [activities, setActivities] = useState<ActivityItem[] | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/activity")
      .then((r) => r.json())
      .then((j) => setActivities(j.activities ?? []))
      .catch(() => setActivities([]));
  }, []);

  useEffect(() => {
    const el = gridRef.current;
    if (!el || !data || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.from("[data-overview-card]", {
        opacity: 0,
        y: 20,
        duration: 0.55,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform",
      });
    }, el);
    return () => ctx.revert();
  }, [data]);

  const orbitItems =
    data?.projectHealth.map((p) => ({
      id: p.id,
      label: p.name,
      color: p.color,
      progress: p.progress,
    })) ?? [];

  return (
    <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-4">
      <motion.div variants={fadeUp} className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-600 via-brand-700 to-accent-500 p-6 text-white sm:p-8">
        <motion.div aria-hidden className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/20 blur-3xl" animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 8, repeat: Infinity }} />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="flex items-center gap-2 text-sm text-white/80">
              <Sparkles className="h-4 w-4" /> {greeting()}
            </p>
            <h2 className="font-display mt-1 text-3xl font-bold">Hi {user.name.split(" ")[0]}, here&apos;s your command center</h2>
            <p className="mt-2 max-w-lg text-sm text-white/80">Track sprint momentum, active projects, and team workload in real time.</p>
          </div>
          <div className="flex flex-wrap gap-2.5 self-start sm:self-auto">
            <Button href="/dashboard/tasks" variant="white">
              <Kanban className="h-4 w-4" /> Open Board
            </Button>
            <Button href="/dashboard/projects" variant="ghost" className="bg-white/15 text-white hover:bg-white/25">
              <Plus className="h-4 w-4" /> Manage Projects
            </Button>
          </div>
        </div>
      </motion.div>

      {error && <p className="text-sm text-rose-500">{error}</p>}

      <div ref={gridRef}>
        {data ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            <div data-overview-card>
              <KpiCard icon={CheckCircle2} label="Completion rate" value={data.kpis.completionRate} suffix="%" delta={data.kpis.growth} />
            </div>
            <div data-overview-card>
              <KpiCard icon={Layers} label="Total tasks" value={data.kpis.totalTasks} tint="from-cyan-400 to-blue-600" />
            </div>
            <div data-overview-card>
              <KpiCard icon={FolderKanban} label="Active projects" value={data.kpis.activeProjects} tint="from-pink-400 to-rose-600" />
            </div>
            <div data-overview-card>
              <KpiCard icon={Users} label="Avg team load" value={data.kpis.avgCapacity} suffix="%" tint="from-emerald-400 to-teal-600" />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        )}
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Panel
          title="Sprint velocity"
          subtitle="Tasks created vs completed (30 days)"
          className="xl:col-span-2"
          action={
            <Link href="/dashboard/analytics" className="text-muted flex items-center gap-1 text-xs hover:text-brand-400">
              Full analytics <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          }
        >
          {data ? <VelocityAreaChart data={data.series} /> : <SkeletonCard className="h-[280px]" />}
        </Panel>

        <Panel
          title="3D Project Orbit"
          subtitle="Drag to rotate · Live project satellites"
          action={
            <Link href="/dashboard/projects" className="text-muted flex items-center gap-1 text-xs hover:text-brand-400">
              Projects <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          }
        >
          <OrbitCluster items={orbitItems} height={260} />
        </Panel>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel
          title="Active projects"
          subtitle="Live completion status"
          action={
            <Link href="/dashboard/projects" className="text-muted flex items-center gap-1 text-xs hover:text-brand-400">
              View all <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          }
        >
          <div className="space-y-3.5">
            {!data && [0, 1, 2].map((i) => <SkeletonCard key={i} className="h-14" />)}
            {data?.projectHealth.length === 0 && <p className="text-muted text-sm">No projects yet — create your first one!</p>}
            {data?.projectHealth.slice(0, 4).map((p) => (
              <Link
                key={p.id}
                href={`/dashboard/tasks?projectId=${p.id}`}
                className="block rounded-xl border border-soft p-3.5 transition hover:border-brand-400/50"
              >
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold">{p.name}</span>
                  <span className="text-xs font-bold text-brand-400">{p.progress}%</span>
                </div>
                <div className="text-muted mt-1 text-xs">
                  {p.done} of {p.total} tasks done · <span className="capitalize">{p.status.toLowerCase().replace("_", " ")}</span>
                </div>
                <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-black/5 dark:bg-white/5">
                  <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-accent-400 transition-all duration-700" style={{ width: `${p.progress}%` }} />
                </div>
              </Link>
            ))}
          </div>
        </Panel>

        <Panel title="Recent activity" subtitle="Latest workspace updates">
          <div className="space-y-2.5">
            {!activities && [0, 1, 2].map((i) => <SkeletonCard key={i} className="h-14" />)}
            {activities?.length === 0 && <p className="text-muted text-sm">No activity recorded yet.</p>}
            {activities?.slice(0, 6).map((a, i) => (
              <motion.div
                key={a.id}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.05 + i * 0.05 }}
                className="flex items-center gap-3 rounded-xl border border-soft p-3"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand-500/15 text-brand-400">
                  <Activity className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm">
                    <span className="font-medium capitalize">{a.action}</span>{" "}
                    <span className="text-brand-400 font-semibold">{a.entityTitle}</span>
                  </div>
                  <div className="text-muted text-xs">{new Date(a.createdAt).toLocaleString()}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </Panel>
      </div>
    </motion.div>
  );
}
