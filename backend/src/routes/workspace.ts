import { Router } from "express";
import { count } from "drizzle-orm";
import { db } from "../db";
import { sessions, users } from "../db/schema";
import { requireAuth } from "../middleware/auth";

const router = Router();

router.get("/summary", requireAuth, async (req, res) => {
  const [userCount] = await db.select({ value: count() }).from(users);
  const [sessionCount] = await db.select({ value: count() }).from(sessions);

  res.json({
    workspaceName: "UCAL Workspace",
    user: {
      name: req.user!.name,
      email: req.user!.email,
      provider: req.user!.provider,
      lastLoginAt: req.user!.lastLoginAt,
    },
    stats: {
      totalMembers: userCount?.value ?? 1,
      activeSessions: sessionCount?.value ?? 1,
      authProvider: req.user!.provider === "google" ? "Google OAuth 2.0" : "Demo Gmail (Dev)",
    },
  });
});

export default router;
