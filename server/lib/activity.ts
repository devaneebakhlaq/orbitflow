import { prisma } from "./prisma";

export async function logActivity(
  userId: string,
  action: string,
  entityType: "PROJECT" | "TASK" | "TEAM" | "SETTINGS",
  entityTitle: string
) {
  try {
    await prisma.activityLog.create({
      data: { userId, action, entityType, entityTitle: entityTitle.slice(0, 120) },
    });
  } catch {
    // Non-blocking audit log
  }
}
