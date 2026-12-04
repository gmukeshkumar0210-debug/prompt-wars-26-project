import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { demoSubscriptions } from "@shared/data";
import type {
  AnalysisResult,
  ChatMessage,
  CurrencyCode,
  Subscription,
  TipDecision,
} from "@shared/types";
import { nextCycleDate, uid } from "./utils";

const KEY = "subsense.v1";

interface PersistedState {
  subscriptions: Subscription[];
  budget: number;
  currency: CurrencyCode;
  theme: "dark" | "light";
  chat: ChatMessage[];
  decisions: Record<string, TipDecision>;
  analysis: AnalysisResult | null;
  demoLoaded: boolean;
}

const initial: PersistedState = {
  subscriptions: [],
  budget: 3000,
  currency: "INR",
  theme: "dark",
  chat: [],
  decisions: {},
  analysis: null,
  demoLoaded: false,
};

function load(): PersistedState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return initial;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...initial,
      ...parsed,
      subscriptions: Array.isArray(parsed.subscriptions) ? parsed.subscriptions : [],
      chat: Array.isArray(parsed.chat) ? parsed.chat : [],
      decisions: parsed.decisions ?? {},
      theme: parsed.theme === "light" ? "light" : "dark",
      currency: (["INR", "USD", "EUR", "GBP", "AED"] as string[]).includes(parsed.currency ?? "")
        ? (parsed.currency as CurrencyCode)
        : "INR",
      budget: Number.isFinite(Number(parsed.budget)) ? Number(parsed.budget) : 3000,
    };
  } catch {
    return initial;
  }
}

interface Store extends PersistedState {
  addSubscription: (sub: Omit<Subscription, "id">) => void;
  updateSubscription: (sub: Subscription) => void;
  removeSubscription: (id: string) => void;
  pauseSubscription: (id: string) => void;
  renewSubscription: (id: string) => void;
  importData: (data: Partial<PersistedState>) => boolean;
  loadDemo: () => void;
  reset: () => void;
  setBudget: (amount: number) => void;
  setCurrency: (currency: CurrencyCode) => void;
  setTheme: (theme: "dark" | "light") => void;
  toggleTheme: () => void;
  setAnalysis: (analysis: AnalysisResult | null) => void;
  decide: (tipId: string, decision: TipDecision["decision"]) => void;
  addChat: (message: Omit<ChatMessage, "id" | "at">) => void;
  setChat: (messages: ChatMessage[]) => void;
}

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(() =>
    typeof window === "undefined" ? initial : load()
  );

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      // Storage can be full or blocked; the app keeps working in memory.
    }
  }, [state]);

  useEffect(() => {
    document.documentElement.classList.toggle("light", state.theme === "light");
    document.documentElement.classList.toggle("dark", state.theme === "dark");
    document.documentElement.style.colorScheme = state.theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", state.theme === "light" ? "#f6f5fc" : "#070714");
  }, [state.theme]);

  const addSubscription = useCallback((sub: Omit<Subscription, "id">) => {
    setState(prev => ({ ...prev, subscriptions: [{ ...sub, id: uid("sub") }, ...prev.subscriptions] }));
  }, []);

  const updateSubscription = useCallback((sub: Subscription) => {
    setState(prev => ({
      ...prev,
      subscriptions: prev.subscriptions.map(s => (s.id === sub.id ? sub : s)),
    }));
  }, []);

  const removeSubscription = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      subscriptions: prev.subscriptions.filter(s => s.id !== id),
    }));
  }, []);

  const pauseSubscription = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      subscriptions: prev.subscriptions.map(s => (s.id === id ? { ...s, status: "paused" } : s)),
    }));
  }, []);

  const renewSubscription = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      subscriptions: prev.subscriptions.map(s =>
        s.id === id
          ? {
              ...s,
              status: s.status === "paused" ? "paused" : "active",
              nextRenewal: nextCycleDate(s.nextRenewal, s.cycle),
            }
          : s
      ),
    }));
  }, []);

  const importData = useCallback((data: Partial<PersistedState>) => {
    if (!data || !Array.isArray(data.subscriptions)) return false;
    const clean = data.subscriptions.filter(
      s =>
        s &&
        typeof s.name === "string" &&
        typeof s.price === "number" &&
        typeof s.nextRenewal === "string"
    );
    if (clean.length === 0) return false;
    setState(prev => ({
      ...prev,
      subscriptions: clean.map(s => ({ ...s, id: s.id || uid("sub") })),
      budget: Number.isFinite(Number(data.budget)) ? Number(data.budget) : prev.budget,
      decisions: data.decisions ?? {},
      analysis: data.analysis ?? null,
      demoLoaded: false,
    }));
    return true;
  }, []);

  const loadDemo = useCallback(() => {
    setState(prev => ({
      ...prev,
      subscriptions: demoSubscriptions(),
      budget: prev.budget > 3000 ? prev.budget : 6000,
      demoLoaded: true,
      decisions: {},
      analysis: null,
    }));
  }, []);

  const reset = useCallback(() => {
    setState(prev => ({ ...initial, currency: prev.currency, theme: prev.theme }));
  }, []);

  const setBudget = useCallback((amount: number) => {
    setState(prev => ({ ...prev, budget: Math.max(0, Math.round(amount)) }));
  }, []);

  const setCurrency = useCallback((currency: CurrencyCode) => {
    setState(prev => ({ ...prev, currency }));
  }, []);

  const setTheme = useCallback((theme: "dark" | "light") => {
    setState(prev => ({ ...prev, theme }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState(prev => ({ ...prev, theme: prev.theme === "dark" ? "light" : "dark" }));
  }, []);

  const setAnalysis = useCallback((analysis: AnalysisResult | null) => {
    setState(prev => ({ ...prev, analysis }));
  }, []);

  const decide = useCallback((tipId: string, decision: TipDecision["decision"]) => {
    setState(prev => ({ ...prev, decisions: { ...prev.decisions, [tipId]: { decision, at: Date.now() } } }));
  }, []);

  const addChat = useCallback((message: Omit<ChatMessage, "id" | "at">) => {
    setState(prev => ({
      ...prev,
      chat: [...prev.chat, { ...message, id: uid("m"), at: Date.now() }].slice(-60),
    }));
  }, []);

  const setChat = useCallback((messages: ChatMessage[]) => {
    setState(prev => ({ ...prev, chat: messages.slice(-60) }));
  }, []);

  const value = useMemo<Store>(
    () => ({
      ...state,
      addSubscription,
      updateSubscription,
      removeSubscription,
      pauseSubscription,
      renewSubscription,
      importData,
      loadDemo,
      reset,
      setBudget,
      setCurrency,
      setTheme,
      toggleTheme,
      setAnalysis,
      decide,
      addChat,
      setChat,
    }),
    [
      state,
      addSubscription,
      updateSubscription,
      removeSubscription,
      pauseSubscription,
      renewSubscription,
      importData,
      loadDemo,
      reset,
      setBudget,
      setCurrency,
      setTheme,
      toggleTheme,
      setAnalysis,
      decide,
      addChat,
      setChat,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
