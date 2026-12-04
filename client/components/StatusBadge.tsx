import type { SubStatus } from "@shared/types";
import { cn } from "@/lib/utils";

const styles: Record<SubStatus, string> = {
  active: "bg-emerald-400/12 text-emerald-300 border-emerald-400/25",
  trial: "bg-amber-400/12 text-amber-300 border-amber-400/30",
  paused: "bg-slate-400/10 text-slate-300 border-slate-400/25",
};

const labels: Record<SubStatus, string> = {
  active: "Active",
  trial: "Trial",
  paused: "Paused",
};

export function StatusBadge({
  status,
  trialEndsAt,
  className,
}: {
  status: SubStatus;
  trialEndsAt?: string;
  className?: string;
}) {
  const trialEnding =
    status === "trial" && trialEndsAt
      ? Math.round((new Date(trialEndsAt.slice(0, 10)).getTime() - new Date(new Date().toDateString()).getTime()) / 86_400_000) <= 2
      : false;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold",
        styles[status],
        className
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          status === "active" ? "bg-emerald-400" : status === "trial" ? "bg-amber-400" : "bg-slate-400"
        )}
      />
      {status === "trial" && trialEnding ? "Trial ending" : labels[status]}
    </span>
  );
}
