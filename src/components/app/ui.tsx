import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import { useSession } from "@/lib/session";

export const money = (n: number) => `${Math.round(n || 0).toLocaleString("en-US")} ETB`;
export const clock = (ms: number) => {
  const s = Math.max(0, Math.round(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};
export const ago = (t: number) => {
  const m = Math.round((Date.now() - t) / 60000);
  return m < 1 ? "just now" : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : new Date(t).toLocaleDateString();
};
export const initials = (n: string) => n.split(/\s+/).slice(0, 2).map((x) => x[0]).join("").toUpperCase();

export function useNow(ms = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const i = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(i);
  }, [ms]);
  return now;
}
export function Countdown({ to, since = false, sla = false }: { to: number; since?: boolean; sla?: boolean }) {
  const now = useNow();
  const d = to - now;
  if (since) return <span className="tabular-nums">{clock(-d)}</span>;
  if (sla) return <span className={`tabular-nums ${d <= 0 ? "font-bold text-destructive" : ""}`}>{d > 0 ? `${clock(d)} left` : `late ${clock(-d)}`}</span>;
  return <span className="tabular-nums">{d > 0 ? clock(d) : "any moment"}</span>;
}

export function useZone() {
  const { config } = useSession();
  return (id: string) => config?.zones.find((z) => z.id === id)?.name ?? id;
}

// Live data: fetched on a timer, and refreshed instantly when the server pushes an update.
export function useApi<T>(path: string, enabled = true) {
  return useQuery({ queryKey: [path], queryFn: () => api<T>("GET", path), enabled, refetchInterval: 20_000, retry: false });
}

// Run a change on the server, show a message, and refresh everything on screen.
export function useAction() {
  const qc = useQueryClient();
  const { signOut } = useSession();
  const [busy, setBusy] = useState(false);
  async function run<R>(fn: () => Promise<R>, ok?: string): Promise<R | undefined> {
    setBusy(true);
    try {
      const r = await fn();
      if (ok) toast.success(ok);
      await qc.invalidateQueries();
      return r;
    } catch (e) {
      const err = e as ApiError;
      toast.error(err.message);
      if (err.status === 401) void signOut();
    } finally {
      setBusy(false);
    }
    return undefined;
  }
  return { run, busy };
}

const BTN = {
  primary: "button-primary",
  secondary: "button-secondary",
  dark: "inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-foreground px-5 text-sm font-extrabold text-background hover:opacity-90",
  danger: "inline-flex min-h-12 items-center justify-center gap-2 rounded-md border border-destructive/30 bg-destructive/10 px-5 text-sm font-extrabold text-destructive hover:bg-destructive/15",
  ok: "inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-primary px-5 text-sm font-extrabold text-primary-foreground hover:bg-success",
} as const;
export function Btn({ variant = "primary", small = false, className = "", ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof BTN; small?: boolean }) {
  return (
    <button type="button" {...p} className={`${BTN[variant]} ${small ? "min-h-9! px-3.5! text-xs!" : ""} cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${className}`} />
  );
}

const TONES = { ok: "bg-success-soft text-success", warn: "bg-accent text-accent-foreground", bad: "bg-destructive/10 text-destructive", neutral: "bg-surface-strong text-ink-soft" };
export function Pill({ tone = "neutral", children }: { tone?: keyof typeof TONES | undefined; children: ReactNode }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide ${TONES[tone]}`}>{children}</span>;
}

export function Card({ children, className = "", shadow = false }: { children: ReactNode; className?: string; shadow?: boolean }) {
  return <section className={`rounded-md border border-border bg-card p-5 sm:p-6 ${shadow ? "shadow-[8px_8px_0_var(--primary)]" : ""} ${className}`}>{children}</section>;
}
export const H1 = ({ kicker, children }: { kicker?: string; children: ReactNode }) => (
  <div className="mb-6">
    {kicker && <span className="section-kicker">{kicker}</span>}
    <h1 className="text-3xl leading-tight font-black sm:text-4xl">{children}</h1>
  </div>
);
export const Note = ({ tone = "info", children }: { tone?: "info" | "warn" | "bad"; children: ReactNode }) => (
  <div className={`rounded-md border-l-4 px-4 py-3 text-sm ${tone === "warn" ? "border-lime bg-accent/40" : tone === "bad" ? "border-destructive bg-destructive/10 text-destructive" : "border-primary bg-success-soft text-success"}`}>{children}</div>
);
export function Kpi({ value, label }: { value: ReactNode; label: string }) {
  return (
    <div className="rounded-md border border-border bg-card p-4">
      <div className="text-2xl font-black">{value}</div>
      <div className="text-xs font-semibold text-muted-foreground">{label}</div>
    </div>
  );
}

export const inputCls = "h-12 w-full rounded-md border border-input bg-background px-4 text-sm font-medium outline-none focus:border-primary focus:ring-2 focus:ring-primary/25";
export function Field({ label, htmlFor, hint, children }: { label: string; htmlFor: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-xs font-extrabold tracking-wide text-ink-soft uppercase">{label}</label>
      {children}
      {hint && <p className="mt-1.5 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
export function Seg<T extends string>({ value, options, onChange, label }: { value: T; options: [T, string][]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="grid auto-cols-fr grid-flow-col gap-1 rounded-md border border-border bg-surface p-1">
      {options.map(([k, l]) => (
        <button key={k} type="button" aria-pressed={value === k} onClick={() => onChange(k)}
          className={`min-h-11 cursor-pointer rounded-sm px-3 text-sm font-extrabold ${value === k ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`}>{l}</button>
      ))}
    </div>
  );
}
export const Empty = ({ children }: { children: ReactNode }) => <Card className="text-sm text-muted-foreground">{children}</Card>;
export const Loading = () => <p className="py-10 text-sm text-muted-foreground">Loading…</p>;
