import { motion } from "framer-motion";
import { ArrowLeft, Check, Minus, Sparkles } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import { Logo } from "@/components/Logo";
import { cn, money } from "@/lib/utils";

const PLANS = [
  {
    id: "free",
    name: "Free",
    tagline: "For getting started",
    monthly: 0,
    yearly: 0,
    cta: "Start free",
    features: ["Up to 5 subscriptions", "Renewal countdowns", "Budget bar & calendar", "CSV export"],
    highlight: false,
  },
  {
    id: "pro",
    name: "Pro",
    tagline: "For the subscription-heavy",
    monthly: 199,
    yearly: 1908,
    cta: "Choose Pro",
    features: [
      "Unlimited subscriptions",
      "AI savings advisor (Penny)",
      "Ask-Penny chat",
      "Trial alerts & notifications",
      "Spend history charts",
    ],
    highlight: true,
  },
  {
    id: "family",
    name: "Family",
    tagline: "Up to 5 people",
    monthly: 349,
    yearly: 3348,
    cta: "Choose Family",
    features: [
      "Everything in Pro",
      "5 member profiles",
      "Shared family budget",
      "Who-pays-what split",
      "Priority support",
    ],
    highlight: false,
  },
];

const COMPARE: { label: string; free: string | boolean; pro: string | boolean; family: string | boolean }[] = [
  { label: "Subscriptions tracked", free: "Up to 5", pro: "Unlimited", family: "Unlimited" },
  { label: "Renewal countdowns & calendar", free: true, pro: true, family: true },
  { label: "Free-trial alerts (2 days before)", free: true, pro: true, family: true },
  { label: "Monthly budget bar", free: true, pro: true, family: true },
  { label: "CSV export", free: true, pro: true, family: true },
  { label: "AI savings advisor", free: false, pro: true, family: true },
  { label: "Ask-Penny chat", free: false, pro: true, family: true },
  { label: "Spend history (6 months)", free: false, pro: true, family: true },
  { label: "Member profiles", free: false, pro: false, family: "5" },
  { label: "Shared family budget", free: false, pro: false, family: true },
  { label: "Priority support", free: false, pro: false, family: true },
];

function Cell({ value }: { value: string | boolean }) {
  if (value === true) return <Check className="mx-auto h-4 w-4 text-emerald-400" />;
  if (value === false) return <Minus className="mx-auto h-4 w-4 text-[var(--faint)]" />;
  return <span className="text-xs font-semibold">{value}</span>;
}

export function Pricing() {
  const [yearly, setYearly] = useState(false);

  return (
    <div className="min-h-dvh pb-16">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-5 sm:px-6">
        <Link href="/">
          <Logo />
        </Link>
        <Link href="/app" className="btn-ghost px-4 py-2 text-xs">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to app
        </Link>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 sm:px-6">
        <div className="pt-6 text-center">
          <span className="chip">
            <Sparkles className="h-3.5 w-3.5 text-pink-300" /> Sample pricing
          </span>
          <h1 className="mx-auto mt-4 max-w-2xl text-3xl font-black tracking-tight sm:text-5xl">
            Pick a plan that pays for itself
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm muted sm:text-base">
            Every plan tracks renewals and trials. Pro adds Penny, the AI advisor that usually finds more
            savings than the plan costs.
          </p>

          <div className="mt-7 inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-white/[0.04] p-1">
            <button
              type="button"
              onClick={() => setYearly(false)}
              className={cn("rounded-full px-4 py-1.5 text-xs font-semibold transition", !yearly ? "bg-gradient-to-r from-indigo-500 to-violet-500 text-white" : "text-[var(--muted)]")}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setYearly(true)}
              className={cn("rounded-full px-4 py-1.5 text-xs font-semibold transition", yearly ? "bg-gradient-to-r from-indigo-500 to-violet-500 text-white" : "text-[var(--muted)]")}
            >
              Yearly <span className={cn("ml-1 text-[10px]", yearly ? "text-white/80" : "text-emerald-400")}>save 20%</span>
            </button>
          </div>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {PLANS.map((plan, i) => {
            const price = yearly ? plan.yearly : plan.monthly;
            const perMonth = yearly ? Math.round(plan.yearly / 12) : plan.monthly;
            return (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className={cn(
                  "card relative flex flex-col p-6",
                  plan.highlight && "border-indigo-400/40 bg-gradient-to-b from-indigo-500/[0.12] to-pink-500/[0.06] shadow-[0_20px_60px_-30px_rgba(139,92,246,0.7)]"
                )}
              >
                {plan.highlight && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-indigo-500 to-pink-500 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-white">
                    Most popular
                  </span>
                )}
                <h2 className="text-lg font-black">{plan.name}</h2>
                <p className="text-xs faint">{plan.tagline}</p>
                <div className="mt-5 flex items-baseline gap-1">
                  <span className="text-4xl font-black tracking-tight">
                    {price === 0 ? "₹0" : money(price, "INR")}
                  </span>
                  <span className="text-xs faint">/{yearly ? "year" : "month"}</span>
                </div>
                <p className="mt-1 h-4 text-[11px] faint">
                  {yearly && price > 0 ? `≈ ${money(perMonth, "INR")}/month, billed yearly` : price === 0 ? "Free forever" : "Cancel anytime"}
                </p>
                <ul className="mt-5 flex-1 space-y-2.5">
                  {plan.features.map(f => (
                    <li key={f} className="flex items-start gap-2 text-xs">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      <span className="muted">{f}</span>
                    </li>
                  ))}
                </ul>
                <Link href="/app" className={cn("mt-6 w-full text-center", plan.highlight ? "btn-primary" : "btn-ghost")}>
                  {plan.cta}
                </Link>
              </motion.div>
            );
          })}
        </div>

        <p className="mt-4 text-center text-[11px] faint">
          Prices are samples for this demo product, in INR. No payment is taken and no card is collected.
        </p>

        <section className="card mt-10 overflow-hidden p-0">
          <div className="border-b border-[var(--border)] px-5 py-4">
            <h2 className="font-bold">Compare plans</h2>
            <p className="text-xs faint">Everything that changes between Free, Pro and Family.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] text-[10px] uppercase tracking-wider faint">
                  <th className="px-5 py-3 font-semibold">Feature</th>
                  <th className="px-3 py-3 text-center font-semibold">Free</th>
                  <th className="px-3 py-3 text-center font-semibold text-indigo-300">Pro</th>
                  <th className="px-3 py-3 text-center font-semibold">Family</th>
                </tr>
              </thead>
              <tbody>
                {COMPARE.map((row, i) => (
                  <tr key={row.label} className={cn("border-b border-[var(--border)] last:border-0", i % 2 === 1 && "bg-white/[0.015]")}>
                    <td className="px-5 py-3 font-medium muted">{row.label}</td>
                    <td className="px-3 py-3 text-center">
                      <Cell value={row.free} />
                    </td>
                    <td className="bg-indigo-500/[0.04] px-3 py-3 text-center">
                      <Cell value={row.pro} />
                    </td>
                    <td className="px-3 py-3 text-center">
                      <Cell value={row.family} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-white/[0.03] p-5 sm:flex-row">
          <p className="text-sm muted">
            Not sure yet? Try everything with demo data — no plan needed.
          </p>
          <Link href="/app" className="btn-primary text-xs">
            Open the app
          </Link>
        </div>
      </main>
    </div>
  );
}
