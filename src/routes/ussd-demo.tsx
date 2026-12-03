import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { api, ussdUrl } from "@/lib/api";
import { useSession } from "@/lib/session";
import { Logo } from "@/components/Logo";
import { Btn, Card, inputCls } from "@/components/app/ui";

export const Route = createFileRoute("/ussd-demo")({
  head: () => ({ meta: [{ title: "USSD demo | Autolink" }] }),
  component: UssdDemo,
});

function UssdDemo() {
  const { config } = useSession();
  const [phone, setPhone] = useState("0922 334 455");
  const [sid, setSid] = useState<string | null>(null);
  const [inputs, setInputs] = useState<string[]>([]);
  const [screen, setScreen] = useState("Enter a phone number and press Dial.");
  const [ended, setEnded] = useState(false);
  const [reply, setReply] = useState("");
  const [sms, setSms] = useState<{ text: string }[]>([]);

  async function call(session: string, list: string[]) {
    const body = new URLSearchParams({ sessionId: session, serviceCode: "*123#", phoneNumber: "+251" + phone.replace(/\D/g, "").replace(/^0/, ""), text: list.join("*") });
    try {
      const res = await fetch(ussdUrl, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body });
      const t = await res.text();
      setEnded(t.startsWith("END")); setScreen(t.slice(4));
      if (t.startsWith("END")) { try { setSms((await api<{ messages: { text: string }[] }>("GET", `/api/sim/outbox?phone=${encodeURIComponent(phone)}`)).messages); } catch { /* ignore */ } }
    } catch { setScreen("Cannot reach the server."); }
  }
  const dial = () => { const s = "sim-" + Math.random().toString(36).slice(2, 10); setSid(s); setInputs([]); setEnded(false); setSms([]); void call(s, []); };
  const send = () => { if (!sid || !reply.trim()) return; const next = [...inputs, reply.trim().replace(/\*/g, "")]; setInputs(next); setReply(""); void call(sid, next); };

  return (
    <div className="min-h-screen bg-background">
      <header className="site-header"><div className="page-shell flex h-16 items-center justify-between"><Logo /><Link to="/" className="nav-link">Back to site</Link></div></header>
      <main className="page-shell grid items-center gap-12 py-14 lg:grid-cols-2">
        <div>
          <span className="section-kicker">Try it</span>
          <h1 className="mb-4 text-4xl leading-tight font-black sm:text-5xl">Request help with no data.</h1>
          <p className="mb-6 max-w-md text-muted-foreground">Drivers on basic phones dial a short code. This simulator talks to the real USSD endpoint that a telecom gateway would call, and the job shows up in the admin dispatch screen.</p>
          {sms.length > 0 && <Card><h2 className="mb-2 font-black">SMS received</h2>{sms.map((m, i) => <p key={i} className="rounded-md bg-surface p-3 text-sm">{m.text}</p>)}</Card>}
          {config && !config.sim && <p className="text-sm text-destructive">The simulator is switched off on this server.</p>}
        </div>
        <div className="ussd-phone">
          <div className="phone-speaker" />
          <div className="phone-screen">
            <small>AUTOLINK USSD</small>
            <pre aria-live="polite" className="my-4 text-sm leading-relaxed font-bold whitespace-pre-wrap" style={{ fontFamily: "inherit" }}>{screen}</pre>
            <input aria-label="Phone number" className={`${inputCls} mb-2`} value={phone} onChange={(e) => setPhone(e.target.value)} />
            {sid && !ended && <input aria-label="Your reply" className={inputCls} inputMode="numeric" placeholder="Reply" value={reply} onChange={(e) => setReply(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} />}
            <div className="mt-3 flex gap-2"><Btn onClick={dial}>Dial *123#</Btn>{sid && !ended && <Btn variant="dark" onClick={send}>Send</Btn>}</div>
          </div>
          <div className="phone-home" />
        </div>
      </main>
    </div>
  );
}
