import "dotenv/config";

function parseAllowedDomains(raw: string | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((domain) => domain.trim().toLowerCase())
    .filter(Boolean);
}

const nodeEnv = process.env.NODE_ENV ?? "development";
const googleClientId = (process.env.GOOGLE_CLIENT_ID ?? "").trim();
const googleClientSecret = (process.env.GOOGLE_CLIENT_SECRET ?? "").trim();
const backendUrl = (process.env.BACKEND_URL ?? "http://localhost:4000").replace(/\/+$/, "");
const frontendUrl = (process.env.FRONTEND_URL ?? "http://localhost:5173").replace(/\/+$/, "");

export const config = {
  port: Number(process.env.PORT ?? 4000),
  nodeEnv,
  isProduction: nodeEnv === "production",
  frontendUrl,
  backendUrl,
  databaseUrl: process.env.DATABASE_URL ?? "",
  sessionCookieName: process.env.SESSION_COOKIE_NAME ?? "ucal_session",
  sessionTtlMs: Number(process.env.SESSION_TTL_DAYS ?? 7) * 24 * 60 * 60 * 1000,
  googleClientId,
  googleClientSecret,
  googleRedirectUri: `${backendUrl}/api/auth/google/callback`,
  googleOAuthConfigured: Boolean(googleClientId && googleClientSecret),
  allowedEmailDomains: parseAllowedDomains(process.env.ALLOWED_EMAIL_DOMAINS),
  enableDemoLogin: nodeEnv !== "production" && process.env.ENABLE_DEMO_LOGIN === "true",
};
