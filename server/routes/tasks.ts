import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { requireAuth, type AuthedRequest } from "../lib/auth";
import { logActivity } from "../lib/activity";

export const tasksRouter = Router();
tasksRouter.use(requireAuth);

const createSchema = z.object({
  title: z.string().trim().min(2, "Task title must be at least 2 characters").max(140),
  description: z.string().trim().max(1000).optional().default(""),
  status: z.enum(["BACKLOG", "TODO", "IN_PROGRESS", "REVIEW", "DONE"]).optional().default("TODO"),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).optional().default("MEDIUM"),
  tags: z.string().trim().max(120).optional().default(""),
  projectId: z.string().optional().nullable(),
  assigneeId: z.string().optional().nullable(),
  dueDate: z.string().optional().nullable(),
});

const updateSchema = z.object({
  title: z.string().trim().min(2).max(140).optional(),
  description: z.string().trim().max(1000).optional(),
  status: z.enum(["BACKLOG", "TODO", "IN_PROGRESS", "REVIEW", "DONE"]).optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).optional(),
  tags: z.string().trim().max(120).optional(),
  position: z.number().int().optional(),
  projectId: z.string().optional().nullable(),
  assigneeId: z.string().optional().nullable(),
  dueDate: z.string().optional().nullable(),
});

tasksRouter.get("/", async (req: AuthedRequest, res) => {
  const projectId = typeof req.query.projectId === "string" ? req.query.projectId : undefined;
  const status = typeof req.query.status === "string" ? req.query.status : undefined;

  const tasks = await prisma.task.findMany({
    where: {
      userId: req.user!.sub,
      ...(projectId ? { projectId } : {}),
      ...(status ? { status: status as "BACKLOG" | "TODO" | "IN_PROGRESS" | "REVIEW" | "DONE" } : {}),
    },
    orderBy: [{ position: "asc" }, { createdAt: "desc" }],
    include: {
      project: { select: { id: true, name: true, color: true } },
      assignee: { select: { id: true, name: true, avatarColor: true, role: true } },
    },
  });

  res.json({ tasks });
});

tasksRouter.post("/", async (req: AuthedRequest, res) => {
  const parsed = createSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0].message });
    return;
  }

  const { title, description, status, priority, tags, projectId, assigneeId, dueDate } = parsed.data;

  const task = await prisma.task.create({
    data: {
      userId: req.user!.sub,
      title,
      description,
      status,
      priority,
      tags,
      projectId: projectId || null,
      assigneeId: assigneeId || null,
      dueDate: dueDate ? new Date(dueDate) : null,
      completedAt: status === "DONE" ? new Date() : null,
    },
    include: {
      project: { select: { id: true, name: true, color: true } },
      assignee: { select: { id: true, name: true, avatarColor: true, role: true } },
    },
  });

  await logActivity(req.user!.sub, "created task", "TASK", task.title);
  res.status(201).json({ task });
});

tasksRouter.patch("/:id", async (req: AuthedRequest, res) => {
  const id = String(req.params.id);
  const existing = await prisma.task.findFirst({ where: { id, userId: req.user!.sub } });
  if (!existing) {
    res.status(404).json({ error: "Task not found" });
    return;
  }

  const parsed = updateSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0].message });
    return;
  }

  const { dueDate, status, ...rest } = parsed.data;
  const completedAt =
    status === "DONE" && existing.status !== "DONE"
      ? new Date()
      : status && status !== "DONE"
      ? null
      : existing.completedAt;

  const task = await prisma.task.update({
    where: { id },
    data: {
      ...rest,
      ...(status ? { status, completedAt } : {}),
      ...(dueDate !== undefined ? { dueDate: dueDate ? new Date(dueDate) : null } : {}),
    },
    include: {
      project: { select: { id: true, name: true, color: true } },
      assignee: { select: { id: true, name: true, avatarColor: true, role: true } },
    },
  });

  const action =
    status && status !== existing.status
      ? status === "DONE"
        ? "completed task"
        : `moved to ${status.toLowerCase().replace("_", " ")}`
      : "updated task";
  await logActivity(req.user!.sub, action, "TASK", task.title);

  res.json({ task });
});

tasksRouter.delete("/:id", async (req: AuthedRequest, res) => {
  const id = String(req.params.id);
  const existing = await prisma.task.findFirst({ where: { id, userId: req.user!.sub } });
  if (!existing) {
    res.status(404).json({ error: "Task not found" });
    return;
  }

  await prisma.task.delete({ where: { id } });
  await logActivity(req.user!.sub, "deleted task", "TASK", existing.title);
  res.json({ ok: true });
});
