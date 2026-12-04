import type { Subscription } from "@shared/types";
import { AnimatePresence, motion } from "framer-motion";
import { BellRing, ChevronLeft, ChevronRight, Clock } from "lucide-react";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/Feedback";
import { useStore } from "@/lib/store";
import {
  categoryMeta,
  cn,
  countdownLabel,
  daysUntil,
  fmtDayLong,
  isoDay,
  money,
  monthlyCost,
} from "@/lib/utils";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function CalendarPage() {
  const { subscriptions, currency } = useStore();
  const [offset, setOffset] = useState(0);
  const [selected, setSelected] = useState<string | null>(isoDay(new Date()));

  const base = new Date(new Date().getFullYear(), new Date().getMonth() + offset, 1);
  const monthLabel = base.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
  const today = isoDay(new Date());

  const byDate = useMemo(() => {
    const map = new Map<string, Subscription[]>();
    for (const s of subscriptions) {
      if (s.status === "paused") continue;
      const list = map.get(s.nextRenewal) ?? [];
      list.push(s);
      map.set(s.nextRenewal, list);
    }
    return map;
  }, [subscriptions]);

  const cells = useMemo(() => {
    const daysInMonth = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();
    const lead = (base.getDay() + 6) % 7;
    const out: (string | null)[] = Array.from({ length: lead }, () => null);
    for (let day = 1; day <= daysInMonth; day += 1) {
      out.push(isoDay(new Date(base.getFullYear(), base.getMonth(), day)));
    }
    while (out.length % 7 !== 0) out.push(null);
    return out;
  }, [base]);

  const monthSubs = subscriptions.filter(s => {
    if (s.status === "paused") return false;
    const d = s.nextRenewal;
    return d.startsWith(`${base.getFullYear()}-${`${base.getMonth() + 1}`.padStart(2, "0")}`);
  });
  const monthTotal = monthSubs.reduce((sum, s) => sum + s.price, 0);

  const upcoming = subscriptions
    .filter(s => s.status !== "paused")
    .map(s => ({ sub: s, days: daysUntil(s.nextRenewal) }))
    .filter(x => x.days >= 0 && x.days <= 30)
    .sort((a, b) => a.days - b.days);

  const trialList = subscriptions
    .filter(s => s.status === "trial" && s.trialEndsAt)
    .map(s => ({ sub: s, days: daysUntil(s.trialEndsAt as string) }))
    .filter(x => x.days <= 7)
    .sort((a, b) => a.days - b.days);

  const selectedSubs = selected ? byDate.get(selected) ?? [] : [];

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] faint">Never get surprised</p>
        <h1 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">Renewals & calendar</h1>
        <p className="mt-1 text-sm muted">Every charge date, plus warnings before trials end.</p>
      </div>

      {subscriptions.length === 0 ? (
        <EmptyState
          icon={<BellRing className="h-7 w-7" />}
          title="Your calendar is quiet"
          body="Add subscriptions and their renewal dates will appear here, with reminders before each charge."
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr]">
          <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="font-bold">{monthLabel}</h2>
                <p className="text-xs faint">
                  {monthSubs.length} renewal{monthSubs.length === 1 ? "" : "s"} · {money(monthTotal, currency)} due
                </p>
              </div>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => setOffset(o => o - 1)}
                  className="grid h-8 w-8 place-items-center rounded-lg border border-[var(--border)] hover:bg-white/10"
                  aria-label="Previous month"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setOffset(0)}
                  className="rounded-lg border border-[var(--border)] px-2.5 text-[11px] font-semibold hover:bg-white/10"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => setOffset(o => o + 1)}
                  className="grid h-8 w-8 place-items-center rounded-lg border border-[var(--border)] hover:bg-white/10"
                  aria-label="Next month"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center">
              {WEEKDAYS.map(day => (
                <span key={day} className="pb-1 text-[10px] font-bold uppercase tracking-wider faint">
                  {day}
                </span>
              ))}
              {cells.map((date, i) => {
                if (!date) return <span key={`blank-${i}`} />;
                const subs = byDate.get(date) ?? [];
                const isToday = date === today;
                const isSelected = date === selected;
                const total = subs.reduce((sum, s) => sum + s.price, 0);
                return (
                  <button
                    key={date}
                    type="button"
                    onClick={() => setSelected(date)}
                    className={cn(
                      "relative flex aspect-square flex-col items-center justify-center rounded-xl text-xs transition",
                      isSelected
                        ? "bg-gradient-to-br from-indigo-500/30 to-pink-500/20 ring-1 ring-indigo-400/50"
                        : "hover:bg-white/[0.06]",
                      isToday && !isSelected && "ring-1 ring-white/20"
                    )}
                  >
                    <span className={cn("font-semibold", isToday && "gradient-text")}>{Number(date.slice(-2))}</span>
                    {subs.length > 0 && (
                      <span className="mt-0.5 flex max-w-full gap-0.5 overflow-hidden">
                        {subs.slice(0, 3).map(s => (
                          <span
                            key={s.id}
                            className="h-1 w-1 rounded-full"
                            style={{ background: categoryMeta(s.category).color }}
                          />
                        ))}
                      </span>
                    )}
                    {subs.length > 0 && (
                      <span className="mt-0.5 hidden text-[8px] font-bold text-[var(--muted)] sm:block">
                        {money(total, currency)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex flex-wrap gap-3 border-t border-[var(--border)] pt-3 text-[10px] faint">
              {[...new Set(subscriptions.map(s => s.category))].map(cat => (
                <span key={cat} className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: categoryMeta(cat).color }} />
                  {categoryMeta(cat).label}
                </span>
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={selected ?? "none"}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mt-4 rounded-2xl border border-[var(--border)] bg-white/[0.03] p-4"
              >
                <p className="text-xs font-bold uppercase tracking-wider faint">
                  {selected ? fmtDayLong(selected) : "Pick a day"}
                </p>
                {selectedSubs.length === 0 ? (
                  <p className="mt-1 text-sm muted">No renewals on this day.</p>
                ) : (
                  <div className="mt-2 space-y-2">
                    {selectedSubs.map(s => (
                      <div key={s.id} className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2">
                          <span>{s.emoji}</span> {s.name}
                        </span>
                        <span className="font-semibold">
                          {money(s.price, currency)}
                          <span className="ml-1 text-[10px] font-normal faint">/{s.cycle}</span>
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </motion.section>

          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="card flex flex-col"
          >
            <div className="mb-3 flex items-center gap-2">
              <BellRing className="h-4 w-4 text-pink-300" />
              <h2 className="font-bold">Notification centre</h2>
            </div>

            {trialList.length > 0 && (
              <div className="mb-3 space-y-2">
                {trialList.map(({ sub, days }) => (
                  <div key={sub.id} className="rounded-xl border border-amber-400/30 bg-amber-400/[0.08] p-3">
                    <p className="text-xs font-bold text-amber-200">Trial ends {days <= 0 ? "today" : `in ${days} day${days === 1 ? "" : "s"}`}</p>
                    <p className="mt-0.5 text-xs text-amber-100/80">
                      {sub.emoji} {sub.name} will charge {money(sub.price, currency)} after {fmtDayLong(sub.trialEndsAt as string)}.
                    </p>
                  </div>
                ))}
              </div>
            )}

            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.16em] faint">Next 30 days</p>
            <div className="flex-1 space-y-2 overflow-y-auto">
              {upcoming.length === 0 && <p className="py-6 text-center text-sm muted">No renewals in the next 30 days.</p>}
              {upcoming.map(({ sub, days }) => (
                <div
                  key={sub.id}
                  className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-white/[0.03] px-3 py-2.5"
                >
                  <span className="grid h-9 w-9 place-items-center rounded-lg text-base" style={{ background: `${sub.color ?? "#818CF8"}1f` }}>
                    {sub.emoji}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold">{sub.name}</p>
                    <p className="text-[10px] faint">{fmtDayLong(sub.nextRenewal)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold">{money(sub.price, currency)}</p>
                    <p className={cn("text-[10px]", days <= 2 ? "font-bold text-rose-300" : "faint")}>{countdownLabel(days)}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-xl bg-white/[0.03] p-3 text-[11px] muted">
              <p className="flex items-center gap-1.5 font-semibold">
                <Clock className="h-3.5 w-3.5" /> Monthly commitment
              </p>
              <p className="mt-1">
                {money(Math.round(subscriptions.filter(s => s.status !== "paused").reduce((sum, s) => sum + monthlyCost(s), 0)), currency)} per month
                across {subscriptions.filter(s => s.status !== "paused").length} active services.
              </p>
            </div>
          </motion.section>
        </div>
      )}
    </div>
  );
}
