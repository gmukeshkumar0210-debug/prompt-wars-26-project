export type Category = "gaming" | "streaming" | "music" | "productivity" | "education" | "other";
export type BillingCycle = "monthly" | "yearly" | "weekly";
export type SubStatus = "active" | "trial" | "paused";
export type CurrencyCode = "INR" | "USD" | "EUR" | "GBP" | "AED";

export interface Subscription {
  id: string;
  name: string;
  emoji: string;
  category: Category;
  /** Price for one billing cycle, stored in INR (base currency). */
  price: number;
  cycle: BillingCycle;
  /** YYYY-MM-DD */
  nextRenewal: string;
  /** YYYY-MM-DD */
  startedAt: string;
  status: SubStatus;
  /** YYYY-MM-DD — only when status is "trial" */
  trialEndsAt?: string;
  notes?: string;
  color?: string;
}

export interface Budget {
  /** Monthly limit in INR. */
  amount: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  at: number;
}

export type TipAction = "cancel" | "switch" | "downgrade" | "yearly" | "keep";
export type TipKind = "unused" | "overlap" | "alternative" | "bundle" | "yearly" | "trial" | "budget";

export interface SavingTip {
  id: string;
  kind: TipKind;
  title: string;
  detail: string;
  /** Subscription names/ids this tip refers to. */
  subscriptionIds: string[];
  /** Estimated saving in INR per month (0 when not applicable). */
  savingMonthly: number;
  action: TipAction;
}

export interface AnalysisResult {
  summary: string;
  /** INR per month */
  potentialMonthlySaving: number;
  tips: SavingTip[];
}

export interface TipDecision {
  decision: "kept" | "cancelled";
  at: number;
}

export interface AppSettings {
  currency: CurrencyCode;
  theme: "dark" | "light";
}

export interface ProfileSnapshot {
  subscriptions: Subscription[];
  budget: number;
  currency: CurrencyCode;
}
