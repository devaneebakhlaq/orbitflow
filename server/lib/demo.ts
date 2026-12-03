import bcrypt from "bcryptjs";
import { prisma } from "./prisma";

export const DEMO_EMAIL = "demo@orbitflow.io";
export const DEMO_PASSWORD = "demo1234";
export const DEMO_NAME = "Demo Manager";

/**
 * Creates the demo account if missing, and guarantees it always has rich demo data
 * if its workspace is currently empty.
 */
export async function ensureDemoUser() {
  let user = await prisma.user.findUnique({ where: { email: DEMO_EMAIL } });
  if (!user) {
    const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
    try {
      user = await prisma.user.create({
        data: { name: DEMO_NAME, email: DEMO_EMAIL, passwordHash, plan: "PRO", avatarColor: "violet" },
      });
    } catch {
      user = await prisma.user.findUniqueOrThrow({ where: { email: DEMO_EMAIL } });
    }
  }

  const [projectCount, taskCount] = await Promise.all([
    prisma.project.count({ where: { userId: user.id } }),
    prisma.task.count({ where: { userId: user.id } }),
  ]);

  if (projectCount === 0 && taskCount === 0) {
    await seedSampleData(user.id);
  }

  return user;
}

/** Populates rich projects, team members, 30-day sprint tasks, and activity logs for a workspace. */
export async function seedSampleData(userId: string) {
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;

  const members = await Promise.all([
    prisma.teamMember.create({
      data: { userId, name: "Aria Chen", email: "aria@orbitflow.io", role: "Design Lead", department: "Design", avatarColor: "violet", status: "ONLINE", capacity: 82 },
    }),
    prisma.teamMember.create({
      data: { userId, name: "Liam Vance", email: "liam@orbitflow.io", role: "Systems Architect", department: "Engineering", avatarColor: "cyan", status: "ONLINE", capacity: 90 },
    }),
    prisma.teamMember.create({
      data: { userId, name: "Nora Patel", email: "nora@orbitflow.io", role: "Product Manager", department: "Product", avatarColor: "emerald", status: "BUSY", capacity: 72 },
    }),
    prisma.teamMember.create({
      data: { userId, name: "Kai Morales", email: "kai@orbitflow.io", role: "Operations Lead", department: "Operations", avatarColor: "amber", status: "AWAY", capacity: 58 },
    }),
    prisma.teamMember.create({
      data: { userId, name: "Elena Rostova", email: "elena@orbitflow.io", role: "Frontend Engineer", department: "Engineering", avatarColor: "rose", status: "ONLINE", capacity: 78 },
    }),
    prisma.teamMember.create({
      data: { userId, name: "Marcus Sterling", email: "marcus@orbitflow.io", role: "Growth Strategist", department: "Marketing", avatarColor: "violet", status: "BUSY", capacity: 64 },
    }),
  ]);

  const projects = await Promise.all([
    prisma.project.create({
      data: {
        userId,
        name: "Platform Redesign v3",
        description: "Interactive Three.js WebGL hero, GSAP choreography, and responsive command workspace.",
        color: "violet",
        status: "ACTIVE",
        dueDate: new Date(now + 14 * day),
      },
    }),
    prisma.project.create({
      data: {
        userId,
        name: "Q4 Operations Sprint",
        description: "Streamline cross-team handoffs, SLA tracking, and Express API velocity reporting.",
        color: "cyan",
        status: "ACTIVE",
        dueDate: new Date(now + 21 * day),
      },
    }),
    prisma.project.create({
      data: {
        userId,
        name: "Mobile Workspace App",
        description: "Touch-first Kanban triage, push alerts, and offline sync for field teams.",
        color: "rose",
        status: "ACTIVE",
        dueDate: new Date(now + 30 * day),
      },
    }),
    prisma.project.create({
      data: {
        userId,
        name: "Enterprise Security Audit",
        description: "SOC-2 compliance checks, session rotation, and role permission boundaries.",
        color: "amber",
        status: "ON_HOLD",
        dueDate: new Date(now + 40 * day),
      },
    }),
    prisma.project.create({
      data: {
        userId,
        name: "Customer Onboarding Portal",
        description: "Self-serve workspace setup, team invites, and interactive walkthroughs.",
        color: "emerald",
        status: "COMPLETED",
        dueDate: new Date(now - 3 * day),
      },
    }),
  ]);

  const taskSeeds: {
    title: string;
    description: string;
    status: "BACKLOG" | "TODO" | "IN_PROGRESS" | "REVIEW" | "DONE";
    priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
    tags: string;
    projectId: string;
    assigneeId: string;
    daysAgo: number;
    dueIn?: number;
    completedDaysAgo?: number;
  }[] = [
    { title: "Finalize 3D hero shaders & particle density", description: "Optimize Three.js orbital geometry for 60fps across laptops and mobile.", status: "IN_PROGRESS", priority: "HIGH", tags: "Three.js,Frontend", projectId: projects[0].id, assigneeId: members[0].id, daysAgo: 2, dueIn: 4 },
    { title: "Audit Express API rate limits & auth middleware", description: "Verify JWT cookie validation across all management endpoints.", status: "REVIEW", priority: "URGENT", tags: "Security,Express", projectId: projects[1].id, assigneeId: members[1].id, daysAgo: 3, dueIn: 1 },
    { title: "Polish Kanban drag-and-drop transitions", description: "Add GSAP micro-motion when dropping cards between columns.", status: "TODO", priority: "HIGH", tags: "GSAP,UX", projectId: projects[0].id, assigneeId: members[4].id, daysAgo: 1, dueIn: 6 },
    { title: "Design mobile bottom-sheet task editor", description: "Responsive drawer for editing priorities and due dates on small screens.", status: "TODO", priority: "MEDIUM", tags: "Mobile,UI", projectId: projects[2].id, assigneeId: members[0].id, daysAgo: 2, dueIn: 9 },
    { title: "Prepare Q4 executive metrics deck", description: "Compile velocity, burn-down, and team capacity charts.", status: "BACKLOG", priority: "MEDIUM", tags: "Ops,Reporting", projectId: projects[1].id, assigneeId: members[2].id, daysAgo: 4, dueIn: 12 },
    { title: "Define SOC-2 audit evidence checklist", description: "Document database backup retention and access logs.", status: "BACKLOG", priority: "LOW", tags: "Compliance", projectId: projects[3].id, assigneeId: members[3].id, daysAgo: 6, dueIn: 25 },
    { title: "Implement offline optimistic queue for mobile", description: "Cache board mutations when network drops.", status: "IN_PROGRESS", priority: "HIGH", tags: "Mobile,Sync", projectId: projects[2].id, assigneeId: members[1].id, daysAgo: 4, dueIn: 8 },
    { title: "Review Q4 launch campaign landing copy", description: "Align headline messaging with OrbitFlow v2 release.", status: "REVIEW", priority: "MEDIUM", tags: "Marketing,Copy", projectId: projects[0].id, assigneeId: members[5].id, daysAgo: 5, dueIn: 3 },
    { title: "Build team capacity threshold alerts", description: "Highlight members above 85% weekly workload in amber/rose.", status: "TODO", priority: "HIGH", tags: "Team,Analytics", projectId: projects[1].id, assigneeId: members[2].id, daysAgo: 3, dueIn: 5 },
    { title: "Implement Ctrl+K command palette", description: "Instant search across pages, projects, and tasks.", status: "DONE", priority: "HIGH", tags: "Productivity", projectId: projects[0].id, assigneeId: members[4].id, daysAgo: 7, completedDaysAgo: 1 },
    { title: "Automate weekly capacity digest", description: "Aggregate team workload and open task totals.", status: "DONE", priority: "MEDIUM", tags: "Operations", projectId: projects[1].id, assigneeId: members[3].id, daysAgo: 10, completedDaysAgo: 2 },
    { title: "Ship onboarding checklist modal", description: "Interactive walkthrough for new workspace managers.", status: "DONE", priority: "LOW", tags: "Growth", projectId: projects[4].id, assigneeId: members[2].id, daysAgo: 14, completedDaysAgo: 4 },
    { title: "Database index tuning for tasks & projects", description: "Composite indexes on status, userId, and projectId.", status: "DONE", priority: "HIGH", tags: "Postgres,Prisma", projectId: projects[1].id, assigneeId: members[1].id, daysAgo: 16, completedDaysAgo: 7 },
    { title: "Design dark & light glassmorphism tokens", description: "Consistent surface contrast across charts and cards.", status: "DONE", priority: "MEDIUM", tags: "Design", projectId: projects[0].id, assigneeId: members[0].id, daysAgo: 20, completedDaysAgo: 11 },
    { title: "Set up Express backend healthcheck & CORS", description: "Dedicated API server on port 4000 with cookie support.", status: "DONE", priority: "HIGH", tags: "Express,Backend", projectId: projects[1].id, assigneeId: members[1].id, daysAgo: 18, completedDaysAgo: 9 },
    { title: "Create customer portal role templates", description: "Preconfigured Admin, Manager, and Viewer roles.", status: "DONE", priority: "MEDIUM", tags: "Onboarding", projectId: projects[4].id, assigneeId: members[3].id, daysAgo: 24, completedDaysAgo: 15 },
    { title: "Prototype 3D Project Orbit visualizer", description: "Interactive drag-to-orbit Three.js satellite rings.", status: "DONE", priority: "HIGH", tags: "Three.js,3D", projectId: projects[0].id, assigneeId: members[4].id, daysAgo: 22, completedDaysAgo: 13 },
    { title: "Configure Neon serverless connection pooling", description: "Separated pooled DATABASE_URL and DIRECT_URL.", status: "DONE", priority: "URGENT", tags: "Infra", projectId: projects[4].id, assigneeId: members[1].id, daysAgo: 27, completedDaysAgo: 19 },
  ];

  for (const [idx, t] of taskSeeds.entries()) {
    await prisma.task.create({
      data: {
        userId,
        title: t.title,
        description: t.description,
        status: t.status,
        priority: t.priority,
        tags: t.tags,
        position: idx,
        projectId: t.projectId,
        assigneeId: t.assigneeId,
        createdAt: new Date(now - t.daysAgo * day),
        dueDate: t.dueIn ? new Date(now + t.dueIn * day) : null,
        completedAt: t.completedDaysAgo ? new Date(now - t.completedDaysAgo * day) : null,
      },
    });
  }

  await prisma.activityLog.createMany({
    data: [
      { userId, action: "completed task", entityType: "TASK", entityTitle: "Implement Ctrl+K command palette", createdAt: new Date(now - 2 * 3600 * 1000) },
      { userId, action: "moved to review", entityType: "TASK", entityTitle: "Audit Express API rate limits & auth middleware", createdAt: new Date(now - 5 * 3600 * 1000) },
      { userId, action: "created task", entityType: "TASK", entityTitle: "Polish Kanban drag-and-drop transitions", createdAt: new Date(now - 14 * 3600 * 1000) },
      { userId, action: "updated project", entityType: "PROJECT", entityTitle: "Platform Redesign v3", createdAt: new Date(now - day) },
      { userId, action: "added member", entityType: "TEAM", entityTitle: "Elena Rostova", createdAt: new Date(now - 2 * day) },
      { userId, action: "completed task", entityType: "TASK", entityTitle: "Automate weekly capacity digest", createdAt: new Date(now - 2 * day - 4 * 3600 * 1000) },
      { userId, action: "created project", entityType: "PROJECT", entityTitle: "Mobile Workspace App", createdAt: new Date(now - 3 * day) },
      { userId, action: "completed project", entityType: "PROJECT", entityTitle: "Customer Onboarding Portal", createdAt: new Date(now - 4 * day) },
    ],
  });
}
