import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { requireAuth, setSessionCookie, type AuthedRequest } from "../lib/auth";
import { logActivity } from "../lib/activity";

export const userRouter = Router();

const schema = z.object({
  name: z.string().trim().min(2).max(60).optional(),
  avatarColor: z.enum(["violet", "cyan", "emerald", "rose", "amber"]).optional(),
  plan: z.enum(["FREE", "PRO", "TEAM"]).optional(),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(6, "New password must be at least 6 characters").max(100).optional(),
});

userRouter.patch("/", requireAuth, async (req: AuthedRequest, res) => {
  const parsed = schema.safeParse(req.body ?? {});
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0].message });
    return;
  }
  const { name, avatarColor, plan, currentPassword, newPassword } = parsed.data;

  const user = await prisma.user.findUnique({ where: { id: req.user!.sub } });
  if (!user) {
    res.status(401).json({ error: "Not signed in" });
    return;
  }

  const data: { name?: string; avatarColor?: string; plan?: "FREE" | "PRO" | "TEAM"; passwordHash?: string } = {};
  if (name) data.name = name;
  if (avatarColor) data.avatarColor = avatarColor;
  if (plan) data.plan = plan;
  if (newPassword) {
    if (!currentPassword || !(await bcrypt.compare(currentPassword, user.passwordHash))) {
      res.status(400).json({ error: "Current password is wrong" });
      return;
    }
    data.passwordHash = await bcrypt.hash(newPassword, 10);
  }

  const updated = await prisma.user.update({
    where: { id: user.id },
    data,
    select: { id: true, name: true, email: true, plan: true, avatarColor: true, createdAt: true },
  });
  await setSessionCookie(res, updated);
  if (plan && plan !== user.plan) {
    await logActivity(user.id, `switched plan to ${plan}`, "SETTINGS", `${updated.name}'s workspace`);
  }
  res.json({ user: updated });
});
