---
title: Spending Budget
spec_type: tech
type: feature
status: draft
domain: Portfolio
issue: none
created: 2026-12-12
updated: 2026-12-12
sdd_version: 7.3.0
---

# Spending Budget

## Problem

Presupuesto diario: the user sets an amount with a cycle length and a start day, it resets every cycle, and the dashboard answers two questions above the spending and holdings cards — how much was spent today against the daily allowance, and how much remains of the cycle total. A new Planning section manages the budget.

The backend SPEC (`../../backend/specs/2026-12-12-spending-budget/`) stores exactly one budget row per user (`GET`/`PUT`/`DELETE /budget`). **This change must be built after that one is on `main`** — the first step regenerates the API types from its OpenAPI file. Spent amounts need **no new endpoint**: `GET /movements/totals` with the app's spending filters, `counted_only=true` (the categories' not-counting flags apply server-side) and the window's `from`/`to` is the same query the dashboard's SpendingCard runs, with the window swapped for the cycle's.

## Product decisions (the user's, from the chat)

- The budget counts what the app counts as spending — categories marked "not counting" (rent, savings…) never touch it.
- The user picks the start day and the cycle length; every length is allowed (14 days = 2 weeks).
- The card shows, in the user's format: **daily** `$40 / $80` — spent today vs. the allowance (amount ÷ cycle days) — and **cycle** `$150 / $200` — remaining vs. total, with the days left.
- One budget, current cycle only; no history (out of scope).

## Behaviour

| # | Rule |
|---|------|
| B1 | `useBudget()` reads `GET /budget`: the row, or `null` on 404, `undefined` while loading. Mutations `PUT`/`DELETE /budget` mirror the Binance hooks' axios + invalidate pattern. |
| B2 | Cycle math is pure and local-calendar: the cycle in effect starts at `started_at`'s day advanced by whole `cycle_days` steps to the latest boundary ≤ today. All day arithmetic uses local calendar days (the house rule), never 24-hour chunks, so DST midnights behave like everywhere else in the app. |
| B3 | The Planning page (`/planning`, nav "Planning", guarded like every `_app` page) holds one form: amount (decimal, positive, ≤ 2 decimals, ≤ 10 digits), cycle days (integer 1–365), start day (`DatePickerInput`, default today). Save PUTs — the start day is sent as its **local midnight** instant (`apiInstant`). An existing budget prefills; a subtle red Remove button DELETEs it. Toasts on save/remove, the house toastify style. |
| B4 | The dashboard's `BudgetCard` mounts above the Spending/Holdings grid and renders **nothing** while the budget is loading or absent. With a budget it runs two totals queries (`enabled` only when the budget exists): the cycle window (`from` = cycle start, `to` = now) and today's window (`from` = local midnight, `to` = now), both `...SPENDING_FILTER, group_by: "category", counted_only: "true", tz` — then `spendingBreakdown(rows).total` is the spent sum. |
| B5 | The card shows the daily line (spent today / allowance, a progress bar that turns red past 100%), the cycle line (remaining / total, its bar), the days left (today counts), and, when the window has unpriced rows, the same dimmed "no price for some" note the SpendingCard uses. A future start day shows the full budget with "Starts {date}" instead of the days left. |
| B6 | Every amount renders behind `Sensitive`, is a full-precision decimal string, and is computed with `big.js` (`div`/`minus`, `.round(2)` for display) — never `number`. |

## Design

- `src/modules/planning/budget.ts` (pure, no React): `cycleStart(startedAt: Date, cycleDays: number, now: Date): Date` and `daysLeftInCycle(startedAt: Date, cycleDays: number, now: Date): number` (today counts; a future start leaves the full cycle). Day arithmetic: `Date.UTC(y, m, d)` indices and `new Date(y, m, d + n)` stepping, the pattern of `presetRange` in `movements/search.ts`.
- `src/modules/planning/hooks.ts`: the query and mutations of B1, modelled on `modules/binance/hooks.ts` and the null-on-missing read of `modules/shared/session.ts`.
- `src/modules/planning/PlanningPage.tsx`: Mantine `useForm` as in `CredentialsForm`; `useState(() => new Date())` for `now`, the house pattern.
- `src/routes/_app/planning.tsx` (`createFileRoute("/_app/planning")`, component only — the guard is `_app`'s); nav entry `{ to: "/planning", labelKey: "nav.planning" }` between Categories and Settings in `AppLayout.tsx`.
- `src/modules/dashboard/BudgetCard.tsx`: props `now, timeZone` like `SpendingCard`; a `Paper` in the house card style; Mantine `Progress` bars.
- Locales: `nav.planning`; the `planning.*` keys; `dashboard.budget.*` keys (title, daily, cycle, daysLeft with `_one`/`_other`, startsFuture). Reuses `dashboard.spending.notPriced` as-is.

## Acceptance criteria

- With $200 / 14 days started 10 days ago and $50 spent in the cycle ($10 of it today): the card reads `$10 / $14.29` daily and `$150 / $200` cycle, with 4 days left (days 10–13 inclusive are left: days since cycle start count from 0).
- Rent in a not-counting category never moves the numbers; a split portion in one doesn't either (`counted_only` handles both).
- Planning saves a new budget and the card appears without a reload; editing replaces it; Remove clears it and the card disappears.
- A start day in the future shows "Starts …" with the full cycle and no days left; a cycle rolls over on its boundary (started 30 days ago with a 14-day cycle → the cycle began 2 days ago, 12 days left).
- The suite passes with the pinned `America/Santiago` zone, including a case that crosses the 2026-09-06 DST midnight.
- `pnpm verify` passes, `api:check` included, with the regenerated `api-schema.d.ts` committed.

## Open questions

None.
