import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api, getToken, openEvents, setToken } from "./api";

export type Role = "customer" | "provider" | "admin";
export interface Me { id: number; role: Role; name: string; phone: string }
export interface Config {
  zones: { id: string; name: string; lat: number; lng: number }[];
  trades: Record<string, string>;
  slaMin: number;
  offerSec: number;
  services: { id: string; name: string; short: string; trade: string; price: number }[];
  sim: boolean;
}
interface Ctx { me: Me | null; ready: boolean; config: Config | null; signIn: (token: string, me: Me) => void; signOut: () => Promise<void> }

const SessionCtx = createContext<Ctx | null>(null);
export const useSession = () => {
  const c = useContext(SessionCtx);
  if (!c) throw new Error("useSession outside provider");
  return c;
};

export function SessionProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const [me, setMe] = useState<Me | null>(null);
  const [ready, setReady] = useState(false);
  const config = useQuery({ queryKey: ["config"], queryFn: () => api<Config>("GET", "/api/config"), staleTime: 60_000 });

  useEffect(() => {
    let alive = true;
    (async () => {
      if (getToken()) {
        try {
          const r = await api<{ user: Me | null }>("GET", "/api/me");
          if (alive) setMe(r.user);
          if (!r.user) setToken(null);
        } catch {
          /* server unreachable: stay signed out for now */
        }
      }
      if (alive) setReady(true);
    })();
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (!me) return;
    return openEvents(() => { void qc.invalidateQueries(); });
  }, [me, qc]);

  const signIn = useCallback((token: string, user: Me) => { setToken(token); qc.clear(); setMe(user); }, [qc]);
  const signOut = useCallback(async () => {
    try { await api("POST", "/api/auth/logout", {}); } catch { /* ignore */ }
    setToken(null); qc.clear(); setMe(null);
  }, [qc]);

  const value = useMemo(() => ({ me, ready, config: config.data ?? null, signIn, signOut }), [me, ready, config.data, signIn, signOut]);
  return <SessionCtx.Provider value={value}>{children}</SessionCtx.Provider>;
}
