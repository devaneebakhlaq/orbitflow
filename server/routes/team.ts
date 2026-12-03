import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { requireAuth, type AuthedRequest } from "../lib/auth";
import { logActivity } from "../lib/activity";

export const teamRouter = Router();
teamRouter.use(requireAuth);

const createSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  role: z.string().trim().min(2).max(60).optional().default("Product Engineer"),
  department: z.string().trim().min(2).max(60).optional().default("Engineering"),
  avatarColor: z.enum(["violet", "cyan", "emerald", "rose", "amber"]).optional().default("cyan"),
  status: z.enum(["ONLINE", "BUSY", "AWAY"]).optional().default("ONLINE"),
  capacity: z.number().int().min(0).max(100).optional().default(75),
});

const updateSchema = z.object({
  name: z.string().trim().min(2).max(60).optional(),
  email: z.string().trim().toLowerCase().email().optional(),
  role: z.string().trim().min(2).max(60).optional(),
  department: z.string().trim().min(2).max(60).optional(),
  avatarColor: z.enum(["violet", "cyan", "emerald", "rose", "amber"]).optional(),
  status: z.enum(["ONLINE", "BUSY", "AWAY"]).optional(),
  capacity: z.number().int().min(0).max(100).optional(),
});

teamRouter.get("/", async (req: AuthedRequest, res) => {
  const members = await prisma.teamMember.findMany({
    where: { userId: req.user!.sub },
    orderBy: { createdAt: "asc" },
    include: { tasks: { select: { id: true, status: true } } },
  });

  const formatted = members.map((m) => ({
    id: m.id,
    name: m.name,
    email: m.email,
    role: m.role,
    department: m.department,
    avatarColor: m.avatarColor,
    status: m.status,
    capacity: m.capacity,
    createdAt: m.createdAt,
    taskCount: m.tasks.length,
    openTasks: m.tasks.filter((t) => t.status !== "DONE").length,
  }));

  res.json({ members: formatted });
});

teamRouter.post("/", async (req: AuthedRequest, res) => {
  const parsed = createSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0].message });
    return;
  }

  const member = await prisma.teamMember.create({
    data: { userId: req.user!.sub, ...parsed.data },
  });

  await logActivity(req.user!.sub, "added member", "TEAM", member.name);
  res.status(201).json({ member });
});

teamRouter.patch("/:id", async (req: AuthedRequest, res) => {
  const id = String(req.params.id);
  const existing = await prisma.teamMember.findFirst({ where: { id, userId: req.user!.sub } });
  if (!existing) {
    res.status(404).json({ error: "Member not found" });
    return;
  }

  const parsed = updateSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0].message });
    return;
  }

  const member = await prisma.teamMember.update({
    where: { id },
    data: parsed.data,
  });

  await logActivity(req.user!.sub, "updated member", "TEAM", member.name);
  res.json({ member });
});

teamRouter.delete("/:id", async (req: AuthedRequest, res) => {
  const id = String(req.params.id);
  const existing = await prisma.teamMember.findFirst({ where: { id, userId: req.user!.sub } });
  if (!existing) {
    res.status(404).json({ error: "Member not found" });
    return;
  }

  await prisma.teamMember.delete({ where: { id } });
  await logActivity(req.user!.sub, "removed member", "TEAM", existing.name);
  res.json({ ok: true });
});
