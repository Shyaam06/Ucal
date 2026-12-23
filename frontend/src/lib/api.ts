export interface AuthUser {
  id: string;
  email: string;
  name: string;
  avatarUrl: string | null;
  provider: string;
  createdAt: string;
  lastLoginAt: string;
}

export interface SavedAccount {
  id: string;
  email: string;
  name: string;
  avatarUrl: string | null;
  provider: string;
  lastLoginAt: string;
}

export interface AuthConfig {
  googleOAuthConfigured: boolean;
  ssoMode?: string;
  demoLoginEnabled: boolean;
  accountPickerEnabled: boolean;
  allowedEmailDomains: string[];
}

export interface WorkspaceSummary {
  workspaceName: string;
  user: {
    name: string;
    email: string;
    provider: string;
    lastLoginAt: string;
  };
  stats: {
    totalMembers: number;
    activeSessions: number;
    authProvider: string;
  };
}

const API_BASE = import.meta.env.VITE_API_URL ?? "";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = (await response.json()) as { error?: string };
      if (body.error) message = body.error;
    } catch {
      // ignore non-json error body
    }
    throw new Error(message);
  }

  return (await response.json()) as T;
}

export const api = {
  getGoogleSignInUrl(loginHint?: string, selectAccount = false): string {
    const params = new URLSearchParams();
    if (loginHint) params.set("login_hint", loginHint);
    if (selectAccount) params.set("prompt", "select_account");
    const qs = params.toString();
    return `${API_BASE}/api/auth/google${qs ? `?${qs}` : ""}`;
  },

  getAuthConfig(): Promise<AuthConfig> {
    return request<AuthConfig>("/api/auth/config");
  },

  getSavedAccounts(): Promise<{ accounts: SavedAccount[] }> {
    return request<{ accounts: SavedAccount[] }>("/api/auth/accounts");
  },

  getMe(): Promise<{ user: AuthUser }> {
    return request<{ user: AuthUser }>("/api/auth/me");
  },

  accountLogin(email: string): Promise<{ user: AuthUser }> {
    return request<{ user: AuthUser }>("/api/auth/account-login", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  },

  demoLogin(
    email: string,
    name?: string,
    requireNew?: boolean
  ): Promise<{ user: AuthUser }> {
    return request<{ user: AuthUser }>("/api/auth/demo-login", {
      method: "POST",
      body: JSON.stringify({ email, name, requireNew }),
    });
  },

  logout(): Promise<{ ok: boolean }> {
    return request<{ ok: boolean }>("/api/auth/logout", {
      method: "POST",
    });
  },

  getWorkspaceSummary(): Promise<WorkspaceSummary> {
    return request<WorkspaceSummary>("/api/workspace/summary");
  },
};
