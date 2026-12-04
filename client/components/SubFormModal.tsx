import { PRESETS } from "@shared/data";
import type { BillingCycle, Category, SubStatus, Subscription } from "@shared/types";
import { motion } from "framer-motion";
import { Check, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { toast } from "@/lib/toast";
import { cn, fmtDay, fromDisplay, isoDay, money, toDisplay } from "@/lib/utils";
import { Modal } from "./Modal";

const EMOJIS = ["🎮", "🍿", "🎧", "⚡", "🎓", "✨", "📺", "🤖", "🎨", "📚", "🕹️", "🎬"];

const emptyForm = {
  name: "",
  emoji: "✨",
  category: "other" as Category,
  price: "",
  cycle: "monthly" as BillingCycle,
  nextRenewal: isoDay(new Date(Date.now() + 14 * 86_400_000)),
  status: "active" as SubStatus,
  trialEndsAt: isoDay(new Date(Date.now() + 7 * 86_400_000)),
  notes: "",
};

export function SubFormModal({
  open,
  onClose,
  editing,
}: {
  open: boolean;
  onClose: () => void;
  editing: Subscription | null;
}) {
  const { addSubscription, updateSubscription, currency } = useStore();
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [showPresets, setShowPresets] = useState(true);

  useEffect(() => {
    if (!open) return;
    setError("");
    if (editing) {
      setShowPresets(false);
      setForm({
        name: editing.name,
        emoji: editing.emoji,
        category: editing.category,
        price: String(Number(toDisplay(editing.price, currency).toFixed(2))),
        cycle: editing.cycle,
        nextRenewal: editing.nextRenewal,
        status: editing.status,
        trialEndsAt: editing.trialEndsAt ?? isoDay(new Date(Date.now() + 7 * 86_400_000)),
        notes: editing.notes ?? "",
      });
    } else {
      setShowPresets(true);
      setForm({ ...emptyForm, nextRenewal: isoDay(new Date(Date.now() + 14 * 86_400_000)) });
    }
  }, [open, editing, currency]);

  const previewInr = useMemo(() => {
    const n = Number(form.price);
    return Number.isFinite(n) && n > 0 ? Math.round(fromDisplay(n, currency)) : 0;
  }, [form.price, currency]);

  const applyPreset = (index: number) => {
    const p = PRESETS[index];
    setForm(f => ({
      ...f,
      name: p.name,
      emoji: p.emoji,
      category: p.category,
      price: String(Number(toDisplay(p.price, currency).toFixed(2))),
      cycle: p.cycle,
    }));
    setShowPresets(false);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = form.name.trim();
    const price = Number(form.price);
    if (!name) {
      setError("Give this subscription a name.");
      return;
    }
    if (!Number.isFinite(price) || price <= 0) {
      setError("Enter a price greater than zero.");
      return;
    }
    if (!form.nextRenewal) {
      setError("Pick the next renewal date.");
      return;
    }
    if (form.status === "trial" && !form.trialEndsAt) {
      setError("Pick the date this trial ends.");
      return;
    }
    const preset = PRESETS.find(p => p.name === name);
    const payload = {
      name,
      emoji: form.emoji || "✨",
      category: form.category,
      price: Math.round(fromDisplay(price, currency)),
      cycle: form.cycle,
      nextRenewal: form.nextRenewal,
      startedAt: editing?.startedAt ?? isoDay(new Date()),
      status: form.status,
      trialEndsAt: form.status === "trial" ? form.trialEndsAt : undefined,
      notes: form.notes.trim() || undefined,
      color: editing?.color ?? preset?.color,
    };
    if (editing) updateSubscription({ ...payload, id: editing.id });
    else addSubscription(payload);
    toast(
      editing ? `${payload.name} updated` : `${payload.name} added — renews ${fmtDay(payload.nextRenewal)}`,
      "success"
    );
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? "Edit subscription" : "Add a subscription"}
      subtitle={
        editing
          ? "Update the details and we'll recalculate your spend."
          : "Pick a popular service below or fill in your own."
      }
      wide
    >
      <form onSubmit={submit} className="space-y-5">
        {!editing && (
          <div>
            <button
              type="button"
              onClick={() => setShowPresets(v => !v)}
              className="mb-2 flex w-full items-center justify-between text-xs font-semibold uppercase tracking-[0.14em] faint"
            >
              <span className="flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" /> Quick add
              </span>
              <span>{showPresets ? "Hide" : "Show"}</span>
            </button>
            {showPresets && (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {PRESETS.map((p, i) => (
                  <motion.button
                    key={p.name}
                    type="button"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => applyPreset(i)}
                    className="flex items-center gap-2 rounded-2xl border border-[var(--border)] bg-white/[0.03] px-3 py-2 text-left transition hover:border-indigo-400/40 hover:bg-white/[0.06]"
                  >
                    <span
                      className="grid h-8 w-8 shrink-0 place-items-center rounded-xl text-base"
                      style={{ background: `${p.color}22` }}
                    >
                      {p.emoji}
                    </span>
                    <span className="min-w-0">
                      <span className="line-clamp-2 block text-[11px] font-semibold leading-tight">{p.name}</span>
                      <span className="block text-[10px] faint">
                        {money(p.price, currency)} / {p.cycle === "yearly" ? "yr" : "mo"}
                      </span>
                    </span>
                  </motion.button>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold muted">Service name</span>
            <input
              className="field"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Xbox Game Pass"
              autoFocus
            />
          </label>
          <div>
            <span className="mb-1.5 block text-xs font-semibold muted">Icon</span>
            <div className="flex max-w-[220px] flex-wrap gap-1">
              {EMOJIS.map(e => (
                <button
                  key={e}
                  type="button"
                  onClick={() => setForm(f => ({ ...f, emoji: e }))}
                  className={cn(
                    "grid h-8 w-8 place-items-center rounded-xl text-base transition",
                    form.emoji === e
                      ? "bg-indigo-500/25 ring-1 ring-indigo-400/60"
                      : "bg-white/[0.04] hover:bg-white/10"
                  )}
                  aria-label={`Use ${e} icon`}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold muted">Category</span>
            <select
              className="field"
              value={form.category}
              onChange={e => setForm(f => ({ ...f, category: e.target.value as Category }))}
            >
              <option value="gaming">Gaming</option>
              <option value="streaming">Streaming</option>
              <option value="music">Music</option>
              <option value="productivity">Productivity</option>
              <option value="education">Education</option>
              <option value="other">Other</option>
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold muted">Price</span>
            <div className="relative">
              <input
                className="field pr-10"
                inputMode="decimal"
                value={form.price}
                onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
                placeholder="0"
              />
              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm faint">
                {currency}
              </span>
            </div>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold muted">Billing cycle</span>
            <select
              className="field"
              value={form.cycle}
              onChange={e => setForm(f => ({ ...f, cycle: e.target.value as BillingCycle }))}
            >
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
              <option value="weekly">Weekly</option>
            </select>
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold muted">Next renewal</span>
            <input
              type="date"
              className="field"
              value={form.nextRenewal}
              onChange={e => setForm(f => ({ ...f, nextRenewal: e.target.value }))}
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold muted">Status</span>
            <select
              className="field"
              value={form.status}
              onChange={e => setForm(f => ({ ...f, status: e.target.value as SubStatus }))}
            >
              <option value="active">Active</option>
              <option value="trial">Free trial</option>
              <option value="paused">Paused</option>
            </select>
          </label>
          {form.status === "trial" && (
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold muted">Trial ends</span>
              <input
                type="date"
                className="field"
                value={form.trialEndsAt}
                onChange={e => setForm(f => ({ ...f, trialEndsAt: e.target.value }))}
              />
            </label>
          )}
        </div>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold muted">Note (optional)</span>
          <input
            className="field"
            value={form.notes}
            onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
            placeholder="Shared with family, student plan, etc."
          />
        </label>

        {previewInr > 0 && (
          <p className="text-xs faint">
            That's about {money(Math.round(previewInr * (form.cycle === "yearly" ? 1 / 12 : form.cycle === "weekly" ? 52 / 12 : 1)), currency)} per month.
          </p>
        )}

        {error && (
          <p className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-300">
            {error}
          </p>
        )}

        <div className="flex gap-3 pt-1">
          <button type="submit" className="btn-primary flex-1">
            <Check className="h-4 w-4" />
            {editing ? "Save changes" : "Add subscription"}
          </button>
          <button type="button" className="btn-ghost" onClick={onClose}>
            Cancel
          </button>
        </div>
      </form>
    </Modal>
  );
}
