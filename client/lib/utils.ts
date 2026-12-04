import clsx, { type ClassValue } from "clsx";
import { CURRENCIES, monthlyInr } from "@shared/data";
import type { Category, CurrencyCode, Subscription } from "@shared/types";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function uid(prefix = "s") {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-3)}`;
}

export function toDisplay(inr: number, currency: CurrencyCode): number {
  return inr * CURRENCIES[currency].perInr;
}

export function fromDisplay(amount: number, currency: CurrencyCode): number {
  return amount / CURRENCIES[currency].perInr;
}

export function money(
  inr: number,
  currency: CurrencyCode,
  opts: { decimals?: boolean; compact?: boolean } = {}
): string {
  const value = toDisplay(inr, currency);
  const zeroDecimals = currency === "INR" || currency === "AED";
  const decimals = opts.decimals ?? !zeroDecimals;
  const formatted = new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: decimals ? 2 : 0,
    maximumFractionDigits: decimals ? 2 : 0,
    notation: opts.compact && Math.abs(value) >= 100000 ? "compact" : "standard",
  }).format(value);
  return `${CURRENCIES[currency].symbol}${formatted}`;
}

export function parseDay(iso: string): Date {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function isoDay(d: Date): string {
  const y = d.getFullYear();
  const m = `${d.getMonth() + 1}`.padStart(2, "0");
  const day = `${d.getDate()}`.padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function addDays(date: Date, days: number): Date {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

export function startOfToday(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

export function daysUntil(iso: string): number {
  const target = parseDay(iso);
  return Math.round((target.getTime() - startOfToday().getTime()) / 86_400_000);
}

export function fmtDay(iso: string): string {
  return parseDay(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export function fmtDayLong(iso: string): string {
  return parseDay(iso).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
}

export function countdownLabel(days: number): string {
  if (days < 0) return `${Math.abs(days)}d overdue`;
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  return `in ${days} days`;
}

export function nextCycleDate(iso: string, cycle: Subscription["cycle"]): string {
  const d = parseDay(iso);
  if (cycle === "weekly") d.setDate(d.getDate() + 7);
  else if (cycle === "yearly") d.setFullYear(d.getFullYear() + 1);
  else d.setMonth(d.getMonth() + 1);
  return isoDay(d);
}

export function monthlyCost(sub: Subscription): number {
  return monthlyInr(sub.price, sub.cycle);
}

export function activeMonthly(subs: Subscription[]): number {
  return subs.filter(s => s.status !== "paused").reduce((sum, s) => sum + monthlyCost(s), 0);
}

export function yearlyCost(sub: Subscription): number {
  return Math.round(monthlyCost(sub) * 12);
}

export function categoryMeta(category: Category) {
  return (
    {
      gaming: { label: "Gaming", emoji: "🎮", color: "#818CF8" },
      streaming: { label: "Streaming", emoji: "📺", color: "#F472B6" },
      music: { label: "Music", emoji: "🎧", color: "#34D399" },
      productivity: { label: "Productivity", emoji: "⚡", color: "#FBBF24" },
      education: { label: "Education", emoji: "🎓", color: "#38BDF8" },
      other: { label: "Other", emoji: "✨", color: "#A78BFA" },
    } as const
  )[category];
}

export function spendByCategory(subs: Subscription[]) {
  const totals = new Map<Category, number>();
  for (const s of subs) {
    if (s.status === "paused") continue;
    totals.set(s.category, (totals.get(s.category) ?? 0) + monthlyCost(s));
  }
  return [...totals.entries()]
    .map(([category, value]) => ({ category, value, ...categoryMeta(category) }))
    .sort((a, b) => b.value - a.value);
}

/** Spend per month for the last 6 months, based on when each subscription started. */
export function monthlyHistory(subs: Subscription[]) {
  const out: { label: string; month: string; spend: number }[] = [];
  const now = new Date();
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const end = new Date(d.getFullYear(), d.getMonth() + 1, 0);
    const spend = subs
      .filter(s => s.status !== "paused")
      .filter(s => parseDay(s.startedAt || "1970-01-01") <= end)
      .reduce((sum, s) => sum + monthlyCost(s), 0);
    out.push({
      label: d.toLocaleDateString("en-IN", { month: "short" }),
      month: `${d.getFullYear()}-${`${d.getMonth() + 1}`.padStart(2, "0")}`,
      spend,
    });
  }
  return out;
}

export function upcomingRenewals(subs: Subscription[], limit = 3) {
  return subs
    .filter(s => s.status !== "paused")
    .slice()
    .sort((a, b) => daysUntil(a.nextRenewal) - daysUntil(b.nextRenewal))
    .slice(0, limit);
}

export function trialAlerts(subs: Subscription[]) {
  return subs
    .filter(s => s.status === "trial" && s.trialEndsAt)
    .map(s => ({ sub: s, days: daysUntil(s.trialEndsAt as string) }))
    .filter(x => x.days <= 2)
    .sort((a, b) => a.days - b.days);
}

export function nextRenewalDateFor(sub: Subscription): Date {
  return parseDay(sub.nextRenewal);
}

export function downloadCsv(filename: string, rows: (string | number)[][]) {
  const csv = rows
    .map(row =>
      row
        .map(cell => {
          const value = String(cell ?? "");
          return /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
        })
        .join(",")
    )
    .join("\n");
  const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
