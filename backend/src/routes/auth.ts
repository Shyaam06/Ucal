import crypto from "node:crypto";
import { Router, type Request, type Response } from "express";
import { desc, eq, or } from "drizzle-orm";
import { z } from "zod";
import { config } from "../config";
import { db } from "../db";
import { sessions, users } from "../db/schema";
import { hashSessionToken, requireAuth } from "../middleware/auth";

const router = Router();

const OAUTH_STATE_COOKIE = "ucal_oauth_state";
const OAUTH_VERIFIER_COOKIE = "ucal_oauth_verifier";

interface GoogleTokenResponse {
  access_token: string;
  id_token?: string;
  token_type: string;
  expires_in: number;
}

interface GoogleUserInfo {
  sub: string;
  email: string;
  email_verified?: boolean;
  name?: string;
  picture?: string;
}

// --- PKCE & Cookie Helpers ---

function base64UrlEncode(buffer: Buffer): string {
  return buffer
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function generatePkcePair(): { verifier: string; challenge: string } {
  const verifier = base64UrlEncode(crypto.randomBytes(32));
  const challenge = base64UrlEncode(
    crypto.createHash("sha256").update(verifier).digest()
  );
  return { verifier, challenge };
}

function setOAuthTempCookies(res: Response, state: string, verifier: string): void {
  const opts = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: config.isProduction,
    maxAge: 10 * 60 * 1000,
    path: "/",
  };
  res.cookie(OAUTH_STATE_COOKIE, state, opts);
  res.cookie(OAUTH_VERIFIER_COOKIE, verifier, opts);
}

function readAndClearOAuthTempCookies(
  req: Request,
  res: Response
): { expectedState?: string; codeVerifier?: string } {
  const expectedState = req.cookies?.[OAUTH_STATE_COOKIE] as string | undefined;
  const codeVerifier = req.cookies?.[OAUTH_VERIFIER_COOKIE] as string | undefined;
  res.clearCookie(OAUTH_STATE_COOKIE, { path: "/" });
  res.clearCookie(OAUTH_VERIFIER_COOKIE, { path: "/" });
  return { expectedState, codeVerifier };
}

function setSessionCookie(res: Response, rawToken: string): void {
  res.cookie(config.sessionCookieName, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: config.isProduction,
    maxAge: config.sessionTtlMs,
    path: "/",
  });
}

function serializeUser(user: typeof users.$inferSelect) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    avatarUrl: user.avatarUrl,
    provider: user.provider,
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt,
  };
}

function isEmailDomainAllowed(email: string): boolean {
  if (config.allowedEmailDomains.length === 0) return true;
  const domain = email.split("@")[1]?.toLowerCase() ?? "";
  return config.allowedEmailDomains.includes(domain);
}

async function createUserSession(res: Response, userId: string): Promise<void> {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashSessionToken(rawToken);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + config.sessionTtlMs);

  await db.insert(sessions).values({
    id: tokenHash,
    userId,
    createdAt: now,
    expiresAt,
  });

  setSessionCookie(res, rawToken);
}

async function findOrCreateUser(profile: {
  externalId: string;
  email: string;
  name: string;
  avatarUrl: string | null;
  provider: string;
}) {
  const normalizedEmail = profile.email.toLowerCase();
  const now = new Date();

  // Check by Google ID OR email so existing users never get duplicate rows
  const existing = await db
    .select()
    .from(users)
    .where(or(eq(users.googleId, profile.externalId), eq(users.email, normalizedEmail)))
    .limit(1);

  if (existing.length > 0) {
    // Existing user: keep stored details untouched and only record last sign-in timestamp
    const [updated] = await db
      .update(users)
      .set({ lastLoginAt: now })
      .where(eq(users.id, existing[0].id))
      .returning();
    return { user: updated, isNewUser: false };
  }

  // New user: create and persist their details in Neon PostgreSQL
  const [created] = await db
    .insert(users)
    .values({
      id: crypto.randomUUID(),
      googleId: profile.externalId,
      email: normalizedEmail,
      name: profile.name,
      avatarUrl: profile.avatarUrl,
      provider: profile.provider,
      createdAt: now,
      lastLoginAt: now,
    })
    .returning();

  return { user: created, isNewUser: true };
}

// --- Public Auth Configuration ---

router.get("/config", (_req, res) => {
  res.json({
    googleOAuthConfigured: config.googleOAuthConfigured,
    ssoMode: "google-oauth2-pkce",
    demoLoginEnabled: config.enableDemoLogin && !config.googleOAuthConfigured,
    accountPickerEnabled: !config.isProduction,
    allowedEmailDomains: config.allowedEmailDomains,
  });
});

// Lists previously logged-in Gmail accounts (local dev only)
router.get("/accounts", async (_req, res) => {
  if (config.isProduction) {
    res.status(403).json({ error: "Account picker is disabled in production." });
    return;
  }

  try {
    const rows = await db
      .select({
        id: users.id,
        email: users.email,
        name: users.name,
        avatarUrl: users.avatarUrl,
        provider: users.provider,
        lastLoginAt: users.lastLoginAt,
      })
      .from(users)
      .orderBy(desc(users.lastLoginAt));

    res.json({ accounts: rows });
  } catch (err) {
    console.error("Failed to fetch saved accounts:", err);
    res.status(500).json({ error: "Failed to load saved Gmail accounts." });
  }
});

// --- Google / Gmail Single Sign-On (OAuth 2.0 + PKCE S256 + CSRF state) ---

router.get("/google", (req, res) => {
  if (!config.googleOAuthConfigured) {
    res.redirect(`${config.frontendUrl}/auth/error?reason=oauth_not_configured`);
    return;
  }

  const state = crypto.randomBytes(24).toString("hex");
  const { verifier, challenge } = generatePkcePair();
  setOAuthTempCookies(res, state, verifier);

  const params = new URLSearchParams({
    client_id: config.googleClientId,
    redirect_uri: config.googleRedirectUri,
    response_type: "code",
    scope: "openid email profile",
    state,
    code_challenge: challenge,
    code_challenge_method: "S256",
    access_type: "online",
    prompt: "select_account consent",
  });

  const rawHint =
    typeof req.query.login_hint === "string" ? req.query.login_hint.trim() : "";
  if (rawHint && z.string().email().safeParse(rawHint).success) {
    params.set("login_hint", rawHint);
  }

  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
});

router.get("/google/callback", async (req, res) => {
  try {
    if (req.query.error) {
      res.redirect(`${config.frontendUrl}/auth/error?reason=access_denied`);
      return;
    }

    const code = req.query.code as string | undefined;
    const state = req.query.state as string | undefined;
    const { expectedState, codeVerifier } = readAndClearOAuthTempCookies(req, res);

    if (!code || !state || !expectedState || state !== expectedState || !codeVerifier) {
      res.redirect(`${config.frontendUrl}/auth/error?reason=invalid_state`);
      return;
    }

    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: config.googleClientId,
        client_secret: config.googleClientSecret,
        redirect_uri: config.googleRedirectUri,
        grant_type: "authorization_code",
        code_verifier: codeVerifier,
      }),
    });

    if (!tokenRes.ok) {
      res.redirect(`${config.frontendUrl}/auth/error?reason=token_exchange_failed`);
      return;
    }

    const tokenData = (await tokenRes.json()) as GoogleTokenResponse;

    const userInfoRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    if (!userInfoRes.ok) {
      res.redirect(`${config.frontendUrl}/auth/error?reason=profile_fetch_failed`);
      return;
    }

    const profile = (await userInfoRes.json()) as GoogleUserInfo;

    if (!profile.email || !profile.sub) {
      res.redirect(`${config.frontendUrl}/auth/error?reason=missing_email`);
      return;
    }
    if (profile.email_verified === false) {
      res.redirect(`${config.frontendUrl}/auth/error?reason=unverified_email`);
      return;
    }
    if (!isEmailDomainAllowed(profile.email)) {
      res.redirect(`${config.frontendUrl}/auth/error?reason=domain_not_allowed`);
      return;
    }

    const { user, isNewUser } = await findOrCreateUser({
      externalId: `google:${profile.sub}`,
      email: profile.email,
      name: profile.name || profile.email.split("@")[0],
      avatarUrl: profile.picture ?? null,
      provider: "google",
    });

    console.log(
      isNewUser
        ? `Created new user in PostgreSQL: ${user.email}`
        : `Existing user signed in (no duplicate created): ${user.email}`
    );

    await createUserSession(res, user.id);
    res.redirect(`${config.frontendUrl}/dashboard`);
  } catch (err) {
    console.error("Google SSO callback failed:", err);
    res.redirect(`${config.frontendUrl}/auth/error?reason=server_error`);
  }
});

// --- Local Dev Saved-Account & Create-Account Preview Flows ---

const accountLoginSchema = z.object({
  email: z.string().trim().email("Please select a valid Gmail account."),
});

router.post("/account-login", async (req, res) => {
  if (!config.enableDemoLogin || config.googleOAuthConfigured) {
    res.status(403).json({
      error: "Direct saved-account login is disabled. Use Google SSO instead.",
    });
    return;
  }

  const parsed = accountLoginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid email" });
    return;
  }

  const normalizedEmail = parsed.data.email.toLowerCase();

  try {
    const existing = await db
      .select()
      .from(users)
      .where(eq(users.email, normalizedEmail))
      .limit(1);

    if (existing.length === 0) {
      res.status(404).json({
        error: "That Gmail account was not found. Use 'Create new account' instead.",
      });
      return;
    }

    const [updated] = await db
      .update(users)
      .set({ lastLoginAt: new Date() })
      .where(eq(users.id, existing[0].id))
      .returning();

    await createUserSession(res, updated.id);
    res.json({ user: serializeUser(updated) });
  } catch (err) {
    console.error("Account login failed:", err);
    res.status(500).json({ error: "Failed to sign in with the selected Gmail account." });
  }
});

const demoLoginSchema = z.object({
  email: z.string().trim().email("Please enter a valid Gmail or Google email address."),
  name: z.string().trim().min(1).max(80).optional(),
  requireNew: z.boolean().optional(),
});

router.post("/demo-login", async (req, res) => {
  if (!config.enableDemoLogin || config.googleOAuthConfigured) {
    res.status(403).json({
      error: "Demo login is disabled. Use Google SSO instead.",
    });
    return;
  }

  const parsed = demoLoginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid input" });
    return;
  }

  const email = parsed.data.email.toLowerCase();
  if (!isEmailDomainAllowed(email)) {
    res.status(403).json({ error: "This email domain is not authorized for UCAL HR workspace." });
    return;
  }

  if (parsed.data.requireNew) {
    const existing = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existing.length > 0) {
      res.status(409).json({
        error: "This Gmail account already exists. Go back and click it to sign in directly.",
      });
      return;
    }
  }

  const defaultName = email
    .split("@")[0]
    .replace(/[._-]+/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());

  const { user } = await findOrCreateUser({
    externalId: `demo:${email}`,
    email,
    name: parsed.data.name || defaultName,
    avatarUrl: null,
    provider: "demo-gmail",
  });

  await createUserSession(res, user.id);
  res.json({ user: serializeUser(user) });
});

// --- Session ---

router.get("/me", requireAuth, (req, res) => {
  res.json({ user: serializeUser(req.user!) });
});

router.post("/logout", async (req, res) => {
  try {
    if (req.sessionId) {
      await db.delete(sessions).where(eq(sessions.id, req.sessionId));
    }
    res.clearCookie(config.sessionCookieName, { path: "/" });
    res.json({ ok: true });
  } catch (err) {
    console.error("Logout failed:", err);
    res.status(500).json({ error: "Failed to log out" });
  }
});

export default router;
