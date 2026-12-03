import { useState } from "react";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
import { Btn, Card, Countdown, Empty, Field, H1, inputCls, Kpi, Loading, money, Note, Pill, useAction, useApi, useZone, ago } from "./ui";

/* eslint-disable @typescript-eslint/no-explicit-any */
const TONE: Record<string, "ok" | "warn" | "bad" | "neutral"> = { searching: "warn", offered: "warn", unassigned: "bad", enroute: "ok", arrived: "ok", completed: "neutral", cancelled: "bad" };

export function AdminApp({ tab }: { tab: string }) {
  const q = useApi<any>("/api/admin/overview");
  if (!q.data) return <Loading />;
  if (tab === "providers") return <Providers d={q.data} />;
  if (tab === "settings") return <Settings />;
  if (tab === "sms") return <Sms />;
  return <Dispatch d={q.data} />;
}

function Dispatch({ d }: { d: any }) {
  const { run, busy } = useAction();
  const zone = useZone();
  const k = d.kpis;
  return (
    <div className="grid gap-5">
      <H1 kicker="Operations">Dispatch</H1>
      {k.pendingProviders > 0 && <Note tone="warn">{k.pendingProviders} provider{k.pendingProviders > 1 ? "s" : ""} waiting for approval. Open the Providers tab to review.</Note>}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Kpi value={k.open} label="Open requests" /><Kpi value={k.free} label="Providers free now" />
        <Kpi value={k.avgArriveMs ? `${Math.round(k.avgArriveMs / 60000)} min` : "–"} label="Avg time to arrive" /><Kpi value={k.onTimePct == null ? "–" : `${k.onTimePct}%`} label={`Arrived within ${d.slaMin} min`} />
        <Kpi value={money(k.completedValue)} label="Completed job value" /><Kpi value={money(k.commission)} label="Commission earned" />
        <Kpi value={money(k.owedToProviders)} label="Owed to providers" /><Kpi value={money(k.owedByProviders)} label="Owed by providers" />
      </div>
      <Card className="overflow-x-auto"><h2 className="mb-3 font-black">Requests</h2>
        {!d.requests.length ? <p className="text-sm text-muted-foreground">No requests yet.</p> : (
          <table className="w-full text-left text-sm">
            <thead><tr className="text-xs tracking-wide text-muted-foreground uppercase">{["ID", "Service", "Area", "Customer", "Status", "Provider", "SLA", ""].map((h) => <th key={h} className="p-2">{h}</th>)}</tr></thead>
            <tbody>{d.requests.map((r: any) => (
              <tr key={r.id} className="border-t border-border">
                <td className="p-2 font-bold whitespace-nowrap">{r.id}{r.source === "ussd" && <span className="ml-1"><Pill>USSD</Pill></span>}</td><td className="p-2">{r.serviceName}</td><td className="p-2">{zone(r.zone)}</td><td className="p-2 whitespace-nowrap">{r.phone}</td>
                <td className="p-2"><Pill tone={TONE[r.status]}>{r.status}</Pill></td><td className="p-2">{r.providerName ?? "–"}</td>
                <td className="p-2 whitespace-nowrap">{["completed", "cancelled"].includes(r.status) ? "" : <Countdown to={r.slaDeadline} sla />}</td>
                <td className="p-2"><div className="flex items-center gap-2">
                  {["searching", "offered", "unassigned"].includes(r.status) && r.eligible.length > 0 && (
                    <select aria-label="Assign provider" className="h-9 rounded-md border border-input bg-background px-2 text-xs" value="" disabled={busy}
                      onChange={(e) => e.target.value && void run(() => api("POST", `/api/admin/requests/${r.id}/assign`, { providerId: Number(e.target.value) }), "Job offered")}>
                      <option value="">Assign…</option>{r.eligible.map((p: any) => <option key={p.id} value={p.id}>{p.name} ({p.eta} min)</option>)}
                    </select>)}
                  {r.canCancel && <Btn small variant="danger" disabled={busy} onClick={() => { if (confirm(`Cancel ${r.id}?`)) void run(() => api("POST", `/api/admin/requests/${r.id}/cancel`, {})); }}>Cancel</Btn>}
                </div></td>
              </tr>))}</tbody>
          </table>)}
      </Card>
    </div>
  );
}

function Providers({ d }: { d: any }) {
  const { run, busy } = useAction();
  const zone = useZone();
  return (
    <div className="grid gap-5">
      <H1 kicker="Network">Providers</H1>
      <Card className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead><tr className="text-xs tracking-wide text-muted-foreground uppercase">{["Name", "Phone", "Trade", "Area", "State", "Jobs", "Rating", "Balance", ""].map((h) => <th key={h} className="p-2">{h}</th>)}</tr></thead>
          <tbody>{d.providers.map((p: any) => (
            <tr key={p.id} className="border-t border-border">
              <td className="p-2 font-bold">{p.name}</td><td className="p-2 whitespace-nowrap">{p.phone}</td><td className="p-2">{p.tradeLabel}</td><td className="p-2">{zone(p.zone)}</td>
              <td className="p-2">{!p.approved ? <Pill tone="warn">Pending</Pill> : p.busyOn ? <Pill>On {p.busyOn}</Pill> : <Pill tone={p.online ? "ok" : "neutral"}>{p.online ? "Online" : "Offline"}</Pill>}</td>
              <td className="p-2">{p.jobsDone}</td><td className="p-2">{p.ratingCount ? `★ ${Number(p.rating).toFixed(1)}` : "–"}</td>
              <td className="p-2 whitespace-nowrap">{p.balance === 0 ? "–" : `${p.balance > 0 ? "We owe " : "Owes us "}${money(Math.abs(p.balance))}`}</td>
              <td className="p-2"><div className="flex gap-2">
                {p.approved ? <Btn small variant="secondary" disabled={busy} onClick={() => { if (confirm(`Suspend ${p.name}?`)) void run(() => api("POST", `/api/admin/providers/${p.id}/approve`, { approved: false })); }}>Suspend</Btn>
                  : <Btn small variant="ok" disabled={busy} onClick={() => void run(() => api("POST", `/api/admin/providers/${p.id}/approve`, { approved: true }), "Provider approved")}>Approve</Btn>}
                {Math.abs(p.balance) >= 1 && <Btn small disabled={busy} onClick={() => { if (confirm(`Record a settlement of ${money(Math.abs(p.balance))} with ${p.name}?`)) void run(() => api("POST", `/api/admin/providers/${p.id}/settle`, { note: "Settled" }), "Settled"); }}>Settle</Btn>}
              </div></td>
            </tr>))}</tbody>
        </table>
      </Card>
      <p className="text-xs text-muted-foreground">"We owe" means Autolink owes the provider. "Owes us" means the provider owes Autolink commission from cash jobs.</p>
    </div>
  );
}

function Settings() {
  const { config } = useSession();
  const q = useApi<any>("/api/admin/settings");
  const { run, busy } = useAction();
  const [f, setF] = useState<any>(null);
  if (!q.data || !config) return <Loading />;
  const v = f ?? { commission: String(Math.round(q.data.commission * 1000) / 10), offerSec: q.data.offerSec, slaMin: q.data.slaMin, prices: { ...q.data.prices } };
  return (
    <div className="mx-auto grid max-w-2xl gap-5">
      <H1 kicker="Platform">Settings</H1>
      <form onSubmit={(e) => { e.preventDefault(); void run(() => api("POST", "/api/admin/settings", { commission: Number(v.commission) / 100, offerSec: Number(v.offerSec), slaMin: Number(v.slaMin), prices: Object.fromEntries(Object.entries(v.prices).map(([k, x]) => [k, Number(x)])) }), "Settings saved").then(() => setF(null)); }}>
        <Card className="grid gap-5">
          <h2 className="font-black">Prices (ETB)</h2>
          <div className="grid gap-4 sm:grid-cols-2">{config.services.map((s) => (
            <Field key={s.id} label={s.name} htmlFor={`p_${s.id}`}><input id={`p_${s.id}`} type="number" className={inputCls} value={v.prices[s.id]} onChange={(e) => setF({ ...v, prices: { ...v.prices, [s.id]: e.target.value } })} /></Field>))}</div>
          <h2 className="font-black">Marketplace</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Commission (%)" htmlFor="c"><input id="c" type="number" step="0.1" className={inputCls} value={v.commission} onChange={(e) => setF({ ...v, commission: e.target.value })} /></Field>
            <Field label="Accept time (sec)" htmlFor="o"><input id="o" type="number" className={inputCls} value={v.offerSec} onChange={(e) => setF({ ...v, offerSec: e.target.value })} /></Field>
            <Field label="Promise (min)" htmlFor="m"><input id="m" type="number" className={inputCls} value={v.slaMin} onChange={(e) => setF({ ...v, slaMin: e.target.value })} /></Field>
          </div>
          <p className="text-xs text-muted-foreground">Changes apply to new requests. Jobs already created keep the price and commission they were booked with.</p>
          <button type="submit" disabled={busy} className="button-primary cursor-pointer">Save settings</button>
        </Card>
      </form>
    </div>
  );
}

function Sms() {
  const q = useApi<{ messages: { id: number; phone: string; text: string; createdAt: number }[] }>("/api/admin/outbox");
  return (
    <div className="mx-auto grid max-w-2xl gap-4">
      <H1 kicker="Notifications">SMS log</H1>
      <p className="text-sm text-muted-foreground">Every SMS the platform would send. In production a gateway worker sends these; here they are only recorded.</p>
      {q.data?.messages.length ? q.data.messages.map((m) => (
        <Card key={m.id} className="py-3! sm:py-4!"><p className="text-xs text-muted-foreground">{m.phone} · {ago(m.createdAt)}</p><p className="text-sm">{m.text}</p></Card>
      )) : <Empty>No messages yet.</Empty>}
    </div>
  );
}
