import { Router } from "express";
import { prisma } from "../lib/prisma";
import { requireAuth, type AuthedRequest } from "../lib/auth";

export const activityRouter = Router();
activityRouter.use(requireAuth);

activityRouter.get("/", async (req: AuthedRequest, res) => {
  const activities = await prisma.activityLog.findMany({
    where: { userId: req.user!.sub },
    orderBy: { createdAt: "desc" },
    take: 25,
  });

  res.json({ activities });
});
