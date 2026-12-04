import type {
  BillingCycle,
  Category,
  CurrencyCode,
  Subscription,
} from "./types.js";

export const CATEGORIES: { id: Category; label: string; emoji: string; color: string }[] = [
  { id: "gaming", label: "Gaming", emoji: "🎮", color: "#818CF8" },
  { id: "streaming", label: "Streaming", emoji: "📺", color: "#F472B6" },
  { id: "music", label: "Music", emoji: "🎧", color: "#34D399" },
  { id: "productivity", label: "Productivity", emoji: "⚡", color: "#FBBF24" },
  { id: "education", label: "Education", emoji: "🎓", color: "#38BDF8" },
  { id: "other", label: "Other", emoji: "✨", color: "#A78BFA" },
];

export const CURRENCIES: Record<CurrencyCode, { symbol: string; label: string; perInr: number }> = {
  INR: { symbol: "₹", label: "Indian Rupee", perInr: 1 },
  USD: { symbol: "$", label: "US Dollar", perInr: 1 / 83 },
  EUR: { symbol: "€", label: "Euro", perInr: 1 / 90 },
  GBP: { symbol: "£", label: "British Pound", perInr: 1 / 105 },
  AED: { symbol: "AED ", label: "UAE Dirham", perInr: 1 / 22.6 },
};

export const CYCLES: { id: BillingCycle; label: string; perMonth: number }[] = [
  { id: "monthly", label: "Monthly", perMonth: 1 },
  { id: "yearly", label: "Yearly", perMonth: 1 / 12 },
  { id: "weekly", label: "Weekly", perMonth: 52 / 12 },
];

export function monthlyInr(price: number, cycle: BillingCycle): number {
  const factor = CYCLES.find(c => c.id === cycle)?.perMonth ?? 1;
  return Math.round(price * factor);
}

export function yearlyInr(price: number, cycle: BillingCycle): number {
  return Math.round(monthlyInr(price, cycle) * 12);
}

export interface Preset {
  name: string;
  emoji: string;
  category: Category;
  /** Typical Indian price per cycle, in INR. Editable. */
  price: number;
  cycle: BillingCycle;
  color: string;
}

export const PRESETS: Preset[] = [
  { name: "Xbox Game Pass Ultimate", emoji: "🎮", category: "gaming", price: 549, cycle: "monthly", color: "#22C55E" },
  { name: "PlayStation Plus Deluxe", emoji: "🕹️", category: "gaming", price: 849, cycle: "monthly", color: "#3B82F6" },
  { name: "Nintendo Switch Online", emoji: "🍄", category: "gaming", price: 1250, cycle: "yearly", color: "#EF4444" },
  { name: "Netflix Standard", emoji: "🍿", category: "streaming", price: 649, cycle: "monthly", color: "#E50914" },
  { name: "Prime Video", emoji: "📺", category: "streaming", price: 299, cycle: "monthly", color: "#00A8E1" },
  { name: "Spotify Premium", emoji: "🎧", category: "music", price: 119, cycle: "monthly", color: "#1DB954" },
  { name: "YouTube Premium", emoji: "▶️", category: "streaming", price: 149, cycle: "monthly", color: "#FF0000" },
  { name: "ChatGPT Plus", emoji: "🤖", category: "productivity", price: 1999, cycle: "monthly", color: "#10A37F" },
  { name: "Canva Pro", emoji: "🎨", category: "productivity", price: 500, cycle: "monthly", color: "#00C4CC" },
  { name: "Adobe Creative Cloud", emoji: "🖌️", category: "productivity", price: 1675, cycle: "monthly", color: "#FF61F6" },
  { name: "Coursera Plus", emoji: "🎓", category: "education", price: 3999, cycle: "monthly", color: "#0056D2" },
  { name: "Notion Plus", emoji: "🗒️", category: "productivity", price: 830, cycle: "monthly", color: "#E5E7EB" },
];

export function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function daysFromNow(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return isoDate(d);
}

/** Realistic sample subscriptions used by "Load demo data". */
export function demoSubscriptions(): Subscription[] {
  return [
    {
      id: "demo-xbox",
      name: "Xbox Game Pass Ultimate",
      emoji: "🎮",
      category: "gaming",
      price: 549,
      cycle: "monthly",
      nextRenewal: daysFromNow(3),
      startedAt: daysFromNow(-210),
      status: "active",
      color: "#22C55E",
    },
    {
      id: "demo-psplus",
      name: "PlayStation Plus Deluxe",
      emoji: "🕹️",
      category: "gaming",
      price: 849,
      cycle: "monthly",
      nextRenewal: daysFromNow(11),
      startedAt: daysFromNow(-140),
      status: "active",
      color: "#3B82F6",
    },
    {
      id: "demo-netflix",
      name: "Netflix Standard",
      emoji: "🍿",
      category: "streaming",
      price: 649,
      cycle: "monthly",
      nextRenewal: daysFromNow(6),
      startedAt: daysFromNow(-420),
      status: "active",
      color: "#E50914",
    },
    {
      id: "demo-prime",
      name: "Prime Video",
      emoji: "📺",
      category: "streaming",
      price: 299,
      cycle: "monthly",
      nextRenewal: daysFromNow(18),
      startedAt: daysFromNow(-300),
      status: "active",
      color: "#00A8E1",
    },
    {
      id: "demo-spotify",
      name: "Spotify Premium",
      emoji: "🎧",
      category: "music",
      price: 119,
      cycle: "monthly",
      nextRenewal: daysFromNow(9),
      startedAt: daysFromNow(-500),
      status: "active",
      color: "#1DB954",
    },
    {
      id: "demo-yt",
      name: "YouTube Premium",
      emoji: "▶️",
      category: "streaming",
      price: 149,
      cycle: "monthly",
      nextRenewal: daysFromNow(1),
      startedAt: daysFromNow(-260),
      status: "active",
      color: "#FF0000",
    },
    {
      id: "demo-chatgpt",
      name: "ChatGPT Plus",
      emoji: "🤖",
      category: "productivity",
      price: 1999,
      cycle: "monthly",
      nextRenewal: daysFromNow(14),
      startedAt: daysFromNow(-90),
      status: "active",
      color: "#10A37F",
    },
    {
      id: "demo-canva",
      name: "Canva Pro",
      emoji: "🎨",
      category: "productivity",
      price: 500,
      cycle: "monthly",
      nextRenewal: daysFromNow(22),
      startedAt: daysFromNow(-60),
      status: "trial",
      trialEndsAt: daysFromNow(2),
      color: "#00C4CC",
    },
    {
      id: "demo-nso",
      name: "Nintendo Switch Online",
      emoji: "🍄",
      category: "gaming",
      price: 1250,
      cycle: "yearly",
      nextRenewal: daysFromNow(75),
      startedAt: daysFromNow(-290),
      status: "active",
      color: "#EF4444",
    },
    {
      id: "demo-coursera",
      name: "Coursera Plus",
      emoji: "🎓",
      category: "education",
      price: 3999,
      cycle: "monthly",
      nextRenewal: daysFromNow(25),
      startedAt: daysFromNow(-30),
      status: "paused",
      color: "#0056D2",
    },
  ];
}

export const SUGGESTED_QUESTIONS = [
  "Which subscription should I cancel first?",
  "Am I overspending on gaming?",
  "Which yearly plans would save me money?",
  "How can I cut my monthly spend by 30%?",
];
