import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { requireAuth, type AuthedRequest } from "../lib/auth";
import { logActivity } from "../lib/activity";

export const projectsRouter = Router();
projectsRouter.use(requireAuth);

const createSchema = z.object({
  name: z.string().trim().min(2, "Project name must be at least 2 characters").max(80),
  description: z.string().trim().max(400).optional().default(""),
  color: z.enum(["violet", "cyan", "emerald", "rose", "amber"]).optional().default("violet"),
  status: z.enum(["ACTIVE", "ON_HOLD", "COMPLETED", "ARCHIVED"]).optional().default("ACTIVE"),
  dueDate: z.string().optional().nullable(),
});

const updateSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  description: z.string().trim().max(400).optional(),
  color: z.enum(["violet", "cyan", "emerald", "rose", "amber"]).optional(),
  status: z.enum(["ACTIVE", "ON_HOLD", "COMPLETED", "ARCHIVED"]).optional(),
  dueDate: z.string().optional().nullable(),
});

projectsRouter.get("/", async (req: AuthedRequest, res) => {
  const projects = await prisma.project.findMany({
    where: { userId: req.user!.sub },
    orderBy: { updatedAt: "desc" },
    include: { tasks: { select: { id: true, status: true, priority: true } } },
  });

  const formatted = projects.map((p) => {
    const total = p.tasks.length;
    const done = p.tasks.filter((t) => t.status === "DONE").length;
    const inProgress = p.tasks.filter((t) => t.status === "IN_PROGRESS" || t.status === "REVIEW").length;
    return {
      id: p.id,
      name: p.name,
      description: p.description,
      color: p.color,
      status: p.status,
      dueDate: p.dueDate,
      createdAt: p.createdAt,
      updatedAt: p.updatedAt,
      stats: {
        total,
        done,
        inProgress,
        progress: total > 0 ? Math.round((done / total) * 100) : p.status === "COMPLETED" ? 100 : 0,
      },
    };
  });

  res.json({ projects: formatted });
});

projectsRouter.post("/", async (req: AuthedRequest, res) => {
  const parsed = createSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0].message });
    return;
  }

  const { name, description, color, status, dueDate } = parsed.data;
  const project = await prisma.project.create({
    data: {
      userId: req.user!.sub,
      name,
      description,
      color,
      status,
      dueDate: dueDate ? new Date(dueDate) : null,
    },
  });

  await logActivity(req.user!.sub, "created project", "PROJECT", project.name);
  res.status(201).json({ project });
});

projectsRouter.patch("/:id", async (req: AuthedRequest, res) => {
  const id = String(req.params.id);
  const existing = await prisma.project.findFirst({ where: { id, userId: req.user!.sub } });
  if (!existing) {
    res.status(404).json({ error: "Project not found" });
    return;
  }

  const parsed = updateSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0].message });
    return;
  }

  const { dueDate, ...rest } = parsed.data;
  const project = await prisma.project.update({
    where: { id },
    data: {
      ...rest,
      ...(dueDate !== undefined ? { dueDate: dueDate ? new Date(dueDate) : null } : {}),
    },
  });

  await logActivity(req.user!.sub, "updated project", "PROJECT", project.name);
  res.json({ project });
});

projectsRouter.delete("/:id", async (req: AuthedRequest, res) => {
  const id = String(req.params.id);
  const existing = await prisma.project.findFirst({ where: { id, userId: req.user!.sub } });
  if (!existing) {
    res.status(404).json({ error: "Project not found" });
    return;
  }

  await prisma.project.delete({ where: { id } });
  await logActivity(req.user!.sub, "deleted project", "PROJECT", existing.name);
  res.json({ ok: true });
});
