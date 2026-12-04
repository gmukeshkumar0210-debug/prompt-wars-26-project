import type { SavingTip, Subscription } from "@shared/types";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDownRight,
  Check,
  Eraser,
  Lightbulb,
  Loader2,
  Send,
  Sparkles,
  TrendingDown,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "wouter";
import { AiThinking, EmptyState, ErrorState } from "@/components/Feedback";
import { MarkdownText } from "@/components/MarkdownText";
import { Modal } from "@/components/Modal";
import { analyseSubscriptions, askAdvisor } from "@/lib/api";
import { useStore } from "@/lib/store";
import { activeMonthly, cn, money, uid } from "@/lib/utils";
import type { ChatMessage } from "@shared/types";

const KIND_META: Record<SavingTip["kind"], { label: string; className: string }> = {
  unused: { label: "Looks unused", className: "bg-amber-400/12 text-amber-300 border-amber-400/25" },
  overlap: { label: "Overlap", className: "bg-rose-400/12 text-rose-300 border-rose-400/25" },
  alternative: { label: "Cheaper option", className: "bg-sky-400/12 text-sky-300 border-sky-400/25" },
  bundle: { label: "Bundle", className: "bg-violet-400/12 text-violet-300 border-violet-400/25" },
  yearly: { label: "Yearly saving", className: "bg-emerald-400/12 text-emerald-300 border-emerald-400/25" },
  trial: { label: "Trial ending", className: "bg-pink-400/12 text-pink-300 border-pink-400/25" },
  budget: { label: "Over budget", className: "bg-orange-400/12 text-orange-300 border-orange-400/25" },
};

const CHIPS = [
  "Which subscription should I cancel first?",
  "Am I overspending on gaming?",
  "Which yearly plans would save me money?",
  "How can I cut my monthly spend by 30%?",
];

export function Advisor() {
  const {
    subscriptions,
    budget,
    currency,
    analysis,
    setAnalysis,
    decisions,
    decide,
    pauseSubscription,
    chat,
    addChat,
    setChat,
    loadDemo,
  } = useStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [confirmTip, setConfirmTip] = useState<SavingTip | null>(null);
  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);
  const [chatError, setChatError] = useState("");
  const [thinkingStep, setThinkingStep] = useState(0);
  const chatEnd = useRef<HTMLDivElement>(null);

  const monthly = activeMonthly(subscriptions);
  const activeSubs = useMemo(() => subscriptions.filter(s => s.status !== "paused"), [subscriptions]);

  useEffect(() => {
    if (!loading) return;
    setThinkingStep(0);
    const timer = setInterval(() => setThinkingStep(s => (s + 1) % 3), 2200);
    return () => clearInterval(timer);
  }, [loading]);

  useEffect(() => {
    chatEnd.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [chat.length, asking]);

  const runAnalysis = async () => {
    setError("");
    setLoading(true);
    try {
      const result = await analyseSubscriptions(subscriptions, budget, currency);
      setAnalysis(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const send = async (text?: string) => {
    const content = (text ?? question).trim();
    if (!content || asking) return;
    setQuestion("");
    setChatError("");
    const userMsg: ChatMessage = { id: uid("m"), role: "user", content, at: Date.now() };
    addChat({ role: "user", content });
    setAsking(true);
    try {
      const { reply } = await askAdvisor(subscriptions, budget, currency, [...chat, userMsg]);
      addChat({ role: "assistant", content: reply });
    } catch (err) {
      setChatError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setAsking(false);
    }
  };

  const cancelTip = () => {
    if (!confirmTip) return;
    confirmTip.subscriptionIds.forEach(id => {
      const sub = subscriptions.find(s => s.id === id);
      if (sub && sub.status !== "paused") pauseSubscription(id);
    });
    decide(confirmTip.id, "cancelled");
    setConfirmTip(null);
  };

  const affected = (tip: SavingTip): Subscription[] =>
    tip.subscriptionIds.map(id => subscriptions.find(s => s.id === id)).filter(Boolean) as Subscription[];

  const actionable = analysis?.tips.filter(t => !decisions[t.id]) ?? [];
  const potential = analysis ? Math.max(analysis.potentialMonthlySaving, actionable.reduce((sum, t) => sum + t.savingMonthly, 0)) : 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] faint">Powered by Gemini</p>
          <h1 className="mt-1 flex items-center gap-2 text-2xl font-black tracking-tight sm:text-3xl">
            AI Savings Advisor
            <span className="rounded-full bg-gradient-to-r from-indigo-500/25 to-pink-500/25 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-pink-200 ring-1 ring-pink-400/25">
              Penny
            </span>
          </h1>
          <p className="mt-1 max-w-xl text-sm muted">
            Penny reads your real subscriptions, spots waste and suggests what to cut. Nothing changes
            unless you decide.
          </p>
        </div>
        <button
          type="button"
          onClick={runAnalysis}
          disabled={loading || subscriptions.length === 0}
          className="btn-primary px-5 py-2.5 text-sm"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          {loading ? "Analysing…" : analysis ? "Re-analyse" : "Analyse my subscriptions"}
        </button>
      </div>

      {subscriptions.length === 0 ? (
        <EmptyState
          icon={<Sparkles className="h-7 w-7" />}
          title="Add subscriptions to get advice"
          body="Penny needs to see what you pay for. Add a few subscriptions — or load the demo — and she'll find savings in seconds."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Link href="/app/subscriptions" className="btn-primary">
                Go to subscriptions
              </Link>
              <button type="button" className="btn-ghost" onClick={loadDemo}>
                Load demo data
              </button>
            </div>
          }
        />
      ) : loading ? (
        <div className="space-y-3">
          <AiThinking
            label={
              [
                "Penny is reading your subscriptions",
                "Comparing overlapping services",
                "Checking yearly plans and trials",
              ][thinkingStep]
            }
          />
          <div className="grid gap-3 sm:grid-cols-2">
            {[0, 1].map(i => (
              <div key={i} className="card space-y-3 p-5">
                <div className="skeleton h-3 w-24" />
                <div className="skeleton h-4 w-3/4" />
                <div className="skeleton h-2.5 w-full" />
                <div className="skeleton h-2.5 w-5/6" />
              </div>
            ))}
          </div>
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={runAnalysis} />
      ) : analysis ? (
        <>
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="card hero-wash relative overflow-hidden p-6 sm:p-8"
          >
            <div className="grid gap-6 sm:grid-cols-[1fr_auto] sm:items-center">
              <div>
                <span className="chip">
                  <Sparkles className="h-3.5 w-3.5 text-pink-300" /> Analysis ready
                </span>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed sm:text-[15px]">{analysis.summary}</p>
                <p className="mt-3 text-xs faint">
                  Based on {activeSubs.length} active subscriptions · {money(monthly, currency)} per month
                </p>
              </div>
              <div className="rounded-2xl border border-emerald-400/25 bg-emerald-400/[0.08] px-6 py-4 text-center">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-300">Potential saving</p>
                <p className="mt-1 text-3xl font-black tracking-tight text-emerald-300">{money(potential, currency)}</p>
                <p className="text-[11px] text-emerald-200/70">per month · {money(potential * 12, currency)} a year</p>
              </div>
            </div>
          </motion.section>

          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-[0.14em] faint">
              {analysis.tips.length} savings {analysis.tips.length === 1 ? "tip" : "tips"}
            </h2>
            <button
              type="button"
              onClick={() => setAnalysis(null)}
              className="text-xs font-semibold text-[var(--muted)] hover:text-[var(--text)]"
            >
              Clear analysis
            </button>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <AnimatePresence mode="popLayout">
              {analysis.tips.map((tip, i) => {
                const decision = decisions[tip.id];
                const meta = KIND_META[tip.kind] ?? KIND_META.overlap;
                const subs = affected(tip);
                return (
                  <motion.article
                    key={tip.id}
                    layout
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ delay: i * 0.04 }}
                    className={cn("card flex flex-col gap-3 p-5", decision && "opacity-70")}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className={cn("rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider", meta.className)}>
                        {meta.label}
                      </span>
                      {tip.savingMonthly > 0 && (
                        <span className="flex items-center gap-1 text-sm font-bold text-emerald-300">
                          <TrendingDown className="h-3.5 w-3.5" />
                          {money(tip.savingMonthly, currency)}/mo
                        </span>
                      )}
                    </div>
                    <div>
                      <h3 className="font-bold leading-snug">{tip.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed muted">{tip.detail}</p>
                    </div>
                    {subs.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {subs.map(s => (
                          <span key={s.id} className="rounded-full bg-white/[0.05] px-2.5 py-1 text-[11px] font-medium">
                            {s.emoji} {s.name}
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="mt-auto flex items-center gap-2 pt-1">
                      {decision ? (
                        <div className="flex w-full items-center justify-between">
                          <span
                            className={cn(
                              "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold",
                              decision.decision === "cancelled"
                                ? "bg-rose-500/12 text-rose-300"
                                : "bg-emerald-400/12 text-emerald-300"
                            )}
                          >
                            {decision.decision === "cancelled" ? <X className="h-3.5 w-3.5" /> : <Check className="h-3.5 w-3.5" />}
                            {decision.decision === "cancelled" ? "Cancelled" : "Kept"}
                          </span>
                          <button
                            type="button"
                            onClick={() => decide(tip.id, decision.decision === "kept" ? "cancelled" : "kept")}
                            className="text-[11px] font-semibold text-[var(--muted)] underline-offset-2 hover:underline"
                          >
                            Undo
                          </button>
                        </div>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => decide(tip.id, "kept")}
                            className="btn-ghost flex-1 py-2 text-xs"
                          >
                            <Check className="h-3.5 w-3.5" /> Keep
                          </button>
                          <button
                            type="button"
                            onClick={() => (subs.length ? setConfirmTip(tip) : decide(tip.id, "cancelled"))}
                            className="btn flex-1 bg-rose-500/15 py-2 text-xs text-rose-300 ring-1 ring-rose-400/30 hover:bg-rose-500/25"
                          >
                            <X className="h-3.5 w-3.5" /> Cancel
                          </button>
                        </>
                      )}
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </div>

          <p className="text-center text-[11px] faint">
            Estimates only. Penny never cancels anything for you — check the provider's site before you act.
          </p>
        </>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="card flex flex-col items-center gap-3 px-6 py-14 text-center"
        >
          <div className="grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500/25 to-pink-500/20 text-pink-300">
            <Lightbulb className="h-7 w-7" />
          </div>
          <h3 className="text-lg font-bold">Ready when you are</h3>
          <p className="max-w-md text-sm muted">
            Tap <span className="font-semibold text-[var(--text)]">Analyse my subscriptions</span> and Penny will
            look for unused plans, overlaps, cheaper alternatives and yearly billing savings.
          </p>
          <button type="button" onClick={runAnalysis} className="btn-primary mt-2">
            <Sparkles className="h-4 w-4" /> Analyse my subscriptions
          </button>
        </motion.div>
      )}

      {/* Chat */}
      <section className="card flex flex-col overflow-hidden p-0">
        <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="relative grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-indigo-500 to-pink-500 text-sm font-black text-white">
              P
              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[var(--bg)] bg-emerald-400" />
            </span>
            <div>
              <p className="text-sm font-bold">Ask Penny</p>
              <p className="text-[11px] faint">Answers use your saved subscriptions</p>
            </div>
          </div>
          {chat.length > 0 && (
            <button
              type="button"
              onClick={() => setChat([])}
              className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--muted)] hover:text-[var(--text)]"
            >
              <Eraser className="h-3.5 w-3.5" /> Clear
            </button>
          )}
        </div>

        <div className="max-h-[26rem] min-h-[10rem] space-y-3 overflow-y-auto px-5 py-4">
          {chat.length === 0 && (
            <div className="space-y-3">
              <p className="text-sm muted">
                {subscriptions.length === 0
                  ? "Hi! I'm Penny. Add a subscription (or load the demo) and I'll help you find savings."
                  : `Hi! I'm Penny. Ask me anything about your subscriptions — I can see all ${subscriptions.length} of them.`}
              </p>
              <div className={cn("flex flex-wrap gap-2", subscriptions.length === 0 && "hidden")}>
                {CHIPS.map(chip => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => send(chip)}
                    disabled={subscriptions.length === 0}
                    className="rounded-full border border-[var(--border)] bg-white/[0.03] px-3 py-1.5 text-xs font-medium transition hover:border-indigo-400/40 hover:bg-white/[0.07] disabled:opacity-50"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          )}
          {chat.map(m => (
            <div key={m.id} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
              <div
                className={cn(
                  "max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
                  m.role === "user"
                    ? "rounded-br-md bg-gradient-to-br from-indigo-500 to-violet-500 text-white"
                    : "rounded-bl-md border border-[var(--border)] bg-white/[0.04]"
                )}
              >
                {m.role === "assistant" ? <MarkdownText text={m.content} /> : m.content}
              </div>
            </div>
          ))}
          {asking && (
            <div className="flex justify-start">
              <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-[var(--border)] bg-white/[0.04] px-4 py-3">
                {[0, 1, 2].map(i => (
                  <motion.span
                    key={i}
                    className="h-1.5 w-1.5 rounded-full bg-[var(--muted)]"
                    animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
                    transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
                  />
                ))}
              </div>
            </div>
          )}
          {chatError && (
            <div className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
              {chatError}{" "}
              <button type="button" onClick={() => send(chat[chat.length - 1]?.content)} className="font-bold underline">
                Retry
              </button>
            </div>
          )}
          <div ref={chatEnd} />
        </div>

        <form
          onSubmit={e => {
            e.preventDefault();
            void send();
          }}
          className="flex items-center gap-2 border-t border-[var(--border)] px-4 py-3"
        >
          <input
            value={question}
            onChange={e => setQuestion(e.target.value)}
            placeholder={subscriptions.length ? "Ask about your subscriptions…" : "Add subscriptions first…"}
            disabled={subscriptions.length === 0 || asking}
            className="field flex-1 border-transparent bg-white/[0.04]"
            aria-label="Ask Penny a question"
          />
          <button
            type="submit"
            disabled={!question.trim() || asking || subscriptions.length === 0}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-pink-500 text-white shadow-lg shadow-pink-500/20 disabled:opacity-40"
            aria-label="Send question"
          >
            {asking ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </button>
        </form>
      </section>

      <Modal
        open={!!confirmTip}
        onClose={() => setConfirmTip(null)}
        title="Cancel these subscriptions?"
        subtitle="This only pauses them in SubSense — you still need to cancel with the provider."
      >
        {confirmTip && (
          <div className="space-y-4">
            <div className="space-y-2">
              {affected(confirmTip).map(s => (
                <div key={s.id} className="flex items-center justify-between rounded-xl bg-white/[0.04] px-3 py-2 text-sm">
                  <span className="flex items-center gap-2">
                    <span>{s.emoji}</span> {s.name}
                  </span>
                  <span className="font-semibold">{money(s.price, currency)}</span>
                </div>
              ))}
            </div>
            <p className="flex items-center gap-1.5 text-xs text-emerald-300">
              <ArrowDownRight className="h-3.5 w-3.5" /> Saves about {money(confirmTip.savingMonthly, currency)} per month.
            </p>
            <div className="flex gap-3">
              <button type="button" className="btn flex-1 bg-rose-500/90 text-white hover:bg-rose-500" onClick={cancelTip}>
                Pause them & mark cancelled
              </button>
              <button type="button" className="btn-ghost" onClick={() => setConfirmTip(null)}>
                Not yet
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
