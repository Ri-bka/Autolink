import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, BatteryCharging, Clock3, ShieldCheck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { api, ApiError } from "@/lib/api";
import { useSession, type Me } from "@/lib/session";
import { Logo } from "./Logo";
import { Field, inputCls, Note, Seg } from "./app/ui";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const reg = mode === "register";
  const { signIn, config } = useSession();
  const nav = useNavigate();
  const [role, setRole] = useState<"customer" | "provider">("customer");
  const [f, setF] = useState({ name: "", phone: "", password: "", trade: "mechanic", zone: "bole" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((p) => ({ ...p, [k]: e.target.value }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    setErr(""); setBusy(true);
    try {
      const r = await api<{ token: string; user: Me }>("POST", reg ? "/api/auth/register" : "/api/auth/login",
        reg ? { ...f, role } : { phone: f.phone, password: f.password });
      signIn(r.token, r.user);
      await nav({ to: "/app" });
    } catch (ex) {
      setErr((ex as ApiError).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.1fr]">
      <aside className="hidden flex-col justify-between bg-foreground p-12 text-background lg:flex">
        <Logo light />
        <div>
          <span className="section-kicker light">Addis Ababa</span>
          <h2 className="mb-6 text-5xl leading-none font-black">Stuck on the road?<br /><span className="text-lime">Help is on the way.</span></h2>
          <ul className="grid gap-4 text-sm text-background/70">
            <li className="flex items-center gap-3"><Clock3 className="text-lime" size={20} /> Help dispatched in under {config?.slaMin ?? 30} minutes</li>
            <li className="flex items-center gap-3"><BatteryCharging className="text-lime" size={20} /> Jumpstart, towing, tyres and lockouts</li>
            <li className="flex items-center gap-3"><ShieldCheck className="text-lime" size={20} /> Verified local mechanics and tow operators</li>
          </ul>
        </div>
        <p className="text-xs text-background/50">© 2026 Autolink. Addis Ababa, Ethiopia.</p>
      </aside>
      <main className="flex items-center justify-center bg-background px-5 py-10">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden"><Logo /></div>
          <span className="section-kicker">{reg ? "Join Autolink" : "Welcome back"}</span>
          <h1 className="mb-6 text-4xl leading-tight font-black">{reg ? "Create your account" : "Sign in"}</h1>
          <form onSubmit={submit} className="grid gap-4">
            {reg && <Seg label="Account type" value={role} onChange={setRole} options={[["customer", "I need help"], ["provider", "I'm a provider"]]} />}
            {reg && <Field label="Full name" htmlFor="name"><input id="name" className={inputCls} autoComplete="name" required value={f.name} onChange={set("name")} /></Field>}
            <Field label="Mobile number" htmlFor="phone"><input id="phone" className={inputCls} type="tel" inputMode="tel" autoComplete="tel" placeholder="09XX XXX XXX" required value={f.phone} onChange={set("phone")} /></Field>
            <Field label={reg ? "Password (8+ characters)" : "Password"} htmlFor="pw">
              <input id="pw" className={inputCls} type="password" autoComplete={reg ? "new-password" : "current-password"} required minLength={reg ? 8 : undefined} value={f.password} onChange={set("password")} />
            </Field>
            {reg && role === "provider" && (
              <>
                <Field label="What do you do?" htmlFor="trade">
                  <select id="trade" className={inputCls} value={f.trade} onChange={set("trade")}>
                    {Object.entries(config?.trades ?? { mechanic: "Mobile mechanic", tow: "Tow operator" }).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </Field>
                <Field label="Area you work in" htmlFor="zone">
                  <select id="zone" className={inputCls} value={f.zone} onChange={set("zone")}>
                    {(config?.zones ?? []).map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}
                  </select>
                </Field>
                <Note tone="warn">New provider accounts are verified by our team before you can go online.</Note>
              </>
            )}
            {err && <div role="alert"><Note tone="bad">{err}</Note></div>}
            <button type="submit" disabled={busy} className="button-primary w-full cursor-pointer disabled:opacity-60">{busy ? "Please wait…" : reg ? "Create account" : "Sign in"} <ArrowRight size={17} /></button>
          </form>
          <p className="mt-6 text-sm text-muted-foreground">
            {reg ? "Already registered? " : "New to Autolink? "}
            <Link to={reg ? "/login" : "/register"} className="font-extrabold text-primary">{reg ? "Sign in" : "Create an account"}</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
