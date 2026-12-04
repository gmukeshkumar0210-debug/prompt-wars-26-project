import type { AnalysisResult, ChatMessage, CurrencyCode, Subscription } from "@shared/types";

async function post<T>(path: string, body: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("You seem to be offline. Check your connection and try again.");
  }
  const data = (await res.json().catch(() => ({}))) as { error?: string };
  if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
  return data as T;
}

export function analyseSubscriptions(
  subscriptions: Subscription[],
  budget: number,
  currency: CurrencyCode
): Promise<AnalysisResult> {
  return post<AnalysisResult>("/api/analyse", { subscriptions, budget, currency });
}

export function askAdvisor(
  subscriptions: Subscription[],
  budget: number,
  currency: CurrencyCode,
  messages: Pick<ChatMessage, "role" | "content">[]
): Promise<{ reply: string }> {
  return post<{ reply: string }>("/api/chat", {
    subscriptions,
    budget,
    currency,
    messages: messages.map(m => ({ role: m.role, content: m.content })),
  });
}
