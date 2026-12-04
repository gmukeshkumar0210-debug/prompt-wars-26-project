import { motion } from "framer-motion";
import {
  ArrowRight,
  BellRing,
  CalendarDays,
  ChartPie,
  Check,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  Wallet,
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { Logo } from "@/components/Logo";
import { useStore } from "@/lib/store";

const features = [
  {
    icon: ChartPie,
    title: "See every charge in one place",
    body: "Games, streaming, music, AI tools and study apps — one dashboard with your real monthly and yearly spend.",
  },
  {
    icon: BellRing,
    title: "No more surprise renewals",
    body: "Countdowns, a renewal calendar and a 2-day warning before any free trial turns into a charge.",
  },
  {
    icon: Sparkles,
    title: "An AI advisor that reads your list",
    body: "Penny spots unused and overlapping subscriptions, cheaper bundles and yearly plans that actually save money.",
  },
  {
    icon: Wallet,
    title: "A budget that keeps you honest",
    body: "Set a monthly limit and watch the bar turn amber, then red, before you cross it.",
  },
];

export function Landing() {
  const { theme, toggleTheme, subscriptions, loadDemo } = useStore();
  const [, navigate] = useLocation();

  const tryDemo = () => {
    loadDemo();
    navigate("/app");
  };

  return (
    <div className="min-h-dvh overflow-x-hidden">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-7 text-sm font-medium muted sm:flex">
          <a href="#features" className="transition hover:text-[var(--text)]">
            Features
          </a>
          <Link href="/pricing" className="transition hover:text-[var(--text)]">
            Pricing
          </Link>
          <a href="#how" className="transition hover:text-[var(--text)]">
            How it works
          </a>
        </nav>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="grid h-9 w-9 place-items-center rounded-xl border border-[var(--border)] bg-white/[0.04] text-[var(--muted)]"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <Link href="/app" className="btn-ghost hidden sm:inline-flex">
            Open app
          </Link>
        </div>
      </header>

      <main>
        <section className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 pb-16 pt-8 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:pb-24 lg:pt-14">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="chip">
              <Sparkles className="h-3.5 w-3.5 text-pink-300" /> AI savings advisor inside
            </span>
            <h1 className="mt-5 text-[2.6rem] font-black leading-[1.03] tracking-[-0.03em] sm:text-6xl">
              Every game and app subscription,{" "}
              <span className="gradient-text">in one place.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed muted sm:text-lg">
              SubSense tracks what you pay for, warns you before a renewal or trial hits, and uses AI to
              find the subscriptions you've stopped using — so you can cut them before they cut your wallet.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/app" className="btn-primary px-6 py-3 text-[15px]">
                Get started <ArrowRight className="h-4 w-4" />
              </Link>
              <button type="button" onClick={tryDemo} className="btn-ghost px-6 py-3 text-[15px]">
                <Sparkles className="h-4 w-4 text-pink-300" /> Try demo
              </button>
            </div>
            <p className="mt-4 flex items-center gap-2 text-xs faint">
              <ShieldCheck className="h-3.5 w-3.5" /> No sign-up. Everything stays on your device.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium muted">
              <span className="flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-emerald-400" /> INR by default
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-emerald-400" /> 10 popular services ready to add
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-emerald-400" /> Free plan up to 5 subs
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24, rotate: -1 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="relative"
          >
            <div className="absolute -inset-6 -z-10 rounded-[3rem] bg-gradient-to-br from-indigo-500/25 via-violet-500/10 to-pink-500/25 blur-3xl" />
            <div className="glass float-slow rounded-[2rem] p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] faint">Monthly spend</p>
                  <p className="mt-1 text-3xl font-black tracking-tight">₹5,272</p>
                </div>
                <span className="rounded-full bg-rose-500/15 px-2.5 py-1 text-[11px] font-bold text-rose-300">
                  88% of budget
                </span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
                <div className="h-full w-[88%] rounded-full bg-gradient-to-r from-indigo-400 via-violet-400 to-pink-400" />
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-[var(--border)] bg-white/[0.03] p-3">
                  <p className="text-[10px] uppercase tracking-widest faint">Yearly</p>
                  <p className="mt-1 text-lg font-bold">₹63,264</p>
                </div>
                <div className="rounded-2xl border border-[var(--border)] bg-white/[0.03] p-3">
                  <p className="text-[10px] uppercase tracking-widest faint">Active</p>
                  <p className="mt-1 text-lg font-bold">8 subs</p>
                </div>
              </div>
              <div className="mt-4 space-y-2">
                {[
                  { emoji: "🎮", name: "Xbox Game Pass", when: "in 3 days", price: "₹549" },
                  { emoji: "🍿", name: "Netflix Standard", when: "in 6 days", price: "₹649" },
                  { emoji: "🤖", name: "ChatGPT Plus", when: "in 14 days", price: "₹1,999" },
                ].map(item => (
                  <div
                    key={item.name}
                    className="flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-white/[0.03] px-3 py-2.5"
                  >
                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/[0.06] text-lg">{item.emoji}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-semibold">{item.name}</span>
                      <span className="block text-[10px] faint">Renews {item.when}</span>
                    </span>
                    <span className="text-xs font-bold">{item.price}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-start gap-3 rounded-2xl border border-pink-400/25 bg-pink-500/10 p-3">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-pink-300" />
                <p className="text-[11px] leading-relaxed text-pink-100/90">
                  <span className="font-bold">Penny found ₹1,148/month</span> — Xbox Game Pass and PlayStation Plus
                  overlap, and Canva Pro's trial ends in 2 days.
                </p>
              </div>
            </div>
          </motion.div>
        </section>

        <section className="border-y border-[var(--border)] bg-white/[0.015] py-5">
          <div className="mx-auto grid w-full max-w-6xl grid-cols-2 gap-4 px-4 text-center sm:grid-cols-4 sm:px-6">
            {[
              ["10 sec", "to add a subscription"],
              ["2 days", "trial warning before charge"],
              ["6 months", "spend history at a glance"],
              ["1 place", "for every renewal"],
            ].map(([value, label]) => (
              <div key={label}>
                <p className="text-xl font-extrabold tracking-tight gradient-text">{value}</p>
                <p className="mt-0.5 text-[11px] muted">{label}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="features" className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
          <div className="max-w-2xl">
            <span className="chip">Why SubSense</span>
            <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
              Subscriptions are easy to start. <span className="gradient-text">Impossible to remember.</span>
            </h2>
            <p className="mt-3 muted">
              Three streaming apps, two game passes and an AI tool you used twice. SubSense keeps the list,
              the dates and the math — so nothing renews behind your back.
            </p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ delay: i * 0.06 }}
                className="card flex gap-4 p-6"
              >
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500/25 to-pink-500/20 text-indigo-300">
                  <f.icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-bold">{f.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed muted">{f.body}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        <section id="how" className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6 lg:pb-24">
          <div className="card hero-wash overflow-hidden p-8 sm:p-10">
            <h2 className="text-2xl font-black tracking-tight sm:text-3xl">Up and running in three steps</h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-3">
              {[
                { n: "01", icon: CalendarDays, title: "Add what you pay for", body: "Quick-add Xbox, Netflix, Spotify, ChatGPT and more. Edit the price to match your plan." },
                { n: "02", icon: BellRing, title: "Let it watch the dates", body: "Renewals, trials and your budget show up on the dashboard, calendar and notification centre." },
                { n: "03", icon: Sparkles, title: "Ask Penny what to cut", body: "One tap analyses overlaps and unused plans. You decide what stays and what goes." },
              ].map(step => (
                <div key={step.n}>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-black tracking-widest gradient-text">{step.n}</span>
                    <step.icon className="h-4 w-4 text-indigo-300" />
                  </div>
                  <h3 className="mt-3 font-bold">{step.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed muted">{step.body}</p>
                </div>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/app" className="btn-primary">
                Start tracking free <ArrowRight className="h-4 w-4" />
              </Link>
              <button type="button" onClick={tryDemo} className="btn-ghost">
                Explore with demo data
              </button>
              {subscriptions.length > 0 && (
                <Link href="/app" className="btn-ghost">
                  Continue where you left off
                </Link>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--border)] py-8">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs faint sm:flex-row sm:px-6">
          <div className="flex items-center gap-2">
            <Logo />
          </div>
          <p>Demo product. Prices on the pricing page are samples, not real charges.</p>
          <Link href="/pricing" className="font-semibold text-[var(--muted)] hover:text-[var(--text)]">
            Plans & pricing
          </Link>
        </div>
      </footer>
    </div>
  );
}
