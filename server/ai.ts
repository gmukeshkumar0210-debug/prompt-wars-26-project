import { CURRENCIES, monthlyInr } from "../shared/data.js";
import type { AnalysisResult, CurrencyCode, SavingTip, Subscription } from "../shared/types.js";
import { askJson, askText, type ChatMsg } from "./llm.js";

const PERSONA = `You are "Penny", the AI savings advisor inside SubSense, an app that tracks game and app subscriptions.
You are sharp, friendly and practical. You only ever suggest — the user always decides.
Use the user's real subscription data (names, prices, cycles, renewal dates, status). Never invent subscriptions.
Prices are given in Indian rupees (INR); convert to the user's display currency when you mention amounts, and keep numbers realistic.
Keep language plain and short. Each tip must explain WHY in one or two sentences, using the actual data.`;

const CATEGORY_WORDS = ["gaming", "streaming", "music", "productivity", "education", "other"] as const;
const ACTIONS = ["cancel", "switch", "downgrade", "yearly", "keep"] as const;
const KINDS = ["unused", "overlap", "alternative", "bundle", "yearly", "trial", "budget"] as const;

export const ANALYSIS_SCHEMA = {
  name: "subscription_analysis",
  schema: {
    type: "object",
    additionalProperties: false,
    required: ["summary", "potentialMonthlySaving", "tips"],
    properties: {
      summary: { type: "string" },
      potentialMonthlySaving: { type: "number" },
      tips: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          required: ["id", "kind", "title", "detail", "subscriptionIds", "savingMonthly", "action"],
          properties: {
            id: { type: "string" },
            kind: { type: "string", enum: KINDS },
            title: { type: "string" },
            detail: { type: "string" },
            subscriptionIds: { type: "array", items: { type: "string" } },
            savingMonthly: { type: "number" },
            action: { type: "string", enum: ACTIONS },
          },
        },
      },
    },
  },
} as const;

function cleanSubs(input: unknown): Subscription[] {
  if (!Array.isArray(input)) return [];
  return input
    .filter((s): s is Subscription => !!s && typeof s === "object")
    .slice(0, 60)
    .map((s, i) => ({
      id: String(s.id ?? `sub-${i}`).slice(0, 60),
      name: String(s.name ?? "Subscription").slice(0, 80),
      emoji: String(s.emoji ?? "✨").slice(0, 8),
      category: (CATEGORY_WORDS as readonly string[]).includes(s.category) ? s.category : "other",
      price: Number.isFinite(Number(s.price)) ? Math.max(0, Number(s.price)) : 0,
      cycle: ["monthly", "yearly", "weekly"].includes(s.cycle) ? s.cycle : "monthly",
      nextRenewal: String(s.nextRenewal ?? "").slice(0, 10),
      startedAt: String(s.startedAt ?? "").slice(0, 10),
      status: ["active", "trial", "paused"].includes(s.status) ? s.status : "active",
      trialEndsAt: s.trialEndsAt ? String(s.trialEndsAt).slice(0, 10) : undefined,
      notes: s.notes ? String(s.notes).slice(0, 200) : undefined,
      color: s.color ? String(s.color).slice(0, 20) : undefined,
    })) as Subscription[];
}

function subLine(s: Subscription, currency: CurrencyCode): string {
  const rate = CURRENCIES[currency].perInr;
  const sym = CURRENCIES[currency].symbol;
  const perCycle = (s.price * rate).toFixed(2);
  return `- [${s.id}] ${s.name} (${s.category}) — ${sym}${perCycle} per ${s.cycle}, renews ${s.nextRenewal || "unknown"}, status ${s.status}${
    s.trialEndsAt ? `, trial ends ${s.trialEndsAt}` : ""
  }, started ${s.startedAt || "unknown"}${s.notes ? `, note: ${s.notes}` : ""}. Monthly equivalent ₹${monthlyInr(s.price, s.cycle)}.`;
}

function profileBlock(subs: Subscription[], budget: number, currency: CurrencyCode): string {
  const active = subs.filter(s => s.status !== "paused");
  const monthly = active.reduce((sum, s) => sum + monthlyInr(s.price, s.cycle), 0);
  const rate = CURRENCIES[currency].perInr;
  const sym = CURRENCIES[currency].symbol;
  return `TODAY: ${new Date().toISOString().slice(0, 10)}
DISPLAY CURRENCY: ${currency} (${sym}); monthly budget: ${budget > 0 ? `${sym}${(budget * rate).toFixed(0)}` : "not set"}.
CURRENT MONTHLY SPEND: ₹${monthly} (${sym}${(monthly * rate).toFixed(0)}).

SUBSCRIPTIONS (${subs.length}):
${subs.map(s => subLine(s, currency)).join("\n") || "- none"}`;
}

function clampText(value: unknown, max: number, fallback = ""): string {
  return typeof value === "string" && value.trim() ? value.trim().slice(0, max) : fallback;
}

export function normaliseAnalysis(raw: unknown, subs: Subscription[]): AnalysisResult {
  const data = (raw ?? {}) as Record<string, unknown>;
  const ids = new Set(subs.map(s => s.id));
  const tipsRaw = Array.isArray(data.tips) ? data.tips.slice(0, 6) : [];
  const tips: SavingTip[] = tipsRaw.map((t, i) => {
    const tip = (t ?? {}) as Record<string, unknown>;
    const saving = Number(tip.savingMonthly);
    const kind = (KINDS as readonly string[]).includes(String(tip.kind)) ? (tip.kind as SavingTip["kind"]) : "overlap";
    const action = (ACTIONS as readonly string[]).includes(String(tip.action))
      ? (tip.action as SavingTip["action"])
      : "keep";
    return {
      id: clampText(tip.id, 60, `tip-${i + 1}`),
      kind,
      title: clampText(tip.title, 90, "A way to save"),
      detail: clampText(tip.detail, 400, "Review this subscription to see if it still earns its place."),
      subscriptionIds: Array.isArray(tip.subscriptionIds)
        ? tip.subscriptionIds.map(String).filter(id => ids.has(id)).slice(0, 4)
        : [],
      savingMonthly: Number.isFinite(saving) ? Math.max(0, Math.round(saving)) : 0,
      action,
    };
  });
  const potential = Number(data.potentialMonthlySaving);
  return {
    summary: clampText(
      data.summary,
      500,
      "Here is a quick look at where your subscriptions could be trimmed."
    ),
    potentialMonthlySaving: Number.isFinite(potential)
      ? Math.max(0, Math.round(potential))
      : tips.reduce((sum, t) => sum + t.savingMonthly, 0),
    tips,
  };
}

export async function analyse(subsInput: unknown, budgetInput: unknown, currencyInput: unknown): Promise<AnalysisResult> {
  const subs = cleanSubs(subsInput);
  if (subs.length === 0) throw new Error("Add a few subscriptions first, then I can find savings.");
  const currency = (["INR", "USD", "EUR", "GBP", "AED"] as string[]).includes(String(currencyInput))
    ? (currencyInput as CurrencyCode)
    : "INR";
  const budget = Math.max(0, Number(budgetInput) || 0);

  const messages: ChatMsg[] = [
    { role: "system", content: PERSONA },
    {
      role: "user",
      content: `${profileBlock(subs, budget, currency)}

Analyse these subscriptions and return 3 to 6 savings tips. Look for:
1) subscriptions that look unused, forgotten, paused, or were started long ago with a high price;
2) overlapping services in the same category (e.g. two cloud gaming passes, three streaming services, YouTube Premium plus a music plan);
3) cheaper alternatives, student plans or bundles that would replace one or more subscriptions;
4) subscriptions where switching to yearly billing would clearly save money (state the yearly saving);
5) free trials ending soon, which will become charges if not cancelled;
6) whether the total exceeds the budget.

For every tip: give a short title, a specific one-or-two-sentence reason using the real numbers, the affected subscription ids exactly as given in brackets, an estimated monthly saving in INR (0 if it is only a warning), and an action from cancel/switch/downgrade/yearly/keep.
summary: two friendly sentences about their overall subscription habits and the biggest opportunity.
potentialMonthlySaving: the realistic total INR saved per month if they follow the actionable tips (do not double count).`,
    },
  ];
  const raw = await askJson<unknown>(messages, ANALYSIS_SCHEMA, 2600);
  return normaliseAnalysis(raw, subs);
}

export async function chat(
  subsInput: unknown,
  budgetInput: unknown,
  currencyInput: unknown,
  history: { role: "user" | "assistant"; content: string }[]
): Promise<string> {
  const subs = cleanSubs(subsInput);
  const currency = (["INR", "USD", "EUR", "GBP", "AED"] as string[]).includes(String(currencyInput))
    ? (currencyInput as CurrencyCode)
    : "INR";
  const budget = Math.max(0, Number(budgetInput) || 0);
  const turns = history
    .filter(m => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .slice(-8)
    .map(m => ({ role: m.role, content: m.content.slice(0, 1200) }) as ChatMsg);

  const messages: ChatMsg[] = [
    { role: "system", content: PERSONA },
    {
      role: "user",
      content: `${profileBlock(subs, budget, currency)}

You are answering questions in a chat. Be concise (max ~120 words), specific and encouraging. Mention exact subscriptions and amounts. If asked what to cancel, rank 1-2 clear candidates and say why. End with one small next step. Never cancel anything yourself.`,
    },
    ...turns,
  ];
  return askText(messages, 800);
}
