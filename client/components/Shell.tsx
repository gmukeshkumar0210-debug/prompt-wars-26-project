import { CURRENCIES } from "@shared/data";
import type { CurrencyCode } from "@shared/types";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  CalendarDays,
  Check,
  CreditCard,
  LayoutDashboard,
  Layers3,
  Moon,
  Plus,
  RotateCcw,
  Sparkles,
  Sun,
  Wallet,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useLocation, Link } from "wouter";
import { useStore } from "@/lib/store";
import { toast } from "@/lib/toast";
import {
  activeMonthly,
  cn,
  daysUntil,
  fmtDay,
  money,
  trialAlerts,
  upcomingRenewals,
} from "@/lib/utils";
import { Logo, LogoMark } from "./Logo";
import { Modal } from "./Modal";
import { SubFormModal } from "./SubFormModal";

const NAV = [
  { href: "/app", label: "Dashboard", icon: LayoutDashboard },
  { href: "/app/subscriptions", label: "Subscriptions", short: "Subs", icon: Layers3 },
  { href: "/app/advisor", label: "AI Advisor", short: "Advisor", icon: Sparkles },
  { href: "/app/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/app/budget", label: "Budget", icon: Wallet },
];

export function Shell({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { subscriptions, budget, currency, setCurrency, theme, toggleTheme, reset } = useStore();
  const [addOpen, setAddOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);

  const monthly = activeMonthly(subscriptions);
  const pct = budget > 0 ? Math.min(100, Math.round((monthly / budget) * 100)) : 0;
  const renewals = upcomingRenewals(subscriptions, 6).filter(s => daysUntil(s.nextRenewal) <= 7);
  const trials = trialAlerts(subscriptions);
  const alertCount = renewals.length + trials.length;

  useEffect(() => {
    const open = () => setAddOpen(true);
    window.addEventListener("subsense:add", open);
    return () => window.removeEventListener("subsense:add", open);
  }, []);

  useEffect(() => {
    if (!bellOpen) return;
    const onClick = (e: MouseEvent) => {
      if (!(e.target as Element).closest?.("[data-bell]")) setBellOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [bellOpen]);

  useEffect(() => setBellOpen(false), [location]);

  const active = useMemo(
    () => NAV.find(item => (item.href === "/app" ? location === "/app" : location.startsWith(item.href)))?.href,
    [location]
  );

  return (
    <div className="min-h-dvh">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[272px] flex-col p-4 lg:flex">
        <div className="glass flex h-full flex-col rounded-[1.8rem] p-5">
          <Link href="/" className="mb-8 block px-1">
            <Logo />
          </Link>

          <nav className="space-y-1.5">
            {NAV.map(item => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn("nav-link", active === item.href && "active")}
                >
                  <Icon className="h-[18px] w-[18px]" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <button type="button" onClick={() => setAddOpen(true)} className="btn-primary mt-5 w-full">
            <Plus className="h-4 w-4" /> Add subscription
          </button>

          <div className="mt-3 space-y-1.5">
            <Link href="/pricing" className={cn("nav-link", location === "/pricing" && "active")}>
              <CreditCard className="h-[18px] w-[18px]" /> Plans & pricing
            </Link>
          </div>

          <div className="mt-auto space-y-4 pt-6">
            <div className="rounded-2xl border border-[var(--border)] bg-white/[0.03] p-4">
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.14em] faint">
                <span>Monthly spend</span>
                <span>{pct}%</span>
              </div>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="text-xl font-bold tracking-tight">{money(monthly, currency)}</span>
                <span className="text-xs faint">of {money(budget, currency)}</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  className={cn(
                    "h-full rounded-full",
                    pct >= 90
                      ? "bg-rose-400"
                      : pct >= 75
                        ? "bg-amber-400"
                        : "bg-gradient-to-r from-indigo-400 to-pink-400"
                  )}
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <label className="flex flex-1 items-center gap-2 rounded-xl border border-[var(--border)] bg-white/[0.03] px-2.5 py-1.5">
                <span className="text-[10px] font-semibold uppercase tracking-widest faint">Cur</span>
                <select
                  value={currency}
                  onChange={e => setCurrency(e.target.value as CurrencyCode)}
                  className="w-full bg-transparent text-xs font-semibold outline-none"
                  aria-label="Display currency"
                >
                  {(Object.keys(CURRENCIES) as CurrencyCode[]).map(code => (
                    <option key={code} value={code}>
                      {code}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                onClick={toggleTheme}
                className="grid h-9 w-9 place-items-center rounded-xl border border-[var(--border)] bg-white/[0.03] text-[var(--muted)] transition hover:text-[var(--text)]"
                aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              >
                {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={() => setResetOpen(true)}
                className="grid h-9 w-9 place-items-center rounded-xl border border-[var(--border)] bg-white/[0.03] text-[var(--muted)] transition hover:text-rose-300"
                aria-label="Reset all data"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile header */}
      <header className="mobile-header sticky top-0 z-40 px-3 pb-2 pt-3 lg:hidden">
        <div className="glass-solid flex items-center justify-between rounded-2xl px-3.5 py-2.5">
          <Link href="/" className="flex items-center gap-2">
            <LogoMark className="h-8 w-8" />
            <span className="text-[1.05rem] font-extrabold tracking-tight">
              Sub<span className="gradient-text">Sense</span>
            </span>
          </Link>
          <div className="flex items-center gap-1.5">
            <select
              value={currency}
              onChange={e => setCurrency(e.target.value as CurrencyCode)}
              className="rounded-lg border border-[var(--border)] bg-white/[0.04] px-1.5 py-1.5 text-[11px] font-bold outline-none"
              aria-label="Display currency"
            >
              {(Object.keys(CURRENCIES) as CurrencyCode[]).map(code => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>
            <div className="relative" data-bell>
              <button
                type="button"
                onClick={() => setBellOpen(v => !v)}
                className="relative grid h-9 w-9 place-items-center rounded-xl border border-[var(--border)] bg-white/[0.04]"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {alertCount > 0 && (
                  <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-pink-500 px-1 text-[9px] font-bold text-white">
                    {alertCount}
                  </span>
                )}
              </button>
              <NotificationPanel open={bellOpen} onClose={() => setBellOpen(false)} />
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              className="grid h-9 w-9 place-items-center rounded-xl border border-[var(--border)] bg-white/[0.04]"
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      <main className="px-4 pb-28 pt-5 sm:px-6 lg:pb-10 lg:pl-[304px] lg:pr-8 lg:pt-8">
        <div className="mx-auto w-full max-w-6xl">
        <div className="mb-4 hidden items-center justify-between lg:flex">
          <div />
          <div className="relative flex items-center gap-2" data-bell>
            <button
              type="button"
              onClick={() => setBellOpen(v => !v)}
              className="relative grid h-10 w-10 place-items-center rounded-xl border border-[var(--border)] bg-white/[0.03] text-[var(--muted)] transition hover:text-[var(--text)]"
              aria-label="Notifications"
            >
              <Bell className="h-[18px] w-[18px]" />
              {alertCount > 0 && (
                <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-pink-500 px-1 text-[9px] font-bold text-white">
                  {alertCount}
                </span>
              )}
            </button>
            <NotificationPanel open={bellOpen} onClose={() => setBellOpen(false)} />
          </div>
        </div>
        {children}
        </div>
      </main>

      {/* Mobile bottom tabs */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 h-28 bg-gradient-to-t from-[var(--bg)] via-[var(--bg)]/90 to-transparent lg:hidden" />
      <nav className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[calc(0.6rem+env(safe-area-inset-bottom))] lg:hidden">
        <div className="glass-solid flex items-center justify-between rounded-[1.4rem] px-2 py-2">
          {NAV.map(item => {
            const Icon = item.icon;
            const isActive = active === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative flex flex-1 flex-col items-center gap-1 rounded-xl py-1.5 text-[10px] font-semibold transition",
                  isActive ? "text-[var(--text)]" : "text-[var(--faint)]"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="tab-pill"
                    className="absolute inset-0 rounded-xl bg-gradient-to-br from-indigo-500/25 to-pink-500/20 ring-1 ring-indigo-400/25"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                <Icon className="relative h-[18px] w-[18px]" />
                <span className="relative">{item.short ?? item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <SubFormModal open={addOpen} onClose={() => setAddOpen(false)} editing={null} />

      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset everything?"
        subtitle="This clears your subscriptions, budget, chat history and AI results from this device."
      >
        <div className="flex gap-3">
          <button
            type="button"
            className="btn flex-1 bg-rose-500/90 text-white hover:bg-rose-500"
            onClick={() => {
              reset();
              setResetOpen(false);
              toast("All local data cleared", "info");
            }}
          >
            Yes, reset my data
          </button>
          <button type="button" className="btn-ghost" onClick={() => setResetOpen(false)}>
            Keep my data
          </button>
        </div>
      </Modal>
    </div>
  );
}

function NotificationPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { subscriptions, currency, renewSubscription } = useStore();
  const renewals = upcomingRenewals(subscriptions, 8).filter(s => daysUntil(s.nextRenewal) <= 14);
  const trials = trialAlerts(subscriptions);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: 8, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 6, scale: 0.97 }}
          transition={{ duration: 0.18 }}
          className="glass-solid absolute right-0 top-12 z-50 w-[min(20rem,calc(100vw-2rem))] rounded-2xl p-4"
        >
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-bold">Notifications</p>
            <button type="button" onClick={onClose} className="p-1 faint hover:text-[var(--text)]" aria-label="Close notifications">
              <X className="h-4 w-4" />
            </button>
          </div>
          {trials.length > 0 && (
            <div className="mb-3 rounded-xl border border-amber-400/25 bg-amber-400/10 p-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">Trials ending</p>
              {trials.map(({ sub, days }) => (
                <p key={sub.id} className="mt-1 text-xs text-amber-100/90">
                  {sub.emoji} <span className="font-semibold">{sub.name}</span> ends{" "}
                  {days <= 0 ? "today" : `in ${days} day${days === 1 ? "" : "s"}`} — cancel if you don't want it.
                </p>
              ))}
            </div>
          )}
          {renewals.length === 0 ? (
            <p className="py-3 text-sm muted">No renewals in the next 14 days. Enjoy the quiet.</p>
          ) : (
            <div className="space-y-2">
              {renewals.map(sub => {
                const days = daysUntil(sub.nextRenewal);
                return (
                  <div key={sub.id} className="flex items-center justify-between gap-2 rounded-xl bg-white/[0.03] px-3 py-2">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold">
                        {sub.emoji} {sub.name}
                      </p>
                      <p className="text-[10px] faint">
                        {fmtDay(sub.nextRenewal)} · {money(sub.price, currency)}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[10px] font-bold",
                          days <= 2 ? "bg-rose-500/15 text-rose-300" : "bg-white/10 text-[var(--muted)]"
                        )}
                      >
                        {days <= 0 ? "Today" : `${days}d`}
                      </span>
                      <button
                        type="button"
                        title={`Mark ${sub.name} renewed`}
                        aria-label={`Mark ${sub.name} renewed`}
                        onClick={() => {
                          renewSubscription(sub.id);
                          toast(`${sub.name} marked renewed`, "success");
                        }}
                        className="grid h-6 w-6 place-items-center rounded-full border border-emerald-400/25 text-emerald-300 transition hover:bg-emerald-500/15"
                      >
                        <Check className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          <Link
            href="/app/calendar"
            onClick={onClose}
            className="mt-3 block rounded-xl bg-white/[0.05] py-2 text-center text-xs font-semibold text-[var(--muted)] transition hover:text-[var(--text)]"
          >
            Open renewal calendar
          </Link>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
