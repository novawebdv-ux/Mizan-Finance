# Mizan

A premium personal finance web app for students to track daily expenses, understand spending habits, and reach savings goals.

## Run & Operate

- `pnpm --filter @workspace/mizan run dev` — run the Mizan frontend (uses PORT env var)
- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + TailwindCSS + Framer Motion + Recharts
- Routing: Wouter
- Data persistence: localStorage (no backend needed)
- Dark mode: next-themes
- i18n: custom (English / Français / العربية with RTL support)

## Where things live

- `artifacts/mizan/` — the Mizan React app
- `artifacts/mizan/src/lib/storage.ts` — typed localStorage helpers (expenses, income, goals, recurring)
- `artifacts/mizan/src/lib/analytics.ts` — pure computation functions (totals, score, insights, predictions)
- `artifacts/mizan/src/lib/i18n.tsx` — translation dictionaries + I18nProvider + useI18n hook
- `artifacts/mizan/src/components/theme-provider.tsx` — dark/light mode ThemeProvider
- `artifacts/mizan/src/components/layout.tsx` — sidebar (desktop) + bottom nav (mobile)
- `artifacts/mizan/src/pages/dashboard.tsx` — main dashboard with animated counters
- `artifacts/mizan/src/pages/expenses.tsx` — timeline expense feed
- `artifacts/mizan/src/pages/analytics.tsx` — Recharts charts + smart insights
- `artifacts/mizan/src/pages/goals.tsx` — savings goals tracker
- `artifacts/mizan/src/pages/settings.tsx` — income, recurring, language, theme

## Architecture decisions

- All data lives in localStorage — no backend, no database, works offline
- i18n is a custom context-based system supporting RTL Arabic via `document.dir`
- Financial score is computed from spending % of monthly income (Excellent/Good/Warning/Dangerous)
- Sample data is seeded on first load if localStorage is empty
- Currency displayed as "1,500 DZD" (Algerian Dinar)

## Product

Mizan helps students track every expense, understand where money goes via smart analytics, set savings goals, manage recurring expenses, and get warned before overspending. Supports English, French, and Arabic (RTL).

## User preferences

- Currency: DZD (Algerian Dinar)
- Target users: university students
- No emojis in the UI
- Supports Arabic RTL layout

## Gotchas

- `i18n.tsx` must stay as `.tsx` (not `.ts`) because it contains JSX for the Provider component
- When adding new translation keys, add them to all three dictionaries (en, fr, ar) in `i18n.tsx`
- Dark mode toggle uses `next-themes` ThemeProvider — wrap new pages with the existing layout

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
