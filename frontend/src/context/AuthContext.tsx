import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { api, type AuthConfig, type AuthUser } from "../lib/api";

interface AuthContextValue {
  user: AuthUser | null;
  authConfig: AuthConfig;
  loading: boolean;
  refreshUser: () => Promise<void>;
  accountLogin: (email: string) => Promise<void>;
  demoLogin: (email: string, name?: string, requireNew?: boolean) => Promise<void>;
  logout: () => Promise<void>;
}

const DEFAULT_CONFIG: AuthConfig = {
  googleOAuthConfigured: false,
  demoLoginEnabled: false,
  accountPickerEnabled: false,
  allowedEmailDomains: [],
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authConfig, setAuthConfig] = useState<AuthConfig>(DEFAULT_CONFIG);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const { user: currentUser } = await api.getMe();
      setUser(currentUser);
    } catch {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      const [configResult, meResult] = await Promise.allSettled([
        api.getAuthConfig(),
        api.getMe(),
      ]);

      if (!active) return;

      if (configResult.status === "fulfilled") {
        setAuthConfig(configResult.value);
      }
      if (meResult.status === "fulfilled") {
        setUser(meResult.value.user);
      } else {
        setUser(null);
      }
      setLoading(false);
    }

    void bootstrap();
    return () => {
      active = false;
    };
  }, []);

  const accountLogin = useCallback(async (email: string) => {
    const { user: loggedInUser } = await api.accountLogin(email);
    setUser(loggedInUser);
  }, []);

  const demoLogin = useCallback(
    async (email: string, name?: string, requireNew?: boolean) => {
      const { user: loggedInUser } = await api.demoLogin(email, name, requireNew);
      setUser(loggedInUser);
    },
    []
  );

  const logout = useCallback(async () => {
    await api.logout();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        authConfig,
        loading,
        refreshUser,
        accountLogin,
        demoLogin,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return ctx;
}
