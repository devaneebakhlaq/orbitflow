import "dotenv/config";
import express, { type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { authRouter } from "./routes/auth";
import { userRouter } from "./routes/user";
import { projectsRouter } from "./routes/projects";
import { tasksRouter } from "./routes/tasks";
import { teamRouter } from "./routes/team";
import { analyticsRouter } from "./routes/analytics";
import { activityRouter } from "./routes/activity";

export const app = express();
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:3000";

app.use(
  cors({
    origin: CLIENT_ORIGIN,
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "orbitflow-express-api", timestamp: new Date().toISOString() });
});

app.use("/api/auth", authRouter);
app.use("/api/user", userRouter);
app.use("/api/projects", projectsRouter);
app.use("/api/tasks", tasksRouter);
app.use("/api/team", teamRouter);
app.use("/api/analytics", analyticsRouter);
app.use("/api/activity", activityRouter);

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error("Unhandled Express error:", err);
  res.status(500).json({ error: "Internal server error" });
});
