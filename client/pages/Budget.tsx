import { motion } from "framer-motion";
import {
  ArrowRight,
  CalendarDays,
  Download,
  PiggyBank,
  Sparkles,
  TrendingDown,
  Upload,
  Wallet,
} from "lucide-react";
import { useRef, useState } from "react";
import { Link } from "wouter";
import { CountUp } from "@/components/CountUp";
import { EmptyState } from "@/components/Feedback";
import { useStore } from "@/lib/store";
import { toast } from "@/lib/toast";
import { activeMonthly, categoryMeta, cn, downloadCsv, money, monthlyCost, spendByCategory } from "@/lib/utils";

const PRESETS = [1000, 2500, 5000, 10000];

export function Budget() {
  const { subscriptions, budget, setBudget, currency, decisions, analysis, importData } = useStore();
  const [draft, setDraft] = useState(String(budget || ""));
  const [saved, setSaved] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const monthly = activeMonthly(subscriptions);
  const pct = budget > 0 ? Math.round((monthly / budget) * 100) : 0;
  const remaining = budget - monthly;
  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const daysLeft = Math.max(1, daysInMonth - now.getDate() + 1);
  const safePerWeek = Math.max(0, remaining) / (daysLeft / 7);
  const dailyAvg = monthly / 30;
  const byCategory = spendByCategory(subscriptions);
  const top = [...subscriptions]
    .filter(s => s.status !== "paused")
    .sort((a, b) => monthlyCost(b) - monthlyCost(a))
    .slice(0, 3);
  const over = budget > 0 && monthly > budget;

  const save = () => {
    const n = Number(draft);
    if (!Number.isFinite(n) || n < 0) return;
    setBudget(n);
    setSaved(true);
    toast(`Budget set to ${money(n, currency)}`, "success");
    setTimeout(() => setSaved(false), 1800);
  };

  const exportBackup = () => {
    const payload = {
      app: "SubSense",
      version: 1,
      exportedAt: new Date().toISOString(),
      subscriptions,
      budget,
      currency,
      decisions,
      analysis,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `subsense-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast("Backup downloaded", "success");
  };

  const importBackup = async (file: File) => {
    try {
      const parsed = JSON.parse(await file.text());
      if (importData(parsed)) {
        toast(`Restored ${parsed.subscriptions.length} subscriptions`, "success");
      } else {
        toast("That file doesn't look like a SubSense backup", "warning");
      }
    } catch {
      toast("Couldn't read that file — is it valid JSON?", "warning");
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] faint">Stay in control</p>
        <h1 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">Monthly budget</h1>
        <p className="mt-1 text-sm muted">Set a limit you're happy with. SubSense warns you before you cross it.</p>
      </div>

      {subscriptions.length === 0 ? (
        <EmptyState
          icon={<Wallet className="h-7 w-7" />}
          title="No spending to budget yet"
          body="Add a subscription or load the demo, then set a monthly limit to keep your renewals in check."
          action={
            <Link href="/app/subscriptions" className="btn-primary">
              Add subscriptions
            </Link>
          }
        />
      ) : (
        <>
          <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card hero-wash p-6 sm:p-8">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] faint">Spending this month</p>
                <p className="mt-1 text-4xl font-black tracking-tight">
                  <CountUp value={monthly} format={n => money(n, currency)} />
                </p>
                <p className="mt-1 text-sm muted">
                  {budget > 0 ? (
                    <>
                      of <span className="font-semibold text-[var(--text)]">{money(budget, currency)}</span> budget ·{" "}
                      {over ? `${money(-remaining, currency)} over` : `${money(remaining, currency)} left`}
                    </>
                  ) : (
                    "Set a monthly budget to see how much room you have."
                  )}
                </p>
              </div>
              <div className="flex items-end gap-2">
                <label className="block">
                  <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-widest faint">Monthly limit</span>
                  <div className="relative">
                    <input
                      value={draft}
                      onChange={e => setDraft(e.target.value.replace(/[^\d]/g, ""))}
                      inputMode="numeric"
                      className="field w-40 pr-14 text-lg font-bold"
                      placeholder="0"
                      aria-label="Monthly budget amount"
                    />
                    <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs faint">{currency}</span>
                  </div>
                </label>
                <button type="button" onClick={save} className="btn-primary h-[46px] px-5 text-xs">
                  {saved ? "Saved" : "Save"}
                </button>
              </div>
            </div>

            <div className="mt-6">
              <div className="mb-2 flex items-center justify-between text-[11px] font-semibold">
                <span className={cn(pct >= 90 ? "text-rose-300" : pct >= 75 ? "text-amber-300" : "text-emerald-300")}>
                  {budget > 0 ? `${pct}% of budget used` : "No budget set"}
                </span>
                <span className="faint">
                  {budget > 0 && pct >= 100 ? "Over the limit" : pct >= 75 ? "Getting close" : "Comfortable"}
                </span>
              </div>
              <div className="relative h-4 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(100, pct)}%` }}
                  transition={{ duration: 0.9, ease: "easeOut" }}
                  className={cn(
                    "h-full rounded-full",
                    pct >= 90
                      ? "bg-gradient-to-r from-rose-500 to-red-400"
                      : pct >= 75
                        ? "bg-gradient-to-r from-amber-400 to-orange-400"
                        : "bg-gradient-to-r from-indigo-400 via-violet-400 to-pink-400"
                  )}
                />
                {[75, 90].map(mark => (
                  <span key={mark} className="absolute top-0 h-full w-px bg-white/30" style={{ left: `${mark}%` }} />
                ))}
              </div>
              <div className="mt-2 flex justify-between text-[10px] faint">
                <span>₹0</span>
                <span>75% warning</span>
                <span>{money(budget, currency)}</span>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {PRESETS.map(preset => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setDraft(String(preset));
                    setBudget(preset);
                  }}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-[11px] font-semibold transition",
                    budget === preset
                      ? "border-indigo-400/50 bg-indigo-500/15 text-[var(--text)]"
                      : "border-[var(--border)] bg-white/[0.03] text-[var(--muted)] hover:bg-white/[0.07]"
                  )}
                >
                  {money(preset, currency)}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  const suggested = Math.max(500, Math.ceil(monthly / 500) * 500);
                  setDraft(String(suggested));
                  setBudget(suggested);
                }}
                className="rounded-full border border-pink-400/30 bg-pink-500/10 px-3 py-1.5 text-[11px] font-semibold text-pink-200"
              >
                <Sparkles className="mr-1 inline h-3 w-3" /> Suggest from my spend
              </button>
            </div>
          </motion.section>

          <div className="grid grid-cols-3 gap-3">
            {[
              {
                icon: <Wallet className="h-3.5 w-3.5" />,
                label: "Safe to spend / week",
                value: budget > 0 ? money(Math.max(0, safePerWeek), currency) : "—",
                hint: budget > 0 ? (remaining <= 0 ? "No room left this month" : "To land exactly on budget") : "Set a budget first",
              },
              {
                icon: <CalendarDays className="h-3.5 w-3.5" />,
                label: "Days left this month",
                value: String(daysLeft),
                hint: `${money(dailyAvg, currency)} average daily spend`,
              },
              {
                icon: <PiggyBank className="h-3.5 w-3.5" />,
                label: "Yearly commitment",
                value: money(monthly * 12, currency),
                hint: "At your current subscriptions",
              },
            ].map(item => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="card p-3 sm:p-4"
              >
                <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] faint">
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </p>
                <p className="mt-1.5 truncate text-lg font-black tracking-tight sm:text-xl">{item.value}</p>
                <p className="mt-0.5 hidden truncate text-[11px] faint sm:block">{item.hint}</p>
              </motion.div>
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card">
              <h2 className="font-bold">Where it goes</h2>
              <p className="text-xs faint">Monthly equivalent by category</p>
              <div className="mt-4 space-y-3">
                {byCategory.map(item => {
                  const share = monthly > 0 ? Math.round((item.value / monthly) * 100) : 0;
                  return (
                    <div key={item.category}>
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="font-medium">
                          {categoryMeta(item.category).emoji} {item.label}
                        </span>
                        <span className="font-semibold">
                          {money(item.value, currency)} <span className="font-normal faint">· {share}%</span>
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${share}%` }}
                          transition={{ duration: 0.7 }}
                          className="h-full rounded-full"
                          style={{ background: item.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.section>

            <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="card">
              <h2 className="font-bold">What's eating the budget</h2>
              <p className="text-xs faint">Your three most expensive services</p>
              <div className="mt-4 space-y-2.5">
                {top.map((sub, i) => (
                  <div key={sub.id} className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-white/[0.03] px-3 py-2.5">
                    <span className="text-xs font-black faint">#{i + 1}</span>
                    <span className="text-lg">{sub.emoji}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{sub.name}</p>
                      <p className="text-[10px] faint">{sub.cycle} billing · {money(sub.price, currency)} per charge</p>
                    </div>
                    <span className="text-sm font-bold">{money(monthlyCost(sub), currency)}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 rounded-xl bg-white/[0.03] p-3 text-xs muted">
                <p className="flex items-center gap-1.5 font-semibold text-[var(--text)]">
                  <PiggyBank className="h-3.5 w-3.5" /> Yearly view
                </p>
                <p className="mt-1 flex items-center gap-1">
                  <TrendingDown className="h-3.5 w-3.5 text-emerald-400" />
                  You'll spend about {money(monthly * 12, currency)} over 12 months at this rate.
                </p>
              </div>
            </motion.section>
          </div>

          {over && (
            <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-rose-400/30 bg-rose-500/[0.08] p-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-bold text-rose-200">You're {money(-remaining, currency)} over budget.</p>
                <p className="text-xs text-rose-100/70">Penny can suggest what to cut first.</p>
              </div>
              <Link href="/app/advisor" className="btn-ghost border-rose-400/30 text-xs text-rose-200">
                Open AI advisor <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}

          <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-bold">Your data</h2>
                <p className="text-xs faint">
                  Everything lives in this browser. Back it up before clearing site data or switching devices.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={exportBackup} className="btn-ghost px-3 py-1.5 text-xs">
                  <Download className="h-3.5 w-3.5" /> Backup JSON
                </button>
                <button type="button" onClick={() => fileRef.current?.click()} className="btn-ghost px-3 py-1.5 text-xs">
                  <Upload className="h-3.5 w-3.5" /> Restore
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadCsv("subsense-subscriptions.csv", [
                      ["Name", "Category", "Price", "Cycle", "Next renewal", "Status"],
                      ...subscriptions.map(s => [s.name, s.category, s.price, s.cycle, s.nextRenewal, s.status]),
                    ])
                  }
                  className="btn-ghost px-3 py-1.5 text-xs"
                >
                  <Download className="h-3.5 w-3.5" /> CSV
                </button>
              </div>
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={e => {
                const file = e.target.files?.[0];
                if (file) void importBackup(file);
                e.target.value = "";
              }}
            />
          </motion.section>
        </>
      )}
    </div>
  );
}
