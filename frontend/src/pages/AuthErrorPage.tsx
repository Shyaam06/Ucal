import { Link, useSearchParams } from "react-router-dom";

const REASON_MESSAGES: Record<string, { title: string; detail: string }> = {
  oauth_not_configured: {
    title: "Google SSO credentials required",
    detail:
      "Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to backend/.env and restart the backend server to enable live Gmail SSO.",
  },
  access_denied: {
    title: "Sign-in cancelled",
    detail:
      "You cancelled the Google SSO sign-in request before completing authentication.",
  },
  domain_not_allowed: {
    title: "Unauthorized email domain",
    detail:
      "Your Gmail/Google account is not permitted to access this UCAL HR workspace.",
  },
  invalid_state: {
    title: "Security check failed",
    detail:
      "The SSO state or PKCE verification expired. Please try signing in again.",
  },
  token_exchange_failed: {
    title: "Token exchange failed",
    detail:
      "Could not complete the Google OAuth 2.0 token exchange. Verify your client secret and redirect URI in Google Cloud Console.",
  },
  unverified_email: {
    title: "Email not verified",
    detail: "Please verify your email address with Google before signing in.",
  },
};

export function AuthErrorPage() {
  const [params] = useSearchParams();
  const reason = params.get("reason") ?? "unknown";
  const content = REASON_MESSAGES[reason] ?? {
    title: "Authentication failed",
    detail: "We could not complete your Gmail SSO sign-in. Please try again.",
  };

  return (
    <div className="app-canvas flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-zinc-200/90 bg-white p-8 shadow-panel">
        <div className="flex items-center gap-2.5">
          <span className="text-[15px] font-semibold tracking-[0.18em] text-zinc-900">
            UCAL
          </span>
          <span className="h-3.5 w-px bg-zinc-200" aria-hidden="true" />
          <span className="text-[12.5px] font-medium text-zinc-500">
            HR Workspace
          </span>
        </div>

        <h1 className="mt-6 text-xl font-semibold tracking-tight text-zinc-900">
          {content.title}
        </h1>
        <p className="mt-2.5 text-[14px] leading-relaxed text-zinc-500">
          {content.detail}
        </p>

        <Link
          to="/"
          className="mt-7 inline-flex h-10 w-full items-center justify-center rounded-xl bg-brand-700 text-sm font-medium text-white transition hover:bg-brand-800"
        >
          Back to Sign In
        </Link>
      </div>

      <footer className="mt-6 text-center text-[11.5px] text-zinc-400">
        &copy; 2026 UCAL. All rights reserved.
      </footer>
    </div>
  );
}
