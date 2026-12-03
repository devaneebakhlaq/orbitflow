"use client";
import { motion } from "framer-motion";
import { CheckCircle2, DollarSign, FolderKanban, Users } from "lucide-react";
import { useAnalytics } from "@/components/dashboard/use-analytics";
import { KpiCard, SkeletonCard } from "@/components/dashboard/kpi-card";
import { Panel } from "@/components/dashboard/panel";
import { PriorityBarChart, SignupsChart, StatusPie, VelocityAreaChart } from "@/components/dashboard/charts";
import { stagger } from "@/components/ui/reveal";

export default function AnalyticsPage() {
  const { data, error } = useAnalytics();
  if (error) return <p className="text-sm text-rose-500">{error}</p>;
  if (!data)
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
        <SkeletonCard className="h-80" />
      </div>
    );

  const k = data.kpis;
  const maxRevenue = Math.max(1, ...data.plans.map((p) => p.revenue));
  return (
    <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-4">
      <motion.div variants={stagger} className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <KpiCard icon={CheckCircle2} label="Completed tasks" value={k.completedTasks} delta={k.growth} />
        <KpiCard icon={FolderKanban} label="Total projects" value={k.totalProjects} tint="from-cyan-400 to-blue-600" />
        <KpiCard icon={Users} label="Team members" value={k.teamCount} tint="from-pink-400 to-rose-600" />
        <KpiCard icon={DollarSign} label="Workspace MRR" value={k.mrr} prefix="$" tint="from-emerald-400 to-teal-600" />
      </motion.div>

      <Panel title="Task velocity" subtitle="Tasks created vs completed over the last 30 days">
        <VelocityAreaChart data={data.series} height={320} />
      </Panel>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Priority breakdown" subtitle="Tasks grouped by urgency" className="lg:col-span-2">
          <PriorityBarChart data={data.priorities} />
        </Panel>
        <Panel title="Status distribution" subtitle="Share of tasks across stages">
          <StatusPie data={data.statuses} />
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Workspace growth" subtitle="Total accounts over the last 30 days">
          <SignupsChart data={data.series} />
        </Panel>
        <Panel title="Revenue by plan" subtitle="Based on users' current plans">
          <div className="space-y-5 pt-2">
            {data.plans.map((p, i) => (
              <div key={p.plan}>
                <div className="mb-1.5 flex justify-between text-sm">
                  <span className="font-medium capitalize">
                    {p.plan.toLowerCase()} <span className="text-muted font-normal">· {p.users} users</span>
                  </span>
                  <span className="font-semibold">${p.revenue}</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-black/5 dark:bg-white/5">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.max(4, (p.revenue / maxRevenue) * 100)}%` }}
                    transition={{ delay: 0.3 + i * 0.15, duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
                    className="h-full rounded-full bg-gradient-to-r from-brand-500 to-accent-400"
                  />
                </div>
              </div>
            ))}
            <p className="text-muted text-xs">Plan prices: Free $0 · Pro $19 · Team $49 per month.</p>
          </div>
        </Panel>
      </div>
    </motion.div>
  );
}
