import { Router } from "express";
import { prisma } from "../lib/prisma";
import { requireAuth, type AuthedRequest } from "../lib/auth";

export const analyticsRouter = Router();
analyticsRouter.use(requireAuth);

const PLAN_PRICE = { FREE: 0, PRO: 19, TEAM: 49 } as const;

analyticsRouter.get("/", async (req: AuthedRequest, res) => {
  const userId = req.user!.sub;
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const [projects, tasks, members, users, usersByPlan, recentUsers] = await Promise.all([
    prisma.project.findMany({ where: { userId }, include: { tasks: { select: { status: true } } } }),
    prisma.task.findMany({ where: { userId }, select: { id: true, status: true, priority: true, createdAt: true, completedAt: true } }),
    prisma.teamMember.findMany({ where: { userId }, select: { id: true, name: true, department: true, capacity: true, status: true } }),
    prisma.user.count(),
    prisma.user.groupBy({ by: ["plan"], _count: { _all: true } }),
    prisma.user.findMany({ where: { createdAt: { gte: since } }, select: { createdAt: true } }),
  ]);

  const days: { date: string; label: string; created: number; completed: number; signups: number; totalUsers: number }[] = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    const key = d.toISOString().slice(0, 10);
    days.push({
      date: key,
      label: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      created: 0,
      completed: 0,
      signups: 0,
      totalUsers: 0,
    });
  }
  const index = new Map(days.map((d, i) => [d.date, i]));

  const statusCounts: Record<string, number> = { BACKLOG: 0, TODO: 0, IN_PROGRESS: 0, REVIEW: 0, DONE: 0 };
  const priorityCounts: Record<string, number> = { LOW: 0, MEDIUM: 0, HIGH: 0, URGENT: 0 };

  for (const t of tasks) {
    statusCounts[t.status] = (statusCounts[t.status] ?? 0) + 1;
    priorityCounts[t.priority] = (priorityCounts[t.priority] ?? 0) + 1;
    const ci = index.get(t.createdAt.toISOString().slice(0, 10));
    if (ci !== undefined) days[ci].created += 1;
    if (t.completedAt) {
      const fi = index.get(t.completedAt.toISOString().slice(0, 10));
      if (fi !== undefined) days[fi].completed += 1;
    }
  }

  for (const u of recentUsers) {
    const i = index.get(u.createdAt.toISOString().slice(0, 10));
    if (i !== undefined) days[i].signups += 1;
  }

  let running = users - recentUsers.length;
  for (const d of days) {
    running += d.signups;
    d.totalUsers = running;
  }

  const totalTasks = tasks.length;
  const completedTasks = statusCounts.DONE;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const activeProjects = projects.filter((p) => p.status === "ACTIVE").length;
  const avgCapacity = members.length > 0 ? Math.round(members.reduce((s, m) => s + m.capacity, 0) / members.length) : 0;

  const halfCompleted = (from: number, to: number) => days.slice(from, to).reduce((s, d) => s + d.completed, 0);
  const prev = halfCompleted(0, 15) || 1;
  const growth = +(((halfCompleted(15, 30) - prev) / prev) * 100).toFixed(1);
  const mrr = usersByPlan.reduce((s, p) => s + PLAN_PRICE[p.plan] * p._count._all, 0);

  res.json({
    kpis: {
      totalTasks,
      completedTasks,
      completionRate,
      activeProjects,
      totalProjects: projects.length,
      teamCount: members.length,
      avgCapacity,
      growth,
      users,
      mrr,
    },
    series: days,
    statuses: [
      { name: "Backlog", value: statusCounts.BACKLOG },
      { name: "To Do", value: statusCounts.TODO },
      { name: "In Progress", value: statusCounts.IN_PROGRESS },
      { name: "In Review", value: statusCounts.REVIEW },
      { name: "Done", value: statusCounts.DONE },
    ].filter((s) => s.value > 0),
    priorities: [
      { name: "Urgent", value: priorityCounts.URGENT },
      { name: "High", value: priorityCounts.HIGH },
      { name: "Medium", value: priorityCounts.MEDIUM },
      { name: "Low", value: priorityCounts.LOW },
    ],
    projectHealth: projects.map((p) => {
      const tot = p.tasks.length;
      const done = p.tasks.filter((t) => t.status === "DONE").length;
      return {
        id: p.id,
        name: p.name,
        status: p.status,
        color: p.color,
        total: tot,
        done,
        progress: tot > 0 ? Math.round((done / tot) * 100) : p.status === "COMPLETED" ? 100 : 0,
      };
    }),
    plans: usersByPlan.map((p) => ({ plan: p.plan, users: p._count._all, revenue: PLAN_PRICE[p.plan] * p._count._all })),
  });
});
