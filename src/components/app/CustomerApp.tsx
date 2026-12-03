import { CarFront, MapPin, Phone, Star } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
import { Btn, Card, Countdown, Empty, Field, H1, initials, inputCls, Loading, money, Note, Pill, Seg, useAction, useApi, useZone, ago } from "./ui";

/* eslint-disable @typescript-eslint/no-explicit-any */
const STATUS: Record<string, [string, "ok" | "warn" | "bad"]> = {
  searching: ["Finding the nearest provider", "warn"], offered: ["Contacting a provider", "warn"], unassigned: ["All providers are busy. Still trying", "warn"],
  enroute: ["Your provider is on the way", "ok"], arrived: ["Your provider has arrived", "ok"], completed: ["Job complete", "ok"], cancelled: ["Cancelled", "bad"],
};

export function CustomerApp({ tab }: { tab: string }) {
  const q = useApi<{ active: any | null; history: any[] }>("/api/requests/mine");
  if (!q.data) return <Loading />;
  if (tab === "history") return <History list={q.data.history} />;
  return q.data.active ? <Track r={q.data.active} /> : <RequestForm />;
}

function RequestForm() {
  const { config } = useSession();
  const { run, busy } = useAction();
  const [f, setF] = useState({ service: "jump", zone: "bole", landmark: "", plate: "", pay: "cash" as "cash" | "telebirr" });
  const [gps, setGps] = useState<{ lat: number; lng: number } | null>(null);
  if (!config) return <Loading />;
  const price = config.services.find((s) => s.id === f.service)?.price ?? 0;

  function locate() {
    if (!navigator.geolocation) { toast.error("Location is not available on this device."); return; }
    navigator.geolocation.getCurrentPosition((p) => {
      const g = { lat: p.coords.latitude, lng: p.coords.longitude };
      setGps(g);
      let best = config!.zones[0]!, bd = Infinity;
      for (const z of config!.zones) { const d = (z.lat - g.lat) ** 2 + (z.lng - g.lng) ** 2; if (d < bd) { bd = d; best = z; } }
      setF((x) => ({ ...x, zone: best.id }));
      toast.success(`Location attached. Nearest area: ${best.name}`);
    }, () => toast.error("We could not get your location. Choose your area instead."), { enableHighAccuracy: true, timeout: 10000 });
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    void run(() => api("POST", "/api/requests", { ...f, lat: gps?.lat ?? null, lng: gps?.lng ?? null }), "Request sent");
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1.3fr_.7fr]">
      <div>
        <H1 kicker="Roadside help">Tell us what happened.</H1>
        <form onSubmit={submit} className="grid gap-6">
          <Card shadow className="grid gap-6">
            <div>
              <span className="mb-2 block text-xs font-extrabold tracking-wide text-ink-soft uppercase">What do you need?</span>
              <div className="grid gap-3 sm:grid-cols-2">
                {config.services.map((s) => (
                  <button key={s.id} type="button" aria-pressed={f.service === s.id} onClick={() => setF({ ...f, service: s.id })}
                    className={`cursor-pointer rounded-md border-2 p-4 text-left transition ${f.service === s.id ? "border-primary bg-success-soft" : "border-border bg-card hover:border-primary/50"}`}>
                    <strong className="block">{s.name}</strong><span className="text-sm text-muted-foreground">{money(s.price)}</span>
                  </button>
                ))}
              </div>
            </div>
            <Field label="Where are you?" htmlFor="zone">
              <select id="zone" className={inputCls} value={f.zone} onChange={(e) => setF({ ...f, zone: e.target.value })}>
                {config.zones.map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}
              </select>
              <button type="button" onClick={locate} className="mt-2 inline-flex cursor-pointer items-center gap-1.5 text-sm font-extrabold text-primary"><MapPin size={15} /> {gps ? "Location attached" : "Use my location"}</button>
            </Field>
            <Field label="Landmark or street" htmlFor="lm" hint="Helps the provider find you quickly.">
              <input id="lm" className={inputCls} maxLength={120} placeholder="e.g. in front of Bole Medhanealem church" value={f.landmark} onChange={(e) => setF({ ...f, landmark: e.target.value })} />
            </Field>
            <Field label="Plate number (optional)" htmlFor="plate"><input id="plate" className={inputCls} maxLength={20} placeholder="AA 3-12345" value={f.plate} onChange={(e) => setF({ ...f, plate: e.target.value })} /></Field>
            <div>
              <span className="mb-2 block text-xs font-extrabold tracking-wide text-ink-soft uppercase">How will you pay?</span>
              <Seg label="Payment" value={f.pay} onChange={(pay) => setF({ ...f, pay })} options={[["cash", "Cash"], ["telebirr", "Telebirr"]]} />
              <p className="mt-2 text-xs text-muted-foreground">{f.pay === "cash" ? "Pay the provider in cash when the job is done." : "Telebirr is simulated in this version. No money moves."}</p>
            </div>
            <button type="submit" disabled={busy} className="button-primary w-full cursor-pointer disabled:opacity-60">Request help · {money(price)}</button>
          </Card>
        </form>
      </div>
      <aside className="hidden lg:block">
        <Card className="mt-24 bg-foreground! text-background">
          <span className="section-kicker light">Our promise</span>
          <p className="text-5xl leading-none font-black">&lt; {config.slaMin}<small className="ml-1 text-base">min</small></p>
          <p className="mt-3 text-sm text-background/70">We aim to have a verified provider with you within {config.slaMin} minutes. If every provider is busy, our team is alerted.</p>
        </Card>
      </aside>
    </div>
  );
}

function Track({ r }: { r: any }) {
  const { run, busy } = useAction();
  const [stars, setStars] = useState(0);
  const [label, tone] = STATUS[r.status] ?? ["", "warn"];
  const idx = ({ searching: 0, offered: 0, unassigned: 0, enroute: 1, arrived: 2, completed: 3 } as Record<string, number>)[r.status] ?? 0;
  const zone = useZone();
  const p = r.provider;
  return (
    <div className="mx-auto max-w-2xl">
      <H1 kicker={`Request ${r.id}`}>Your request</H1>
      <Card shadow className="grid gap-5">
        <div className="flex items-center justify-between gap-3"><h2 className="text-lg font-black">{r.serviceName}</h2><Pill tone={tone}>{r.status === "completed" ? "Done" : r.status}</Pill></div>
        <p className="text-4xl leading-tight font-black sm:text-5xl">{label}</p>
        <div className="grid grid-cols-4 gap-2" aria-label="Progress">
          {["Sent", "On the way", "Arrived", "Done"].map((s, i) => (
            <div key={s} className={`border-t-4 pt-2 text-xs font-extrabold ${i <= idx ? "border-primary text-foreground" : "border-border text-muted-foreground"}`}>{s}</div>
          ))}
        </div>
        {["searching", "offered", "unassigned"].includes(r.status) && (
          <p className="text-sm text-muted-foreground">Keep this page open. Your provider appears here as soon as one accepts. Waiting <Countdown to={r.createdAt} since />.</p>
        )}
        {r.status === "unassigned" && <Note tone="warn">Every provider nearby is busy right now. We keep retrying and our team has been alerted.</Note>}
        {r.status === "enroute" && <p className="text-sm text-muted-foreground">Estimated arrival in <strong className="text-foreground"><Countdown to={r.arrivalAt} /></strong> (about {r.etaMin} min).</p>}
        {p && (
          <div className="flex items-center gap-4 rounded-md bg-surface p-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-primary font-black text-primary-foreground">{initials(p.name)}</span>
            <div className="min-w-0 flex-1"><strong className="block">{p.name}</strong><span className="flex items-center gap-1 text-xs text-muted-foreground">{p.tradeLabel} · <Star size={12} className="fill-lime text-lime" /> {Number(p.rating).toFixed(1)} ({p.ratingCount})</span></div>
            {r.status !== "completed" && <a href={`tel:${p.tel}`} className="button-primary min-h-11! px-4! text-xs!"><Phone size={15} /> Call</a>}
          </div>
        )}
        <p className="text-xs text-muted-foreground">{zone(r.zone)}{r.landmark ? ` · ${r.landmark}` : ""} · {money(r.price)}, {r.pay === "cash" ? "cash" : "telebirr (simulated)"}</p>
        {["searching", "offered", "unassigned", "enroute"].includes(r.status) && (
          <Btn variant="danger" disabled={busy} onClick={() => { if (confirm("Cancel this request?")) void run(() => api("POST", `/api/requests/${r.id}/cancel`, {}), "Request cancelled"); }}>Cancel request</Btn>
        )}
        {r.status === "completed" && (
          <div className="grid gap-3 border-t border-border pt-5">
            <h3 className="font-black">How was the service?</h3>
            <div className="flex gap-1">{[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" aria-label={`${n} star${n > 1 ? "s" : ""}`} onClick={() => setStars(n)} className="cursor-pointer p-1"><Star size={30} className={n <= stars ? "fill-lime text-lime" : "text-border"} /></button>
            ))}</div>
            <Btn disabled={!stars || busy} onClick={() => void run(() => api("POST", `/api/requests/${r.id}/rate`, { stars }), "Thanks for rating")}>Send rating</Btn>
          </div>
        )}
      </Card>
    </div>
  );
}

function History({ list }: { list: any[] }) {
  const zone = useZone();
  return (
    <div>
      <H1 kicker="Your account">Past requests</H1>
      {!list.length ? <Empty><CarFront className="mb-2 text-primary" /> No past requests yet.</Empty> : (
        <Card className="overflow-x-auto p-0! sm:p-0!">
          <table className="w-full text-left text-sm">
            <thead><tr className="border-b border-border text-xs tracking-wide text-muted-foreground uppercase">{["When", "Service", "Area", "Price", "Status"].map((h) => <th key={h} className="p-4">{h}</th>)}</tr></thead>
            <tbody>{list.map((r) => (
              <tr key={r.id} className="border-b border-border last:border-0">
                <td className="p-4">{ago(r.createdAt)}</td><td className="p-4 font-bold">{r.serviceName}</td><td className="p-4">{zone(r.zone)}</td><td className="p-4">{money(r.price)}</td>
                <td className="p-4"><Pill tone={STATUS[r.status]?.[1] ?? "neutral"}>{r.status === "completed" ? "Done" : r.status}</Pill></td>
              </tr>))}</tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
