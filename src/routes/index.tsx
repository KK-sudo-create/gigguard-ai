import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  Sparkles,
  Landmark,
  Activity,
  MessageCircle,
  ArrowRight,
  CheckCircle2,
  HeartHandshake,
  Mic,
  Bike,
  Wallet,
} from "lucide-react";
import { Logo } from "@/logo";

export const Route = createFileRoute("/")({
  component: Landing,
  head: () => ({
    meta: [
      { title: "GigGuard AI — Financial Protection for India's Gig Workers" },
      {
        name: "description",
        content:
          "AI assistant that helps Swiggy, Zomato, Blinkit, Rapido, Uber & Ola partners discover employer benefits, government schemes and close their protection gaps.",
      },
    ],
  }),
});

function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <Hero />
      <Trust />
      <Features />
      <HowItWorks />
      <Voice />
      <Testimonials />
      <CTA />
      <Footer />
    </div>
  );
}

function Header() {
  return (
    <header className="sticky top-0 z-40 backdrop-blur bg-background/80 border-b border-border/60">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link to="/">
          <Logo />
        </Link>
        <nav className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
          <a href="#features" className="hover:text-foreground">
            Features
          </a>
          <a href="#how" className="hover:text-foreground">
            How it works
          </a>
          <a href="#voice" className="hover:text-foreground">
            Voice AI
          </a>
        </nav>
        <div className="flex items-center gap-3">
          <Link to="/auth" className="text-sm text-muted-foreground hover:text-foreground">
            Sign in
          </Link>
          <Link
            to="/auth"
            className="text-sm rounded-xl px-4 py-2 gradient-primary text-primary-foreground shadow-glow hover:opacity-95"
          >
            Get started
          </Link>
        </div>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 gradient-canvas" />
      <div className="relative max-w-7xl mx-auto px-6 pt-20 pb-28 grid lg:grid-cols-[1.1fr_1fr] gap-16 items-center">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 bg-card border shadow-soft text-xs text-muted-foreground"
          >
            <span className="size-1.5 rounded-full bg-primary animate-pulse" /> Built for India's
            8M+ gig workers
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="mt-6 font-display text-5xl md:text-6xl lg:text-7xl font-semibold leading-[0.98] tracking-tight"
          >
            Financial protection
            <br />
            for India's <span className="text-primary">gig workers.</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mt-6 text-lg text-muted-foreground max-w-xl leading-relaxed"
          >
            GigGuard AI helps you{" "}
            <b className="text-foreground">discover benefits you're already entitled to</b> — from
            platform accident cover to government schemes like PMSBY, PMJJBY and Ayushman Bharat.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="mt-8 flex flex-wrap gap-3"
          >
            <Link
              to="/auth"
              className="inline-flex items-center gap-2 rounded-xl px-6 py-3.5 gradient-primary text-primary-foreground shadow-glow hover:opacity-95 font-medium"
            >
              Get Started <ArrowRight className="size-4" />
            </Link>
            <a
              href="#voice"
              className="inline-flex items-center gap-2 rounded-xl px-6 py-3.5 bg-card border shadow-soft hover:bg-muted font-medium"
            >
              <Mic className="size-4 text-primary" /> Try Voice AI
            </a>
          </motion.div>
          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-muted-foreground">
            <span className="text-xs uppercase tracking-wider">Works with</span>
            {["Swiggy", "Zomato", "Blinkit", "Rapido", "Uber", "Ola"].map((p) => (
              <span key={p} className="font-semibold">
                {p}
              </span>
            ))}
          </div>
        </div>
        <HeroCard />
      </div>
    </section>
  );
}

function HeroCard() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.15 }}
      className="relative"
    >
      <div className="absolute -inset-8 bg-primary/25 blur-3xl rounded-full" />
      <div className="relative glass rounded-3xl p-6 shadow-glow">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">
              Your Protection Score
            </div>
            <div className="mt-1 flex items-baseline gap-1">
              <div className="font-display text-6xl font-bold">74</div>
              <div className="text-muted-foreground text-lg">/100</div>
            </div>
          </div>
          <div className="relative">
            <svg width="88" height="88" viewBox="0 0 88 88">
              <circle
                cx="44"
                cy="44"
                r="38"
                strokeWidth="8"
                stroke="oklch(0.92 0.01 160)"
                fill="none"
              />
              <circle
                cx="44"
                cy="44"
                r="38"
                strokeWidth="8"
                stroke="oklch(0.68 0.17 162)"
                fill="none"
                strokeLinecap="round"
                strokeDasharray={`${(74 / 100) * 238.76} 238.76`}
                transform="rotate(-90 44 44)"
              />
            </svg>
            <ShieldCheck className="absolute inset-0 m-auto size-8 text-primary" />
          </div>
        </div>
        <div className="mt-6 space-y-3">
          {[
            { label: "Accident cover", value: 80, tone: "success" },
            { label: "Health cover", value: 20, tone: "destructive" },
            { label: "Emergency fund", value: 55, tone: "warning" },
          ].map((r) => (
            <div key={r.label}>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="font-medium">{r.label}</span>
                <span className="text-muted-foreground">{r.value}%</span>
              </div>
              <div className="h-2 rounded-full bg-muted overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${r.value}%` }}
                  transition={{ duration: 0.9, delay: 0.3 }}
                  className="h-full rounded-full"
                  style={{
                    background:
                      r.tone === "success"
                        ? "var(--success)"
                        : r.tone === "warning"
                          ? "var(--warning)"
                          : "var(--destructive)",
                  }}
                />
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 rounded-2xl bg-accent p-4 flex gap-3">
          <Sparkles className="size-5 text-accent-foreground shrink-0 mt-0.5" />
          <p className="text-sm text-accent-foreground">
            <b>Today's insight:</b> You qualify for <b>Ayushman Bharat</b> — ₹5L family health
            cover, free for you.
          </p>
        </div>
      </div>

      {/* Floating cards */}
      <motion.div
        initial={{ opacity: 0, x: -20, y: 20 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ delay: 0.4 }}
        className="absolute -left-6 -bottom-6 rounded-2xl bg-card border shadow-soft p-3 flex items-center gap-2.5 pr-5"
      >
        <div className="size-9 rounded-lg bg-primary/10 text-primary grid place-items-center">
          <Bike className="size-4" />
        </div>
        <div>
          <div className="text-[11px] text-muted-foreground">Swiggy on-duty cover</div>
          <div className="text-sm font-semibold">₹5L active</div>
        </div>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, x: 20, y: 20 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ delay: 0.55 }}
        className="absolute -right-4 top-4 rounded-2xl bg-card border shadow-soft p-3 flex items-center gap-2.5 pr-5"
      >
        <div className="size-9 rounded-lg bg-success/10 text-success grid place-items-center">
          <Wallet className="size-4" />
        </div>
        <div>
          <div className="text-[11px] text-muted-foreground">Savings goal</div>
          <div className="text-sm font-semibold">₹10K / ₹54K</div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function Trust() {
  return (
    <section className="max-w-7xl mx-auto px-6 py-16">
      <div className="grid md:grid-cols-3 gap-6">
        {[
          {
            stat: "83%",
            label: "of gig workers don't know their platform provides accident cover.",
          },
          { stat: "₹20/yr", label: "PMSBY buys ₹2L cover — yet most workers have never enrolled." },
          { stat: "1 shift", label: "away from a hospital bill wiping out a family's savings." },
        ].map((p) => (
          <div key={p.stat} className="rounded-3xl bg-card border p-8 shadow-soft">
            <div className="font-display text-5xl font-bold text-primary">{p.stat}</div>
            <p className="mt-3 text-muted-foreground">{p.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Features() {
  const items = [
    {
      icon: ShieldCheck,
      title: "Protection Score",
      body: "One 0-100 number shows exactly where your safety net is thin.",
    },
    {
      icon: Landmark,
      title: "Govt Scheme Finder",
      body: "Auto-match PMSBY, PMJJBY, e-Shram, Ayushman Bharat & APY to your profile.",
    },
    {
      icon: Activity,
      title: "Employer Benefit Map",
      body: "See every benefit your platform quietly gives you — and how to actually claim it.",
    },
    {
      icon: MessageCircle,
      title: "AI Assistant",
      body: "Ask 'I met with an accident' and get documents, steps and helplines instantly.",
    },
    {
      icon: Mic,
      title: "Voice in your language",
      body: "Speak in English, Hindi or Tamil. GigGuard replies out loud.",
    },
    {
      icon: HeartHandshake,
      title: "Claim Support",
      body: "Step-by-step guidance with checklists and timelines for every claim type.",
    },
  ];
  return (
    <section id="features" className="max-w-7xl mx-auto px-6 py-24">
      <div className="max-w-2xl">
        <div className="text-sm text-primary font-semibold uppercase tracking-wider">
          Everything in one app
        </div>
        <h2 className="mt-2 font-display text-4xl md:text-5xl font-semibold">
          A safety net that fits in your pocket.
        </h2>
      </div>
      <div className="mt-12 grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map((it, i) => (
          <motion.div
            key={it.title}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.05 * i }}
            className="rounded-3xl bg-card border p-6 shadow-soft hover:shadow-glow hover:-translate-y-1 transition-all"
          >
            <div className="size-12 rounded-xl bg-primary/10 grid place-items-center text-primary">
              <it.icon className="size-5" />
            </div>
            <h3 className="mt-4 text-lg font-semibold">{it.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{it.body}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    {
      n: "01",
      t: "Tell us about your work",
      d: "Platform, city, income, existing cover — 60 seconds.",
    },
    {
      n: "02",
      t: "See your Protection Score",
      d: "A dashboard maps every gap with severity and impact.",
    },
    {
      n: "03",
      t: "Close gaps in one tap",
      d: "Direct links to enrol in PMSBY, e-Shram, Ayushman Bharat.",
    },
    {
      n: "04",
      t: "Get help when it matters",
      d: "AI walks you through claims, documents and timelines.",
    },
  ];
  return (
    <section id="how" className="max-w-7xl mx-auto px-6 py-24">
      <div className="max-w-2xl">
        <div className="text-sm text-primary font-semibold uppercase tracking-wider">
          How it works
        </div>
        <h2 className="mt-2 font-display text-4xl md:text-5xl font-semibold">
          Four steps to a safer income.
        </h2>
      </div>
      <div className="mt-12 grid md:grid-cols-4 gap-5">
        {steps.map((s) => (
          <div key={s.n} className="rounded-3xl border p-6 bg-card shadow-soft">
            <div className="font-display text-primary text-3xl font-bold">{s.n}</div>
            <div className="mt-3 font-semibold">{s.t}</div>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{s.d}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Voice() {
  return (
    <section id="voice" className="max-w-7xl mx-auto px-6 py-24">
      <div className="rounded-3xl bg-card border shadow-soft p-8 md:p-14 grid md:grid-cols-[1fr_auto] gap-8 items-center">
        <div>
          <div className="text-sm text-primary font-semibold uppercase tracking-wider">
            Voice AI
          </div>
          <h2 className="mt-2 font-display text-4xl md:text-5xl font-semibold max-w-xl">
            Just speak. GigGuard listens.
          </h2>
          <p className="mt-4 text-muted-foreground max-w-xl">
            Tap the mic, say <i>"I met with an accident"</i> in English, Hindi or Tamil, and
            GigGuard walks you through claims — out loud.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {["English", "हिन्दी", "தமிழ்"].map((l) => (
              <span
                key={l}
                className="rounded-full bg-primary/10 text-primary text-xs font-semibold px-3 py-1.5"
              >
                {l}
              </span>
            ))}
          </div>
        </div>
        <div className="justify-self-center">
          <div className="relative">
            <div className="absolute inset-0 gradient-primary rounded-full blur-2xl opacity-40" />
            <div className="relative size-40 rounded-full gradient-primary grid place-items-center shadow-glow mic-pulse">
              <Mic className="size-16 text-primary-foreground" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Testimonials() {
  const quotes = [
    {
      name: "Ravi K.",
      role: "Swiggy Partner, Bengaluru",
      q: "I didn't know Swiggy already gave me ₹5L accident cover. GigGuard showed me and helped file my claim in 20 minutes.",
    },
    {
      name: "Meena D.",
      role: "Ola Driver, Chennai",
      q: "The AI told me PMSBY costs only ₹20 a year. My whole family is covered now.",
    },
    {
      name: "Aslam S.",
      role: "Blinkit Rider, Delhi",
      q: "The Protection Score is the first thing I check every morning. It's motivating.",
    },
  ];
  return (
    <section className="max-w-7xl mx-auto px-6 py-24">
      <h2 className="font-display text-4xl md:text-5xl font-semibold text-center max-w-3xl mx-auto">
        Trusted by early users across India.
      </h2>
      <div className="mt-12 grid md:grid-cols-3 gap-5">
        {quotes.map((q) => (
          <figure key={q.name} className="rounded-3xl bg-card border p-6 shadow-soft">
            <blockquote className="text-foreground/90 leading-relaxed">"{q.q}"</blockquote>
            <figcaption className="mt-4 text-sm flex items-center gap-3">
              <div className="size-9 rounded-full gradient-primary grid place-items-center text-primary-foreground text-xs font-bold">
                {q.name.slice(0, 1)}
              </div>
              <div>
                <div className="font-semibold">{q.name}</div>
                <div className="text-muted-foreground text-xs">{q.role}</div>
              </div>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

function CTA() {
  return (
    <section className="max-w-7xl mx-auto px-6 py-24">
      <div className="rounded-3xl gradient-primary p-10 md:p-16 text-primary-foreground shadow-glow flex flex-col md:flex-row items-start md:items-center justify-between gap-6 overflow-hidden relative">
        <div className="absolute -top-32 -right-32 size-96 rounded-full bg-white/10 blur-3xl" />
        <div className="relative">
          <h2 className="font-display text-3xl md:text-5xl font-semibold max-w-xl">
            Your first Protection Score is free.
          </h2>
          <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-primary-foreground/90 text-sm">
            {["No documents required", "Works in 6 languages", "Voice AI included"].map((x) => (
              <li key={x} className="inline-flex items-center gap-2">
                <CheckCircle2 className="size-4" /> {x}
              </li>
            ))}
          </ul>
        </div>
        <Link
          to="/auth"
          className="relative inline-flex items-center gap-2 rounded-xl bg-background text-foreground px-6 py-3.5 font-semibold shadow-soft hover:scale-105 transition-transform"
        >
          Create free account <ArrowRight className="size-4" />
        </Link>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t">
      <div className="max-w-7xl mx-auto px-6 py-10 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <Logo showWordmark={false} size={28} />
          <span>© {new Date().getFullYear()} GigGuard AI. Built for gig workers everywhere.</span>
        </div>
        <div className="flex gap-6">
          <a href="#" className="hover:text-foreground">
            Privacy
          </a>
          <a href="#" className="hover:text-foreground">
            Terms
          </a>
          <a href="#" className="hover:text-foreground">
            Contact
          </a>
        </div>
      </div>
    </footer>
  );
}
