import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowRight,
  BatteryCharging,
  CarFront,
  Check,
  ChevronRight,
  Clock3,
  KeyRound,
  MapPin,
  Menu,
  MessageSquareText,
  PhoneCall,
  ShieldCheck,
  Smartphone,
  UsersRound,
  Wrench,
  X,
} from "lucide-react";
import { useState, type FormEvent } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Autolink | Roadside help in Addis Ababa" },
      {
        name: "description",
        content:
          "Fast, reliable roadside assistance across Addis Ababa. Request battery help, towing, tire repair, or lockout support by app or USSD.",
      },
      { property: "og:title", content: "Autolink | Help is on the way" },
      {
        property: "og:description",
        content:
          "Roadside assistance in Addis Ababa, dispatched in under 30 minutes by app or USSD.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
  component: Index,
});

const services = [
  {
    icon: BatteryCharging,
    title: "Battery jumpstart",
    amharic: "የባትሪ እርዳታ",
    text: "A safe jumpstart when your car will not turn over.",
  },
  {
    icon: CarFront,
    title: "Towing",
    amharic: "የተሽከርካሪ መጎተት",
    text: "Reliable towing to your preferred garage or safe location.",
  },
  {
    icon: Wrench,
    title: "Tire support",
    amharic: "የጎማ እርዳታ",
    text: "On-the-spot tire repair or replacement support.",
  },
  {
    icon: KeyRound,
    title: "Lockout assistance",
    amharic: "የቁልፍ እርዳታ",
    text: "Careful help getting back into your locked vehicle.",
  },
];

const faqs = [
  {
    question: "Do I need a smartphone to use Autolink?",
    answer:
      "No. Autolink is being built for both smartphones and basic phones. Dial the launch USSD code, follow the numbered prompts, and request help without mobile data.",
  },
  {
    question: "Where will Autolink be available?",
    answer:
      "We are launching across Addis Ababa first. More Ethiopian cities will follow, with East Africa next.",
  },
  {
    question: "What happens after I request help?",
    answer:
      "We confirm your location and issue, match you with a nearby verified service partner, and keep you updated while help is on the way.",
  },
  {
    question: "Is the 30-minute promise exact?",
    answer:
      "Our goal is to dispatch help within 30 minutes across our Addis Ababa coverage area. Heavy traffic, weather, or remote locations can affect arrival time, and we will keep you informed.",
  },
];

const steps = [
  {
    number: "01",
    icon: Smartphone,
    title: "Request help",
    text: "Open the app or dial the USSD code. Tell us what happened and where you are.",
  },
  {
    number: "02",
    icon: MapPin,
    title: "We find the right partner",
    text: "Autolink matches your request with an available nearby service partner.",
  },
  {
    number: "03",
    icon: CarFront,
    title: "Help comes to you",
    text: "Track updates by app or SMS while your roadside professional makes their way to you.",
  },
];

function Logo() {
  return (
    <a href="#top" className="flex items-center gap-2.5" aria-label="Autolink home">
      <span className="grid size-9 place-items-center rounded-md bg-primary text-primary-foreground">
        <CarFront size={19} strokeWidth={2.4} />
      </span>
      <span className="text-xl font-extrabold tracking-normal text-foreground">Auto<span className="text-primary">link</span></span>
    </a>
  );
}

function SignupForm({ compact = false }: { compact?: boolean }) {
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className="flex min-h-12 items-center gap-3 rounded-md bg-success-soft px-4 py-3 text-sm font-semibold text-success" role="status">
        <Check size={19} /> You’re on the Addis Ababa launch list.
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={compact ? "signup-form compact" : "signup-form"}>
      <label htmlFor={compact ? "phone-bottom" : "phone-top"} className="sr-only">Mobile number</label>
      <input
        id={compact ? "phone-bottom" : "phone-top"}
        name="phone"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder="09XX XXX XXX"
        aria-label="Ethiopian mobile number"
        required
        pattern="[0-9+ ]{9,16}"
      />
      <button type="submit" className="button-primary">
        Notify me <ArrowRight size={17} />
      </button>
    </form>
  );
}

function Index() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <main id="top" className="min-h-screen overflow-hidden bg-background text-foreground">
      <header className="site-header">
        <div className="page-shell flex h-18 items-center justify-between">
          <Logo />
          <nav className="hidden items-center gap-8 md:flex" aria-label="Main navigation">
            <a className="nav-link" href="#how">How it works</a>
            <a className="nav-link" href="#services">Services</a>
            <a className="nav-link" href="#ussd">USSD</a>
            <a className="nav-link" href="#faq">FAQ</a>
          </nav>
          <div className="hidden items-center gap-3 sm:flex"><a href="/login" className="nav-link">Sign in</a><a href="/register" className="button-small inline-flex">Get started</a></div>
          <button className="icon-button md:hidden" aria-label={menuOpen ? "Close menu" : "Open menu"} onClick={() => setMenuOpen((open) => !open)}>
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
        {menuOpen && (
          <nav className="mobile-nav md:hidden" aria-label="Mobile navigation">
            {[["How it works", "#how"], ["Services", "#services"], ["USSD access", "#ussd"], ["FAQ", "#faq"], ["Sign in", "/login"]].map(([label, href]) => (
              <a key={href} href={href} onClick={() => setMenuOpen(false)}>{label}<ChevronRight size={17} /></a>
            ))}
          </nav>
        )}
      </header>

      <section className="hero-section">
        <div className="hero-grid page-shell">
          <div className="hero-copy">
            <div className="eyebrow"><span className="status-dot" /> Launching in Addis Ababa</div>
            <h1>Stuck on the road?<br /><span>Help is on the way.</span></h1>
            <p className="hero-lead">Reliable roadside assistance dispatched in under 30 minutes—request it from any phone, with the Autolink app or USSD.</p>
            <p className="amharic-lead" lang="am">በመንገድ ላይ ተቸገሩ? እርዳታ በ30 ደቂቃ ውስጥ ይደርሳል።</p>
            <div className="hero-actions">
              <a href="/register" className="button-primary"><Smartphone size={18} /> Get help now <span className="button-note">Free sign-up</span></a>
              <a href="#ussd" className="button-secondary"><MessageSquareText size={18} /> Use USSD <span className="button-note">No data needed</span></a>
            </div>
            <div className="hero-proof">
              <span><Check size={15} /> No smartphone required</span>
              <span><Check size={15} /> Addis-wide network</span>
            </div>
          </div>

          <div className="dispatch-visual" aria-label="Autolink service tracking preview">
            <div className="map-lines" aria-hidden="true">
              <span className="road road-a" /><span className="road road-b" /><span className="road road-c" />
              <span className="map-label label-a">Bole</span><span className="map-label label-b">Kazanchis</span><span className="map-label label-c">Mexico</span>
            </div>
            <div className="response-orbit"><span><Clock3 size={22} /></span><strong>&lt; 30</strong><small>MIN RESPONSE</small></div>
            <div className="driver-card">
              <div className="driver-icon"><CarFront size={20} /></div>
              <div><small>Help dispatched</small><strong>Partner is 8 min away</strong></div>
              <span className="live-pill">LIVE</span>
            </div>
            <div className="location-pin"><MapPin size={18} fill="currentColor" /></div>
          </div>
        </div>
        <div className="trust-strip">
          <div className="page-shell trust-grid">
            <div><Clock3 /><strong>Under 30 min</strong><span>dispatch target</span></div>
            <div><UsersRound /><strong>Local network</strong><span>trusted service partners</span></div>
            <div><PhoneCall /><strong>Any phone</strong><span>app or USSD access</span></div>
          </div>
        </div>
      </section>

      <section id="how" className="section page-shell">
        <div className="section-heading centered">
          <span className="section-kicker">Simple by design</span>
          <h2>Three steps from stuck to sorted.</h2>
          <p>Use the app or a basic phone. The process stays the same.</p>
        </div>
        <div className="steps-grid">
          {steps.map(({ number, icon: Icon, title, text }) => (
            <article className="step" key={title}>
              <span className="step-number">{number}</span>
              <div className="step-icon"><Icon size={23} /></div>
              <h3>{title}</h3><p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="services" className="section service-band">
        <div className="page-shell">
          <div className="section-heading split-heading">
            <div><span className="section-kicker">Whatever stopped you</span><h2>One network. Four essential services.</h2></div>
            <p>Qualified local professionals, ready for the roadside problems Addis drivers face every day.</p>
          </div>
          <div className="services-grid">
            {services.map(({ icon: Icon, title, amharic, text }) => (
              <article className="service-card" key={title}>
                <div className="service-icon"><Icon size={26} /></div>
                <span className="service-arrow"><ArrowRight size={18} /></span>
                <h3>{title}</h3><span lang="am">{amharic}</span><p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="ussd" className="section page-shell ussd-section">
        <div className="ussd-copy">
          <span className="section-kicker">Built for every driver</span>
          <h2>No data? No smartphone? No problem.</h2>
          <p>Autolink’s USSD service works on basic phones. There is nothing to download and no mobile data is required.</p>
          <ol className="ussd-list">
            <li><span>1</span><div><strong>Dial the Autolink code</strong><small>The official short code will be shared at launch.</small></div></li>
            <li><span>2</span><div><strong>Choose the help you need</strong><small>Select battery, towing, tire, or lockout support.</small></div></li>
            <li><span>3</span><div><strong>Confirm your location</strong><small>Follow the prompts and receive updates by SMS.</small></div></li>
          </ol>
          <p className="amharic-note" lang="am">ዘመናዊ ስልክ ወይም ኢንተርኔት አያስፈልግም።</p>
          <a href="/ussd-demo" className="button-secondary mt-5">Try the USSD demo</a>
        </div>
        <div className="ussd-phone" aria-label="Example USSD menu">
          <div className="phone-speaker" /><div className="phone-screen">
            <small>AUTOLINK USSD</small><strong>What help do you need?</strong>
            <div><span>1</span> Battery jumpstart</div><div><span>2</span> Towing</div><div><span>3</span> Tire support</div><div><span>4</span> Lockout assistance</div>
            <p>Reply with a number</p>
          </div><div className="phone-home" />
        </div>
      </section>

      <section className="coverage-band">
        <div className="page-shell coverage-grid">
          <div className="coverage-copy">
            <span className="section-kicker light">Our first stop</span>
            <h2>Addis Ababa,<br />we’re ready for you.</h2>
            <p>Our partner network is being prepared across the capital, from Bole to Piassa and beyond.</p>
            <div className="coverage-next"><MapPin size={19} /><span><strong>Next:</strong> more Ethiopian cities, then East Africa.</span></div>
          </div>
          <div className="network-panel">
            <div className="network-rings"><i /><i /><i /><span><CarFront size={24} /></span></div>
            <div className="network-caption"><ShieldCheck size={19} /><div><strong>Network strength</strong><small>Verified partners positioned across Addis</small></div></div>
          </div>
        </div>
      </section>

      <section id="faq" className="section page-shell faq-grid">
        <div className="section-heading faq-heading"><span className="section-kicker">Good to know</span><h2>Questions before you call?</h2><p>Here are the essentials. When you need us, requesting help stays simple.</p></div>
        <div className="faq-list">
          {faqs.map((faq, index) => (
            <details key={faq.question} open={index === 0}>
              <summary>{faq.question}<span>+</span></summary><p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section id="early-access" className="cta-band">
        <div className="page-shell cta-grid">
          <div><span className="section-kicker light">Be first on the road</span><h2>Get notified when Autolink goes live.</h2><p>Join the Addis Ababa launch list for the official app links and USSD short code.</p></div>
          <SignupForm compact />
        </div>
      </section>

      <footer>
        <div className="page-shell footer-top"><Logo /><p>Reliable roadside help, built for Ethiopia.</p><a href="#top">Back to top ↑</a></div>
        <div className="page-shell footer-bottom"><span>© 2026 Autolink. Addis Ababa, Ethiopia.</span><span lang="am">በመንገድዎ ሁሉ ከጎንዎ።</span></div>
      </footer>
    </main>
  );
}
