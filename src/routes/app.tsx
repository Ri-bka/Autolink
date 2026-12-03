import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AdminApp } from "@/components/app/AdminApp";
import { CustomerApp } from "@/components/app/CustomerApp";
import { ProviderApp } from "@/components/app/ProviderApp";
import { Loading } from "@/components/app/ui";
import { Logo } from "@/components/Logo";
import { useSession, type Role } from "@/lib/session";

export const Route = createFileRoute("/app")({
  head: () => ({ meta: [{ title: "Autolink" }, { name: "robots", content: "noindex" }] }),
  component: AppPage,
});

const TABS: Record<Role, [string, string][]> = {
  customer: [["help", "Get help"], ["history", "History"]],
  provider: [["jobs", "Jobs"], ["earnings", "Earnings"]],
  admin: [["dispatch", "Dispatch"], ["providers", "Providers"], ["settings", "Settings"], ["sms", "SMS log"]],
};

function AppPage() {
  const { me, ready, signOut } = useSession();
  const nav = useNavigate();
  const [tab, setTab] = useState<string | null>(null);
  useEffect(() => { if (ready && !me) void nav({ to: "/login" }); }, [ready, me, nav]);
  if (!ready || !me) return <div className="page-shell py-16"><Loading /></div>;
  const tabs = TABS[me.role];
  const current = tab && tabs.some(([k]) => k === tab) ? tab : tabs[0]![0];

  return (
    <div className="min-h-screen bg-background">
      <header className="site-header sticky top-0">
        <div className="page-shell flex h-16 items-center justify-between gap-4">
          <Logo />
          <nav className="hidden items-center gap-1 md:flex" aria-label="App">
            {tabs.map(([k, l]) => (
              <button key={k} onClick={() => setTab(k)} aria-current={current === k ? "page" : undefined}
                className={`cursor-pointer rounded-md px-4 py-2 text-sm font-extrabold ${current === k ? "bg-foreground text-background" : "text-ink-soft hover:text-primary"}`}>{l}</button>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <span className="hidden text-right text-xs leading-tight sm:block"><strong className="block text-sm">{me.name}</strong><span className="text-muted-foreground capitalize">{me.role}</span></span>
            <button onClick={() => void signOut()} className="button-small cursor-pointer">Sign out</button>
          </div>
        </div>
        <nav className="page-shell flex gap-1 overflow-x-auto pb-2 md:hidden" aria-label="App">
          {tabs.map(([k, l]) => (
            <button key={k} onClick={() => setTab(k)} aria-current={current === k ? "page" : undefined}
              className={`shrink-0 cursor-pointer rounded-md px-4 py-2 text-sm font-extrabold ${current === k ? "bg-foreground text-background" : "bg-surface text-ink-soft"}`}>{l}</button>
          ))}
        </nav>
      </header>
      <main className="page-shell py-8 pb-20">
        {me.role === "customer" && <CustomerApp tab={current} />}
        {me.role === "provider" && <ProviderApp tab={current} />}
        {me.role === "admin" && <AdminApp tab={current} />}
      </main>
    </div>
  );
}
