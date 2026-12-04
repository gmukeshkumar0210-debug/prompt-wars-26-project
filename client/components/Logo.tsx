import { useId } from "react";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 64 64" className={cn("h-9 w-9", className)} aria-hidden="true">
      <defs>
        <linearGradient id={`g-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#6366F1" />
          <stop offset="55%" stopColor="#A855F7" />
          <stop offset="100%" stopColor="#EC4899" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill={`url(#g-${id})`} />
      <path
        d="M19.5 40.5c4.2 4 20.4 4.2 24.6-2 4.2-7.2-6.2-9-12.2-10.1-5.6-1-8.6-3-5.8-6 3.1-3.4 13.6-3.3 17.6.3"
        stroke="white"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
        opacity="0.95"
      />
    </svg>
  );
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <LogoMark />
      {!compact && (
        <div className="leading-none">
          <div className="text-[1.15rem] font-extrabold tracking-tight">
            Sub<span className="gradient-text">Sense</span>
          </div>
          <div className="mt-1 whitespace-nowrap text-[9px] font-medium uppercase tracking-[0.18em] faint">
            subscriptions, sorted
          </div>
        </div>
      )}
    </div>
  );
}
