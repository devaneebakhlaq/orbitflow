import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { clearSessionCookie, requireAuth, setSessionCookie, type AuthedRequest } from "../lib/auth";
import { DEMO_EMAIL, ensureDemoUser, seedSampleData } from "../lib/demo";

export const authRouter = Router();

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(1, "Enter your password"),
});

const signupSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters").max(100),
});

authRouter.post("/login", async (req, res) => {
  try {
    const parsed = loginSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0].message });
      return;
    }
    const { email, password } = parsed.data;

    await ensureDemoUser();
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      res.status(401).json({ error: "Wrong email or password" });
      return;
    }

    await setSessionCookie(res, user);
    res.json({ user: { id: user.id, name: user.name, email: user.email } });
  } catch (err) {
    console.error("Express login error:", err);
    res.status(500).json({ error: "Server error. Is DATABASE_URL set correctly?" });
  }
});

authRouter.post("/signup", async (req, res) => {
  try {
    const parsed = signupSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0].message });
      return;
    }
    const { name, email, password } = parsed.data;

    await ensureDemoUser();
    if (email === DEMO_EMAIL) {
      res.status(409).json({ error: "That email is reserved for the demo account. Log in instead." });
      return;
    }

    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) {
      res.status(409).json({ error: "An account with this email already exists" });
      return;
    }

    const user = await prisma.user.create({
      data: { name, email, passwordHash: await bcrypt.hash(password, 10) },
    });
    await seedSampleData(user.id);
    await setSessionCookie(res, user);
    res.status(201).json({ user: { id: user.id, name: user.name, email: user.email } });
  } catch (err) {
    console.error("Express signup error:", err);
    res.status(500).json({ error: "Server error. Is DATABASE_URL set correctly?" });
  }
});

authRouter.post("/logout", (_req, res) => {
  clearSessionCookie(res);
  res.json({ ok: true });
});

authRouter.get("/me", requireAuth, async (req: AuthedRequest, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.sub },
    select: { id: true, name: true, email: true, plan: true, avatarColor: true, createdAt: true },
  });
  if (!user) {
    res.status(401).json({ error: "Not signed in" });
    return;
  }
  res.json({ user });
});
