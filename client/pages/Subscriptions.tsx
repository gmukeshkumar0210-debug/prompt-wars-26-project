import type { Category, Subscription } from "@shared/types";
import { AnimatePresence, motion } from "framer-motion";
import { Download, Plus, Search, SlidersHorizontal, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/Feedback";
import { Modal } from "@/components/Modal";
import { SubCard } from "@/components/SubCard";
import { SubFormModal } from "@/components/SubFormModal";
import { useStore } from "@/lib/store";
import { toast } from "@/lib/toast";
import { cn, daysUntil, downloadCsv, money } from "@/lib/utils";

const CATEGORY_FILTERS: { id: Category | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "gaming", label: "Gaming" },
  { id: "streaming", label: "Streaming" },
  { id: "music", label: "Music" },
  { id: "productivity", label: "Productivity" },
  { id: "education", label: "Education" },
  { id: "other", label: "Other" },
];

type SortKey = "renewal" | "price-high" | "price-low" | "name";
type StatusFilter = "all" | "active" | "trial" | "paused";

export function Subscriptions() {
  const { subscriptions, currency, removeSubscription, loadDemo } = useStore();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | "all">("all");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [sort, setSort] = useState<SortKey>("renewal");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Subscription | null>(null);
  const [deleting, setDeleting] = useState<Subscription | null>(null);

  const filtered = useMemo(() => {
    const list = subscriptions.filter(s => {
      if (category !== "all" && s.category !== category) return false;
      if (status !== "all" && s.status !== status) return false;
      if (query.trim() && !s.name.toLowerCase().includes(query.trim().toLowerCase())) return false;
      return true;
    });
    const monthly = (s: Subscription) => s.price * (s.cycle === "yearly" ? 1 / 12 : s.cycle === "weekly" ? 52 / 12 : 1);
    return list.sort((a, b) => {
      if (sort === "renewal") return daysUntil(a.nextRenewal) - daysUntil(b.nextRenewal);
      if (sort === "price-high") return monthly(b) - monthly(a);
      if (sort === "price-low") return monthly(a) - monthly(b);
      return a.name.localeCompare(b.name);
    });
  }, [subscriptions, category, status, query, sort]);

  const total = filtered.filter(s => s.status !== "paused").reduce((sum, s) => sum + s.price * (s.cycle === "yearly" ? 1 / 12 : s.cycle === "weekly" ? 52 / 12 : 1), 0);

  const exportCsv = () => {
    downloadCsv("subsense-subscriptions.csv", [
      ["Name", "Category", "Price (INR)", "Cycle", "Next renewal", "Status", "Trial ends", "Notes"],
      ...subscriptions.map(s => [s.name, s.category, s.price, s.cycle, s.nextRenewal, s.status, s.trialEndsAt ?? "", s.notes ?? ""]),
    ]);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] faint">Your library</p>
          <h1 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">Subscriptions</h1>
          <p className="mt-1 text-sm muted">
            {subscriptions.length} total · {money(Math.round(total), currency)} per month in view
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={exportCsv} className="btn-ghost px-3 py-2 text-xs" disabled={!subscriptions.length}>
            <Download className="h-3.5 w-3.5" /> Export
          </button>
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
            className="btn-primary px-4 py-2 text-xs"
          >
            <Plus className="h-3.5 w-3.5" /> Add subscription
          </button>
        </div>
      </div>

      <div className="card space-y-3 p-3.5 sm:p-4">
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 faint" />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search subscriptions…"
              className="field pl-10"
              aria-label="Search subscriptions"
            />
          </div>
          <label className="flex items-center gap-2 rounded-2xl border border-[var(--border)] bg-white/[0.03] px-3">
            <SlidersHorizontal className="h-3.5 w-3.5 faint" />
            <select
              value={sort}
              onChange={e => setSort(e.target.value as SortKey)}
              className="bg-transparent py-2.5 text-xs font-semibold outline-none"
              aria-label="Sort subscriptions"
            >
              <option value="renewal">Renewal soonest</option>
              <option value="price-high">Price: high to low</option>
              <option value="price-low">Price: low to high</option>
              <option value="name">Name A–Z</option>
            </select>
          </label>
        </div>
        <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-1">
          {CATEGORY_FILTERS.map(f => (
            <button
              key={f.id}
              type="button"
              onClick={() => setCategory(f.id)}
              className={cn(
                "rounded-full px-3 py-1.5 text-[11px] font-semibold transition",
                category === f.id
                  ? "bg-gradient-to-r from-indigo-500/30 to-pink-500/25 text-[var(--text)] ring-1 ring-indigo-400/40"
                  : "bg-white/[0.03] text-[var(--muted)] hover:bg-white/[0.07]"
              )}
            >
              {f.label}
            </button>
          ))}
          <span className="mx-1 h-4 w-px shrink-0 bg-[var(--border)]" />
          {(["all", "active", "trial", "paused"] as StatusFilter[]).map(s => (
            <button
              key={s}
              type="button"
              onClick={() => setStatus(s)}
              className={cn(
                "rounded-full px-3 py-1.5 text-[11px] font-semibold capitalize transition",
                status === s ? "bg-white/12 text-[var(--text)]" : "text-[var(--faint)] hover:text-[var(--muted)]"
              )}
            >
              {s === "all" ? "Any status" : s}
            </button>
          ))}
        </div>
      </div>

      {subscriptions.length === 0 ? (
        <EmptyState
          title="No subscriptions yet"
          body="Add Xbox Game Pass, Netflix, Spotify or anything else you pay for — or load demo data to see SubSense in action."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  setEditing(null);
                  setFormOpen(true);
                }}
              >
                <Plus className="h-4 w-4" /> Add subscription
              </button>
              <button type="button" className="btn-ghost" onClick={loadDemo}>
                Load demo data
              </button>
            </div>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="Nothing matches those filters"
          body="Try a different category, status or search term."
          action={
            <button
              type="button"
              className="btn-ghost"
              onClick={() => {
                setQuery("");
                setCategory("all");
                setStatus("all");
              }}
            >
              Clear filters
            </button>
          }
        />
      ) : (
        <motion.div layout className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filtered.map(sub => (
              <SubCard
                key={sub.id}
                sub={sub}
                onEdit={s => {
                  setEditing(s);
                  setFormOpen(true);
                }}
                onDelete={setDeleting}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      <SubFormModal open={formOpen} onClose={() => setFormOpen(false)} editing={editing} />

      <Modal
        open={!!deleting}
        onClose={() => setDeleting(null)}
        title="Delete this subscription?"
        subtitle={deleting ? `${deleting.name} will be removed from your list and totals.` : undefined}
      >
        <div className="flex gap-3">
          <button
            type="button"
            className="btn flex-1 bg-rose-500/90 text-white hover:bg-rose-500"
            onClick={() => {
              if (deleting) {
                removeSubscription(deleting.id);
                toast(`${deleting.name} deleted`, "info");
              }
              setDeleting(null);
            }}
          >
            <Trash2 className="h-4 w-4" /> Delete
          </button>
          <button type="button" className="btn-ghost" onClick={() => setDeleting(null)}>
            Keep it
          </button>
        </div>
      </Modal>
    </div>
  );
}
