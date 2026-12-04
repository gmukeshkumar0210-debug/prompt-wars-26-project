# SubSense

**Every game and app subscription, in one place.**

SubSense is a mobile-first web app that tracks game and app subscriptions, warns you before renewals and free trials turn into charges, and uses Gemini to find wasted spending. All personal data stays in the browser's `localStorage` — there is no account and no server-side database.

## What's inside

| Area | What it does |
| --- | --- |
| **Landing** | Hero with "Get started" and "Try demo", feature highlights, how-it-works and pricing teaser. |
| **Dashboard** | Animated monthly/yearly spend counters, active count, next three renewals with countdown badges, category donut, six-month bar chart and a budget strip. |
| **Subscriptions** | Card library with search, category/status filters, sorting, add/edit/delete, pause/resume, one-tap "Mark renewed" (advances the renewal by the billing cycle), quick-add presets (Xbox Game Pass, PlayStation Plus, Nintendo Switch Online, Netflix, Spotify, YouTube Premium, ChatGPT Plus, Canva, Adobe, Coursera, Notion, Prime Video), trial tracker with a 2-day alert, CSV export and demo data. |
| **AI Advisor** | "Analyse my subscriptions" sends the saved list to Gemini and renders structured tips (unused, overlap, cheaper alternative, bundle, yearly saving, trial, budget) with Keep/Cancel decisions. Ask-Penny chat answers using the same saved data. |
| **Calendar** | Month grid with renewal markers, day details, notification centre for the next 30 days and trial warnings. |
| **Budget** | Monthly limit with a progress bar that turns amber at 75% and red at 90%, safe-to-spend-per-week and days-left insights, category split, most expensive services, and JSON backup/restore. |
| **Pricing** | Sample Free / Pro / Family plans, monthly-yearly toggle with saving, and a feature comparison table. |

Extras: currency selector (INR default, USD/EUR/GBP/AED conversion), dark/light themes, responsive sidebar (desktop) and bottom tab bar (mobile), skeleton/"Penny is thinking" states, friendly errors with retry, a confirm-guarded reset, action toasts for every change, and "mark renewed" straight from the notification centre.

The app is an installable PWA: the manifest, icons and a small service worker ship in `public/`, so on mobile you can "Add to Home Screen" and reopen the shell offline (your data already lives on the device). Recharts is lazy-loaded so the dashboard paints before the charts arrive, and AI analysis/chat decisions are kept alongside the subscriptions.

## Stack

- **Frontend:** React 19, Vite 6, Tailwind CSS 4, wouter, Framer Motion, Recharts, lucide-react.
- **Backend:** Express with two JSON endpoints (`POST /api/analyse`, `POST /api/chat`).
- **AI:** Gemini (`gemini-3.8-flash`) through the platform's OpenAI-compatible proxy. The analysis uses a strict JSON schema; chat returns plain text.
- **Storage:** browser `localStorage` under the key `subsense.v1`.

## Run locally

```bash
pnpm install
pnpm dev      # Vite on :3100, API on :3101
pnpm build    # client build + server compile
pnpm start    # production server on :3101 (serves dist/public)
```

## AI configuration

API keys are **never hard-coded**. The server reads, in order:

- `MANUS_API_URL` + `MANUS_API_KEY` (Manus Webdev hosts), or
- `OPENAI_API_BASE` + `OPENAI_API_KEY` (sandbox OpenAI-compatible proxy).

Optional: `AI_MODEL` overrides the model name, `API_PORT` overrides the API port. Missing credentials produce a friendly error in the UI, never a crash.

## Notes

- Prices are stored in INR and converted for display with fixed indicative rates.
- Pricing-page plans are samples for this demo product; no payment is taken.
- The AI only suggests. Cancelling a tip pauses the subscription in SubSense and records the decision; the student/user still cancels with the provider.
