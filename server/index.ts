import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { analyse, chat } from "./ai.js";

const app = express();
const PORT = Number(process.env.API_PORT || 3101);
app.use(express.json({ limit: "256kb" }));

// Simple per-IP throttle so the AI endpoints stay usable.
const hits = new Map<string, { count: number; reset: number }>();
function throttle(limit: number, windowMs: number) {
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const key = req.ip || "anon";
    const now = Date.now();
    const entry = hits.get(key);
    if (!entry || entry.reset < now) {
      hits.set(key, { count: 1, reset: now + windowMs });
      return next();
    }
    entry.count += 1;
    if (entry.count > limit) {
      res.status(429).json({ error: "You're going a little fast. Please try again in a minute." });
      return;
    }
    next();
  };
}

app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.post("/api/analyse", throttle(12, 60_000), async (req, res) => {
  const { subscriptions, budget, currency } = req.body ?? {};
  try {
    const result = await analyse(subscriptions, budget, currency);
    res.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Something went wrong.";
    console.error("[analyse]", message);
    res.status(502).json({ error: friendly(message) });
  }
});

app.post("/api/chat", throttle(30, 60_000), async (req, res) => {
  const { subscriptions, budget, currency, messages } = req.body ?? {};
  if (!Array.isArray(messages) || messages.length === 0) {
    res.status(400).json({ error: "Ask me a question first." });
    return;
  }
  try {
    const reply = await chat(subscriptions, budget, currency, messages);
    res.json({ reply });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Something went wrong.";
    console.error("[chat]", message);
    res.status(502).json({ error: friendly(message) });
  }
});

function friendly(message: string): string {
  if (/timed out|aborted/i.test(message)) return "The AI took too long to answer. Please try again.";
  if (/configured/i.test(message)) return "The AI service isn't configured yet. Please try again later.";
  if (/could not be read/i.test(message)) return "The AI sent an answer I couldn't read. Please try again.";
  if (/upstream 429/i.test(message)) return "The AI is busy right now. Please try again in a moment.";
  return "I couldn't finish that analysis. Please try again.";
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
if (process.env.NODE_ENV === "production") {
  const dist = path.resolve(__dirname, "../../dist/public");
  app.use(express.static(dist));
  app.get("*", (_req, res) => res.sendFile(path.join(dist, "index.html")));
}

app.listen(PORT, "0.0.0.0", () => {
  console.log(`SubSense API listening on http://127.0.0.1:${PORT}`);
});
