import { useState } from "react";
import { Navigate } from "react-router-dom";
import { Check, Copy, ShieldCheck } from "lucide-react";
import { GoogleIcon } from "../components/GoogleIcon";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";

const WORKSPACE_HIGHLIGHTS = [
  {
    title: "Google / Gmail SSO",
    description:
      "Single Sign-On powered by Google OAuth 2.0 with account selection on every login.",
  },
  {
    title: "PKCE + Protected Sessions",
    description:
      "Authorization Code + PKCE (S256) with HttpOnly cookies stored via Drizzle ORM.",
  },
  {
    title: "Authorized Access Only",
    description: "Optional domain restrictions keep your HR workspace private.",
  },
];

const REDIRECT_URI = "http://localhost:4000/api/auth/google/callback";

export function LoginPage() {
  const { user, authConfig, loading } = useAuth();
  const [showSetupModal, setShowSetupModal] = useState(false);
  const [copiedUri, setCopiedUri] = useState(false);

  if (!loading && user) {
    return <Navigate to="/dashboard" replace />;
  }

  function handleContinueWithGmail() {
    if (authConfig.googleOAuthConfigured) {
      window.location.href = api.getGoogleSignInUrl(undefined, true);
      return;
    }
    setShowSetupModal(true);
  }

  async function copyRedirectUri() {
    try {
      await navigator.clipboard.writeText(REDIRECT_URI);
      setCopiedUri(true);
      setTimeout(() => setCopiedUri(false), 2000);
    } catch {
      // clipboard blocked
    }
  }

  return (
    <div className="app-canvas flex min-h-screen flex-col items-center justify-center px-4 py-10 sm:px-6">
      <main className="w-full max-w-[960px] overflow-hidden rounded-[24px] border border-zinc-200/90 bg-white shadow-panel">
        <div className="grid min-h-[540px] grid-cols-1 md:grid-cols-[1.06fr_0.94fr]">
          {/* Left Editorial Brand Panel */}
          <section className="brand-panel-grid flex flex-col justify-between px-8 py-10 text-white sm:px-12 sm:py-12">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="text-[15px] font-semibold tracking-[0.18em] text-white">
                  UCAL
                </span>
                <span className="h-3.5 w-px bg-white/25" aria-hidden="true" />
                <span className="text-[12.5px] font-medium tracking-wide text-emerald-100/75">
                  HR Workspace
                </span>
              </div>

              <h1 className="mt-10 max-w-[360px] text-[30px] font-semibold leading-[1.18] tracking-[-0.03em] text-white sm:text-[34px]">
                A clean, focused portal for your team.
              </h1>

              <p className="mt-4 max-w-[340px] text-[14px] leading-relaxed text-emerald-50/70">
                Continue with your Google account to access aggregated FY
                2025-26 HR analytics securely.
              </p>
            </div>

            <div className="mt-10 space-y-4 border-t border-white/10 pt-7">
              {WORKSPACE_HIGHLIGHTS.map((item) => (
                <div key={item.title} className="flex items-start gap-3">
                  <span className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300">
                    <svg
                      viewBox="0 0 16 16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="h-2.5 w-2.5"
                      aria-hidden="true"
                    >
                      <path
                        d="M3.5 8.5 6.5 11.5 12.5 4.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  <div>
                    <p className="text-[13px] font-medium text-white">
                      {item.title}
                    </p>
                    <p className="text-[12px] leading-relaxed text-emerald-50/60">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Right Sign-In Panel — Only "Continue with Gmail" */}
          <section className="flex flex-col justify-between bg-white px-8 py-10 sm:px-12 sm:py-12">
            <div className="my-auto py-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-brand-700/15 bg-brand-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-700">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${authConfig.googleOAuthConfigured
                    ? "bg-emerald-500"
                    : "bg-amber-500"
                    }`}
                />
                {authConfig.googleOAuthConfigured
                  ? "Google SSO Live"
                  : "Google SSO · Setup Needed"}
              </div>

              <h2 className="mt-4 text-[27px] font-semibold tracking-[-0.025em] text-zinc-900">
                Welcome back
              </h2>

              <p className="mt-2 text-[14px] leading-relaxed text-zinc-500">
                Use your Gmail account to choose your profile and confirm access
                to the UCAL HR Workspace.
              </p>

              <button
                type="button"
                onClick={handleContinueWithGmail}
                disabled={loading}
                className="group mt-8 flex min-h-[54px] w-full items-center gap-3 rounded-xl bg-brand-700 px-4 py-2.5 text-left text-white shadow-sm transition hover:bg-brand-800 focus:outline-none focus:ring-2 focus:ring-brand-700/30 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-65"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white shadow-sm">
                  <GoogleIcon className="h-[18px] w-[18px]" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-semibold leading-tight text-white">
                    Continue with Gmail
                  </p>
                  <p className="mt-0.5 truncate text-[11.5px] text-emerald-100/80">
                    {/* Choose account &amp; approve Google access */}
                  </p>
                </div>
                <svg
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-4 w-4 shrink-0 text-emerald-100/80 transition group-hover:translate-x-0.5 group-hover:text-white"
                  aria-hidden="true"
                >
                  <path
                    d="M4.5 10h11m0 0-4-4m4 4-4 4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>

              <div className="mt-7 flex items-start gap-3 rounded-xl border border-zinc-200/70 bg-zinc-50/80 p-3.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" />
                <p className="text-[12px] leading-relaxed text-zinc-600">
                  Protected with Google OAuth 2.0 + PKCE (S256). You will be
                  asked to choose an account and confirm permission on every
                  sign-in.
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-zinc-100 pt-5 text-[11.5px] text-zinc-400">
              <span>&copy; 2026 UCAL</span>
              <span>Need help? Contact IT support</span>
            </div>
          </section>
        </div>
      </main>

      {/* Setup modal (only if GOOGLE_CLIENT_ID / SECRET are missing from backend/.env) */}
      {showSetupModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/45 px-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-panel sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <GoogleIcon className="h-6 w-6 shrink-0" />
                <div>
                  <h3 className="text-[15.5px] font-semibold text-zinc-900">
                    Connect Google SSO (One-Time Setup)
                  </h3>
                  <p className="text-xs text-zinc-500">
                    Add your Google OAuth keys to enable Continue with Gmail
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowSetupModal(false)}
                className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-600"
                aria-label="Close"
              >
                <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
                  <path
                    fillRule="evenodd"
                    d="M4.293 4.293a1 1 0 0 1 1.414 0L10 8.586l4.293-4.293a1 1 0 1 1 1.414 1.414L11.414 10l4.293 4.293a1 1 0 0 1-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 0 1-1.414-1.414L8.586 10 4.293 5.707a1 1 0 0 1 0-1.414Z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </div>

            <div className="mt-5 space-y-3 text-[12.5px] leading-relaxed text-zinc-600">
              <p>
                Add <code className="rounded bg-zinc-100 px-1 py-0.5 text-[11px]">GOOGLE_CLIENT_ID</code> and{" "}
                <code className="rounded bg-zinc-100 px-1 py-0.5 text-[11px]">GOOGLE_CLIENT_SECRET</code> to{" "}
                <code className="rounded bg-zinc-100 px-1 py-0.5 text-[11px]">backend/.env</code> and restart the backend server.
              </p>

              <div className="flex items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5">
                <code className="truncate text-[11px] text-zinc-800">
                  {REDIRECT_URI}
                </code>
                <button
                  type="button"
                  onClick={() => void copyRedirectUri()}
                  className="shrink-0 rounded p-1 text-zinc-500 hover:bg-zinc-200/70 hover:text-zinc-900"
                  title="Copy redirect URI"
                >
                  {copiedUri ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowSetupModal(false)}
                className="mt-2 flex h-10 w-full items-center justify-center rounded-xl bg-brand-700 px-4 text-xs font-medium text-white transition hover:bg-brand-800"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
