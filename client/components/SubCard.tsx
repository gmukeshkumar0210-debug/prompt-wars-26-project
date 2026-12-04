import type { Subscription } from "@shared/types";
import { motion } from "framer-motion";
import { AlertTriangle, MoreHorizontal, Pause, Pencil, Play, RefreshCw, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { toast } from "@/lib/toast";
import {
  categoryMeta,
  cn,
  countdownLabel,
  daysUntil,
  fmtDay,
  monthlyCost,
  money,
  nextCycleDate,
} from "@/lib/utils";
import { StatusBadge } from "./StatusBadge";

export function SubCard({
  sub,
  onEdit,
  onDelete,
}: {
  sub: Subscription;
  onEdit: (sub: Subscription) => void;
  onDelete: (sub: Subscription) => void;
}) {
  const { currency, updateSubscription, renewSubscription } = useStore();
  const meta = categoryMeta(sub.category);
  const days = daysUntil(sub.nextRenewal);
  const trialDays = sub.trialEndsAt ? daysUntil(sub.trialEndsAt) : null;
  const [menu, setMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menu) return;
    const onClick = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenu(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [menu]);

  const renewLabel =
    sub.status === "paused" ? "Paused" : days < 0 ? "Overdue" : days === 0 ? "Renews today" : `Renews ${fmtDay(sub.nextRenewal)}`;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      whileHover={{ y: -3 }}
      transition={{ type: "spring", stiffness: 320, damping: 28 }}
      className="card group relative flex flex-col gap-4 p-4 sm:p-5"
    >
      <div className="flex items-start gap-3">
        <div
          className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-2xl"
          style={{ background: `${sub.color ?? meta.color}1f`, border: `1px solid ${sub.color ?? meta.color}33` }}
        >
          {sub.emoji}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 text-[15px] font-bold leading-tight">{sub.name}</h3>
          <p className="mt-0.5 text-[11px] font-medium faint">
            {meta.emoji} {meta.label}
          </p>
        </div>
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenu(v => !v)}
            className="rounded-lg p-1.5 text-[var(--faint)] opacity-70 transition hover:bg-white/10 hover:text-[var(--text)] group-hover:opacity-100"
            aria-label={`More actions for ${sub.name}`}
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>
          {menu && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass absolute right-0 top-8 z-20 w-40 rounded-xl p-1.5 text-sm"
            >
              <button
                type="button"
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs hover:bg-white/10"
                onClick={() => {
                  setMenu(false);
                  onEdit(sub);
                }}
              >
                <Pencil className="h-3.5 w-3.5" /> Edit
              </button>
              <button
                type="button"
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs hover:bg-white/10"
                onClick={() => {
                  setMenu(false);
                  updateSubscription({
                    ...sub,
                    status: sub.status === "paused" ? "active" : "paused",
                  });
                  toast(
                    sub.status === "paused" ? `${sub.name} resumed` : `${sub.name} paused`,
                    sub.status === "paused" ? "success" : "info"
                  );
                }}
              >
                {sub.status === "paused" ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                {sub.status === "paused" ? "Resume" : "Pause"}
              </button>
              <button
                type="button"
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs hover:bg-white/10"
                onClick={() => {
                  setMenu(false);
                  renewSubscription(sub.id);
                  toast(`Marked renewed — next charge ${fmtDay(nextCycleDate(sub.nextRenewal, sub.cycle))}`, "success");
                }}
              >
                <RefreshCw className="h-3.5 w-3.5" /> Mark renewed
              </button>
              <button
                type="button"
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-rose-300 hover:bg-rose-500/10"
                onClick={() => {
                  setMenu(false);
                  onDelete(sub);
                }}
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </motion.div>
          )}
        </div>
      </div>

      <div className="flex items-end justify-between gap-2">
        <div>
          <p className="text-xl font-extrabold tracking-tight">
            {money(sub.price, currency)}
            <span className="ml-1 text-[11px] font-medium faint">
              / {sub.cycle === "yearly" ? "year" : sub.cycle === "weekly" ? "week" : "month"}
            </span>
          </p>
          {sub.cycle !== "monthly" && (
            <p className="text-[11px] faint">≈ {money(monthlyCost(sub), currency)} / month</p>
          )}
        </div>
        <StatusBadge status={sub.status} trialEndsAt={sub.trialEndsAt} />
      </div>

      <div className="flex items-center justify-between border-t border-[var(--border)] pt-3 text-[11px]">
        <span className="font-medium faint">{renewLabel}</span>
        {sub.status !== "paused" && (
          <span
            className={cn(
              "rounded-full px-2 py-0.5 font-bold",
              days <= 2 ? "bg-rose-500/15 text-rose-300" : days <= 7 ? "bg-amber-400/12 text-amber-300" : "bg-white/[0.06] text-[var(--muted)]"
            )}
          >
            {countdownLabel(days)}
          </span>
        )}
      </div>

      {sub.status === "trial" && trialDays !== null && (
        <div
          className={cn(
            "flex items-start gap-2 rounded-xl px-3 py-2 text-[11px]",
            trialDays <= 2 ? "bg-amber-400/12 text-amber-200" : "bg-white/[0.04] text-[var(--muted)]"
          )}
        >
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>
            Trial ends {trialDays <= 0 ? "today" : `in ${trialDays} day${trialDays === 1 ? "" : "s"}`} ({fmtDay(sub.trialEndsAt as string)}). You'll be charged {money(sub.price, currency)} after that.
          </span>
        </div>
      )}
    </motion.article>
  );
}
