import { createContext, type ReactNode, useCallback, useContext, useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { api } from "../api/client";

interface SessionUser {
  id: string;
  email: string;
  name: string;
}

interface SessionValue {
  user: SessionUser | null;
  loading: boolean;
  /** Re-read the session (call after sign-in / sign-out). */
  refresh: () => Promise<void>;
}

const SessionContext = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.auth.getSession();
      const u = data?.user;
      setUser(u ? { id: u.id, email: u.email, name: u.name } : null);
    } catch {
      setUser(null); // treat any failure as "not signed in"
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return (
    <SessionContext.Provider value={{ user, loading, refresh }}>{children}</SessionContext.Provider>
  );
}

export function useSession(): SessionValue {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used within <SessionProvider>");
  return ctx;
}

/** Route guard: gate protected routes; bounce anonymous visitors to /login. */
export function RequireAuth() {
  const { user, loading } = useSession();
  if (loading) return <div className="p-8 text-center text-neutral-500">加载中…</div>;
  if (!user) return <Navigate to="/login" replace />;
  return <Outlet />;
}
