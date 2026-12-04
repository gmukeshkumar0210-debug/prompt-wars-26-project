import { motion } from "framer-motion";
import {
  ArrowRight,
  BellRing,
  CalendarClock,
  Download,
  Layers3,
  Plus,
  Sparkles,
  Wallet,
} from "lucide-react";
import { lazy, Suspense } from "react";
import { Link } from "wouter";
import { CountUp } from "@/components/CountUp";
import { EmptyState } from "@/components/Feedback";
import { useStore } from "@/lib/store";
import {
  activeMonthly,
  cn,
  countdownLabel,
  daysUntil,
  downloadCsv,
  fmtDayLong,
  money,
  monthlyHistory,
  spendByCategory,
  trialAlerts,
  upcomingRenewals,
} from "@/lib/utils";

const CategoryDonut = lazy(() =>
  import("@/components/Charts").then(m => ({ default: m.CategoryDonut }))
);
const SpendBars = lazy(() => import("@/components/Charts").then(m => ({ default: m.SpendBars })));

function ChartSkeleton({ className = "h-56" }: { className?: string }) {
  return (
    <div className={cn("animate-pulse space-y-3", className)} aria-hidden>
      <div className="skeleton mx-auto h-40 w-40 rounded-full" />
      <div className="skeleton mx-auto h-3 w-32 rounded-full" />
    </div>
  );
}

export function Dashboard() {
  const { subscriptions, budget, currency, loadDemo } = useStore();

  const monthly = activeMonthly(subscriptions);
  const yearly = Math.round(monthly * 12);
  const activeCount = subscriptions.filter(s => s.status !== "paused").length;
  const renewals = upcomingRenewals(subscriptions, 3);
  const byCategory = spendByCategory(subscriptions);
  const history = monthlyHistory(subscriptions);
  const trials = trialAlerts(subscriptions);
  const pct = budget > 0 ? Math.round((monthly / budget) * 100) : 0;
  const next = renewals[0];

  const exportCsv = () => {
    downloadCsv(
      "subsense-subscriptions.csv",
      [
        ["Name", "Category", "Price", "Currency", "Cycle", "Monthly (INR)", "Next renewal", "Status", "Trial ends"],
        ...subscriptions.map(s => [
          s.name,
          s.category,
          s.price,
          "INR",
          s.cycle,
          Math.round(s.price * (s.cycle === "yearly" ? 1 / 12 : s.cycle === "weekly" ? 52 / 12 : 1)),
          s.nextRenewal,
          s.status,
          s.trialEndsAt ?? "",
        ]),
      ]
    );
  };

  if (subscriptions.length === 0) {
    return (
      <div className="space-y-6">
        <Header />
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="card hero-wash overflow-hidden p-8 sm:p-12">
          <span className="chip">
            <Sparkles className="h-3.5 w-3.5 text-pink-300" /> Welcome to SubSense
          </span>
          <h1 className="mt-4 max-w-xl text-3xl font-black leading-tight tracking-tight sm:text-4xl">
            Every subscription you pay for, <span className="gradient-text">in one place.</span>
          </h1>
          <p className="mt-3 max-w-lg text-sm leading-relaxed muted sm:text-base">
            Add your first subscription to see your real monthly spend, renewal countdowns and an AI
            savings review. Or load a realistic demo to explore everything first.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" className="btn-primary" onClick={() => window.dispatchEvent(new Event("subsense:add"))}>
              <Plus className="h-4 w-4" /> Add subscription
            </button>
            <button type="button" className="btn-ghost" onClick={loadDemo}>
              <Sparkles className="h-4 w-4 text-pink-300" /> Load demo data
            </button>
          </div>
        </motion.div>
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { icon: Wallet, title: "Track every charge", body: "Monthly and yearly totals update as you add subscriptions." },
            { icon: BellRing, title: "Catch renewals early", body: "Countdown badges and a 2-day trial warning keep you ahead." },
            { icon: Sparkles, title: "Cut what you don't use", body: "Penny finds overlaps, cheaper plans and yearly savings." },
          ].map(item => (
            <div key={item.title} className="card p-5">
              <item.icon className="h-5 w-5 text-indigo-300" />
              <h3 className="mt-3 text-sm font-bold">{item.title}</h3>
              <p className="mt-1 text-xs leading-relaxed muted">{item.body}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <Header onExport={exportCsv} />

      {trials.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col gap-3 rounded-2xl border border-amber-400/30 bg-amber-400/[0.08] p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-amber-400/15 text-amber-300">
              <BellRing className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-bold text-amber-200">
                {trials.length === 1 ? "A free trial is about to end" : `${trials.length} free trials are about to end`}
              </p>
              <p className="mt-0.5 text-xs text-amber-100/80">
                {trials
                  .map(({ sub, days }) => `${sub.name} ${days <= 0 ? "ends today" : `ends in ${days} day${days === 1 ? "" : "s"}`}`)
                  .join(" · ")}
              </p>
            </div>
          </div>
          <Link href="/app/subscriptions" className="btn-ghost shrink-0 border-amber-400/30 text-xs text-amber-200">
            Review trials <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </motion.div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard
          label="Monthly spend"
          value={money(monthly, currency)}
          hint={`${activeCount} active subscription${activeCount === 1 ? "" : "s"}`}
          icon={<Wallet className="h-4 w-4" />}
          accent="from-indigo-500/25 to-violet-500/10"
        />
        <StatCard
          label="Yearly spend"
          value={money(yearly, currency)}
          hint="If nothing changes"
          icon={<CalendarClock className="h-4 w-4" />}
          accent="from-pink-500/25 to-rose-500/10"
        />
        <StatCard
          label="Budget used"
          value={`${pct}%`}
          hint={`${money(budget, currency)} monthly budget`}
          icon={<Layers3 className="h-4 w-4" />}
          accent={pct >= 90 ? "from-rose-500/25 to-red-500/10" : pct >= 75 ? "from-amber-400/25 to-orange-500/10" : "from-emerald-400/20 to-teal-500/10"}
        />
        <StatCard
          label="Next renewal"
          value={next ? money(next.price, currency) : "—"}
          hint={next ? `${countdownLabel(daysUntil(next.nextRenewal))} · ${next.name}` : "Nothing upcoming"}
          icon={<BellRing className="h-4 w-4" />}
          accent="from-sky-500/25 to-cyan-500/10"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
        <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-bold">Spend by category</h2>
              <p className="text-xs faint">Where your monthly money goes</p>
            </div>
            <Link href="/app/budget" className="text-xs font-semibold text-indigo-300 hover:underline">
              Budget
            </Link>
          </div>
          <Suspense fallback={<ChartSkeleton />}>
            <CategoryDonut
              data={byCategory.map(c => ({ label: c.label, value: c.value, color: c.color, emoji: c.emoji }))}
              total={monthly}
              currency={currency}
            />
          </Suspense>
        </motion.section>

        <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="card">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-bold">Next 3 renewals</h2>
              <p className="text-xs faint">Countdown to the next charge</p>
            </div>
            <Link href="/app/calendar" className="text-xs font-semibold text-indigo-300 hover:underline">
              Calendar
            </Link>
          </div>
          <div className="space-y-2.5">
            {renewals.length === 0 && <p className="py-6 text-center text-sm muted">No renewals coming up.</p>}
            {renewals.map(sub => {
              const days = daysUntil(sub.nextRenewal);
              return (
                <div
                  key={sub.id}
                  className="flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-white/[0.03] p-3 transition hover:border-indigo-400/30"
                >
                  <span
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-lg"
                    style={{ background: `${sub.color ?? "#818CF8"}22` }}
                  >
                    {sub.emoji}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{sub.name}</p>
                    <p className="text-[11px] faint">{fmtDayLong(sub.nextRenewal)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold">{money(sub.price, currency)}</p>
                    <span
                      className={cn(
                        "mt-0.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold",
                        days <= 2 ? "bg-rose-500/15 text-rose-300" : days <= 7 ? "bg-amber-400/12 text-amber-300" : "bg-white/[0.06] text-[var(--muted)]"
                      )}
                    >
                      {countdownLabel(days)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-4 rounded-2xl bg-white/[0.03] p-3">
            <div className="flex items-center justify-between text-[11px]">
              <span className="faint">Monthly budget</span>
              <span className="font-semibold">
                {money(monthly, currency)} / {money(budget, currency)}
              </span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, pct)}%` }}
                transition={{ duration: 0.9, ease: "easeOut" }}
                className={cn(
                  "h-full rounded-full",
                  pct >= 90 ? "bg-rose-400" : pct >= 75 ? "bg-amber-400" : "bg-gradient-to-r from-indigo-400 to-pink-400"
                )}
              />
            </div>
          </div>
        </motion.section>
      </div>

      <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-bold">Last 6 months</h2>
            <p className="text-xs faint">Monthly equivalent of everything active each month</p>
          </div>
          <button type="button" onClick={exportCsv} className="btn-ghost px-3 py-1.5 text-xs">
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
        </div>
        <Suspense fallback={<ChartSkeleton className="h-56" />}>
          <SpendBars data={history} currency={currency} />
        </Suspense>
      </motion.section>

      <div className="grid gap-4 sm:grid-cols-2">
        <Link href="/app/advisor" className="card group flex items-center gap-4 p-5 transition hover:border-pink-400/30">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500/30 to-pink-500/25 text-pink-300">
            <Sparkles className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold">Ask Penny to analyse your list</p>
            <p className="text-xs faint">Find unused plans, overlaps and cheaper options.</p>
          </div>
          <ArrowRight className="h-4 w-4 text-[var(--faint)] transition group-hover:translate-x-0.5 group-hover:text-[var(--text)]" />
        </Link>
        <Link href="/app/subscriptions" className="card group flex items-center gap-4 p-5 transition hover:border-indigo-400/30">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-sky-500/25 to-indigo-500/15 text-sky-300">
            <Layers3 className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold">Manage {subscriptions.length} subscriptions</p>
            <p className="text-xs faint">Search, filter, pause or edit anything.</p>
          </div>
          <ArrowRight className="h-4 w-4 text-[var(--faint)] transition group-hover:translate-x-0.5 group-hover:text-[var(--text)]" />
        </Link>
      </div>
    </div>
  );
}

function Header({ onExport }: { onExport?: () => void }) {
  const today = new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] faint">{today}</p>
        <h1 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">Your subscription desk</h1>
        <p className="mt-1 text-sm muted">Everything renewing, in one calm view.</p>
      </div>
      <div className="flex gap-2">
        {onExport && (
          <button type="button" onClick={onExport} className="btn-ghost hidden px-3 py-2 text-xs sm:inline-flex">
            <Download className="h-3.5 w-3.5" /> CSV
          </button>
        )}
        <button
          type="button"
          onClick={() => window.dispatchEvent(new Event("subsense:add"))}
          className="btn-primary px-4 py-2 text-xs"
        >
          <Plus className="h-3.5 w-3.5" /> Add
        </button>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  hint,
  icon,
  accent,
}: {
  label: string;
  value: string;
  hint: string;
  icon: React.ReactNode;
  accent: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3 }}
      className="card relative overflow-hidden p-4 sm:p-5"
    >
      <div className={cn("pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br blur-2xl", accent)} />
      <div className="relative flex items-center justify-between">
        <p className="text-[10px] font-semibold uppercase tracking-[0.1em] faint sm:text-[11px] sm:tracking-[0.14em]">{label}</p>
        <span className="hidden h-8 w-8 place-items-center rounded-xl bg-white/[0.06] text-[var(--muted)] sm:grid">{icon}</span>
      </div>
      <p className="relative mt-2 text-xl font-black tracking-tight sm:text-[1.65rem]">
        <CountUp value={parseFloat(value.replace(/[^\d.-]/g, "")) || 0} format={n => formatLike(value, n)} />
      </p>
      <p className="relative mt-0.5 truncate text-[11px] faint">{hint}</p>
    </motion.div>
  );
}

/** Keeps the original currency prefix/suffix while animating the number. */
function formatLike(original: string, n: number): string {
  const match = original.match(/^([^\d]*)([\d,.]+)(.*)$/);
  if (!match) return original;
  const [, prefix, num, suffix] = match;
  const decimals = num.includes(".") ? Math.min(2, num.split(".")[1].length) : 0;
  const formatted = new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(n);
  return `${prefix}${formatted}${suffix}`;
}
