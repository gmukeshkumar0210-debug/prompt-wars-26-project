import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { useEffect, useState } from "react";

export type ToastTone = "success" | "info" | "warning";

interface ToastItem {
  id: number;
  message: string;
  tone: ToastTone;
}

type Listener = (items: ToastItem[]) => void;

let items: ToastItem[] = [];
let seq = 0;
const listeners = new Set<Listener>();

function emit() {
  listeners.forEach(listener => listener([...items]));
}

/** Fire a toast from anywhere in the app. */
export function toast(message: string, tone: ToastTone = "success") {
  const item: ToastItem = { id: (seq += 1), message, tone };
  items = [...items.slice(-2), item];
  emit();
  window.setTimeout(() => {
    items = items.filter(i => i.id !== item.id);
    emit();
  }, 3600);
}

const icons = {
  success: CheckCircle2,
  info: Info,
  warning: AlertTriangle,
};

const tones = {
  success: "border-emerald-400/30 text-emerald-200",
  info: "border-indigo-400/30 text-indigo-200",
  warning: "border-amber-400/30 text-amber-200",
};

export function ToastViewport() {
  const [current, setCurrent] = useState<ToastItem[]>([]);

  useEffect(() => {
    listeners.add(setCurrent);
    setCurrent([...items]);
    return () => {
      listeners.delete(setCurrent);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[80] flex flex-col items-center gap-2 px-4 lg:bottom-6 lg:items-end lg:px-6">
      <AnimatePresence>
        {current.map(item => {
          const Icon = icons[item.tone];
          return (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
              className={`glass-solid pointer-events-auto flex max-w-sm items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm font-medium shadow-xl ${tones[item.tone]}`}
              role="status"
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="text-[var(--text)]">{item.message}</span>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
