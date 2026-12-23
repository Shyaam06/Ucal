import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { config } from "./config";
import { initializeDatabase } from "./db";
import { attachAuthIfPresent } from "./middleware/auth";
import authRouter from "./routes/auth";
import hrRouter from "./routes/hr";
import workspaceRouter from "./routes/workspace";

const app = express();

app.use(
  cors({
    origin: config.frontendUrl,
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());
app.use(attachAuthIfPresent);

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "ucal-backend",
    googleOAuthConfigured: config.googleOAuthConfigured,
  });
});

app.use("/api/auth", authRouter);
app.use("/api/hr", hrRouter);
app.use("/api/workspace", workspaceRouter);

app.use((_req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    console.error("Unhandled server error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
);

async function start(): Promise<void> {
  await initializeDatabase();
  app.listen(config.port, () => {
    console.log(`UCAL backend running at http://localhost:${config.port}`);
    if (!config.googleOAuthConfigured) {
      console.log(
        "Google OAuth credentials not set yet. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in backend/.env to enable live Gmail/Google sign-in."
      );
    }
  });
}

start().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
