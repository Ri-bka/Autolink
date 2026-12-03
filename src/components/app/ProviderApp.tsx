import { Navigation, Phone, Power, Star } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
import { Btn, Card, Countdown, Empty, Field, H1, inputCls, Kpi, Loading, money, Note, Pill, useAction, useApi, useZone, ago } from "./ui";

/* eslint-disable @typescript-eslint/no-explicit-any */
export function ProviderApp({ tab }: { tab: string }) {
  const q = useApi<{ profile: any; offer: any | null; job: any | null; recent: any[] }>("/api/provider/state");
  if (!q.data) return <Loading />;
  return tab === "earnings" ? <Earnings p={q.data.profile} /> : <Jobs s={q.data} />;
}

function Jobs({ s }: { s: { profile: any; offer: any | null; job: any | null; recent: any[] } }) {
  const { config } = useSession();
  const { run, busy } = useAction();
  const zone = useZone();
  const { profile: p, offer, job, recent } = s;

  function shareGps() {
    if (!navigator.geolocation) { toast.error("Location is not available on this device."); return; }
    navigator.geolocation.getCurrentPosition(
      (g) => void run(() => api("POST", "/api/provider/status", { lat: g.coords.latitude, lng: g.coords.longitude }), "Location updated"),
      () => toast.error("Could not get your location."), { enableHighAccuracy: true, timeout: 10000 });
  }

  return (
    <div className="mx-auto grid max-w-2xl gap-5">
      <H1 kicker="Provider">Jobs</H1>
      {!p.approved && <Note tone="warn">Your account is waiting for verification by the Autolink team. You can go online once you are approved.</Note>}
      <Card className="grid gap-4">
        <div className="flex items-center justify-between gap-4">
          <div><h2 className="flex items-center gap-2 text-xl font-black"><span className={`size-3 rounded-full ${p.online ? "bg-primary shadow-[0_0_0_5px_var(--success-soft)]" : "bg-border"}`} />{p.online ? "You are online" : "You are offline"}</h2>
            <p className="text-sm text-muted-foreground">{p.online ? "You will receive nearby jobs." : "Go online to receive jobs."}</p></div>
          <Btn variant={p.online ? "secondary" : "primary"} disabled={busy || (!p.approved && !p.online)}
            onClick={() => void run(() => api("POST", "/api/provider/status", { online: !p.online }), p.online ? "You are offline" : "You are online")}><Power size={16} /> {p.online ? "Go offline" : "Go online"}</Btn>
        </div>
        <Field label="Working area" htmlFor="pz">
          <select id="pz" className={inputCls} value={p.zone} onChange={(e) => void run(() => api("POST", "/api/provider/status", { zone: e.target.value }))}>
            {config?.zones.map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}
          </select>
        </Field>
        <button type="button" onClick={shareGps} className="cursor-pointer text-left text-sm font-extrabold text-primary">{p.hasGps ? "Update my GPS location" : "Share my GPS location for better matching"}</button>
      </Card>

      {offer && (
        <Card shadow className="grid gap-3">
          <div className="flex items-center justify-between gap-2"><span className="section-kicker mb-0!">New job offer</span><Pill tone="warn">Respond in <Countdown to={offer.offerExpiresAt} /></Pill></div>
          <p className="text-4xl leading-none font-black">{offer.serviceName}</p>
          <p className="font-semibold">{zone(offer.zone)}{offer.landmark ? ` · ${offer.landmark}` : ""}</p>
          <p className="text-sm text-muted-foreground">About {offer.etaMin} min away · {money(offer.price)} ({offer.pay === "cash" ? "customer pays cash" : "paid via telebirr"}) · <strong className="text-foreground">you earn {money(offer.payout)}</strong></p>
          <div className="flex gap-3"><Btn variant="ok" disabled={busy} className="flex-1" onClick={() => void run(() => api("POST", `/api/jobs/${offer.id}/accept`, {}), "Job accepted")}>Accept</Btn>
            <Btn variant="secondary" disabled={busy} onClick={() => void run(() => api("POST", `/api/jobs/${offer.id}/decline`, {}))}>Decline</Btn></div>
        </Card>
      )}

      {job && (
        <Card shadow className="grid gap-3">
          <div className="flex items-center justify-between"><h2 className="text-2xl font-black">{job.serviceName}</h2><Pill tone={job.status === "arrived" ? "ok" : "warn"}>{job.status === "arrived" ? "Arrived" : "On the way"}</Pill></div>
          <p><strong>{job.customerName}</strong> · <a className="font-bold text-primary" href={`tel:${job.customerTel}`}>{job.customerPhone}</a></p>
          <p className="text-sm">{zone(job.zone)}{job.landmark ? ` · ${job.landmark}` : ""}{job.plate ? ` · plate ${job.plate}` : ""}</p>
          <p className="rounded-md bg-surface p-3 text-sm text-muted-foreground">{job.pay === "cash"
            ? `Collect ${money(job.price)} in cash. You keep ${money(job.payout)}; Autolink's ${money(job.commission)} is deducted from your balance.`
            : `Paid through telebirr. ${money(job.payout)} will be added to your balance.`}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <a className="button-primary" href={job.mapUrl} target="_blank" rel="noopener noreferrer"><Navigation size={17} /> Directions</a>
            <a className="button-secondary" href={`tel:${job.customerTel}`}><Phone size={17} /> Call customer</a>
          </div>
          {job.status === "enroute" ? (
            <>
              <p className="text-sm text-muted-foreground">Expected arrival in <strong className="text-foreground"><Countdown to={job.arrivalAt} /></strong></p>
              <div className="flex gap-3"><Btn variant="ok" className="flex-1" disabled={busy} onClick={() => void run(() => api("POST", `/api/jobs/${job.id}/arrived`, {}), "Marked as arrived")}>I have arrived</Btn>
                <Btn variant="danger" disabled={busy} onClick={() => { if (confirm("Release this job? It will be offered to another provider.")) void run(() => api("POST", `/api/jobs/${job.id}/cant`, {})); }}>I can't make it</Btn></div>
            </>
          ) : (
            <Btn variant="ok" disabled={busy} onClick={() => { if (confirm("Mark the job complete?")) void run(() => api("POST", `/api/jobs/${job.id}/complete`, {}), "Job completed"); }}>Job done</Btn>
          )}
        </Card>
      )}

      {!offer && !job && p.online && <Empty>Waiting for a job near you. Keep this page open.</Empty>}

      {recent.length > 0 && (
        <Card className="overflow-x-auto">
          <h2 className="mb-3 font-black">Recent jobs</h2>
          <table className="w-full text-left text-sm"><tbody>{recent.map((r) => (
            <tr key={r.id} className="border-t border-border"><td className="py-3">{ago(r.completedAt || r.createdAt)}</td><td className="py-3 font-bold">{r.serviceName}</td><td className="py-3">{zone(r.zone)}</td>
              <td className="py-3">{r.status === "completed" ? money(r.payout) : <Pill tone="bad">Cancelled</Pill>}</td><td className="py-3">{r.rating ? <span className="inline-flex items-center gap-1"><Star size={13} className="fill-lime text-lime" />{r.rating}</span> : ""}</td></tr>))}</tbody></table>
        </Card>
      )}
    </div>
  );
}

function Earnings({ p }: { p: any }) {
  const q = useApi<{ payouts: { amount: number; note: string; createdAt: number }[] }>("/api/provider/payouts");
  return (
    <div className="mx-auto grid max-w-2xl gap-5">
      <H1 kicker="Provider">Earnings</H1>
      <div className="grid gap-3 sm:grid-cols-3">
        <Kpi value={money(Math.abs(p.balance))} label={p.balance >= 0 ? "Autolink owes you" : "You owe Autolink"} />
        <Kpi value={p.jobsDone} label="Jobs completed" /><Kpi value={p.ratingCount ? `★ ${Number(p.rating).toFixed(1)}` : "–"} label="Rating" />
      </div>
      <Note>Cash jobs: you collect the full price and the commission is deducted from your balance. Telebirr jobs: your share is added to your balance. The Autolink team settles the balance with you regularly.</Note>
      <Card><h2 className="mb-3 font-black">Settlements</h2>
        {q.data?.payouts.length ? <table className="w-full text-left text-sm"><tbody>{q.data.payouts.map((x, i) => (
          <tr key={i} className="border-t border-border"><td className="py-3">{ago(x.createdAt)}</td><td className="py-3">{x.amount >= 0 ? "Paid to you" : "Collected from you"}</td><td className="py-3 font-bold">{money(Math.abs(x.amount))}</td><td className="py-3 text-muted-foreground">{x.note}</td></tr>))}</tbody></table>
          : <p className="text-sm text-muted-foreground">No settlements yet.</p>}
      </Card>
    </div>
  );
}
