import { motion } from "framer-motion";
import { AlertCircle, Inbox, RefreshCw, Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function SkeletonCards({ count = 6, className }: { count?: number; className?: string }) {
  return (
    <div className={cn("grid gap-4 sm:grid-cols-2 xl:grid-cols-3", className)}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card space-y-4 p-5">
          <div className="flex items-center gap-3">
            <div className="skeleton h-12 w-12 rounded-2xl" />
            <div className="flex-1 space-y-2">
              <div className="skeleton h-3.5 w-3/5" />
              <div className="skeleton h-2.5 w-1/3" />
            </div>
          </div>
          <div className="skeleton h-6 w-2/5" />
          <div className="skeleton h-3 w-full" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonStats() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="card space-y-3 p-5">
          <div className="skeleton h-3 w-24" />
          <div className="skeleton h-8 w-32" />
          <div className="skeleton h-2.5 w-20" />
        </div>
      ))}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  body,
  action,
  className,
}: {
  icon?: ReactNode;
  title: string;
  body: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("card flex flex-col items-center justify-center px-6 py-14 text-center", className)}>
      <div className="mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500/20 to-pink-500/20 text-indigo-300">
        {icon ?? <Inbox className="h-7 w-7" />}
      </div>
      <h3 className="text-lg font-bold">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm muted">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="card flex flex-col items-center gap-3 border-rose-400/20 bg-rose-500/[0.06] px-6 py-10 text-center">
      <div className="grid h-12 w-12 place-items-center rounded-2xl bg-rose-500/15 text-rose-300">
        <AlertCircle className="h-6 w-6" />
      </div>
      <div>
        <p className="font-semibold">That didn't work</p>
        <p className="mt-1 text-sm muted">{message}</p>
      </div>
      <button type="button" onClick={onRetry} className="btn-ghost mt-1">
        <RefreshCw className="h-4 w-4" /> Try again
      </button>
    </div>
  );
}

export function AiThinking({ label = "Penny is reading your subscriptions" }: { label?: string }) {
  return (
    <div className="card flex items-center gap-4 border-indigo-400/20 bg-gradient-to-br from-indigo-500/10 to-pink-500/[0.06] p-5">
      <div className="relative grid h-12 w-12 shrink-0 place-items-center">
        <motion.span
          className="absolute inset-0 rounded-full bg-gradient-to-br from-indigo-500/40 to-pink-500/40 blur-md"
          animate={{ scale: [1, 1.15, 1], opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        <Sparkles className="relative h-6 w-6 text-pink-300" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{label}…</p>
        <div className="mt-2 space-y-1.5">
          <div className="skeleton h-2.5 w-full" />
          <div className="skeleton h-2.5 w-4/5" />
          <div className="skeleton h-2.5 w-3/5" />
        </div>
      </div>
    </div>
  );
}
