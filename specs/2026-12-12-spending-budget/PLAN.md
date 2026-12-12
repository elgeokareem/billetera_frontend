---
title: "Implementation Plan: Spending Budget"
change: spending-budget-frontend-1
type: feature
spec: ./SPEC.md
issue: none
created: 2026-12-12
updated: 2026-12-12
sdd_version: 7.3.0
---

# Implementation Plan: Spending Budget

**Spec:** [SPEC.md](./SPEC.md). The product decisions, behaviour B1-B6 and the acceptance criteria are there.

**Precondition:** the backend SPEC (`../../backend/specs/2026-12-12-spending-budget/`) is merged and deployed, so `../backend/docs/openapi/openapi.json` has the `/budget` routes.

Rules:

- Never commit. Never open, read, `cat`, `grep` or print `.env` or any `.env.*` file.
- Change only the files below plus the regenerated `src/modules/shared/api-schema.d.ts`. If something else seems to need a change, stop and say so in the report.

## Steps

1. `pnpm api:generate` — the committed `src/modules/shared/api-schema.d.ts` gains the budget paths and `budget.BudgetResponse`.
2. `src/modules/planning/budget.ts` — `cycleStart` and `daysLeftInCycle` exactly as the SPEC's design, with the house comment style.
3. `src/modules/planning/budget.test.ts` — one `it` per case: mid-cycle, one rolled-over boundary (30 days / 14), two rollovers, future start, `daysLeftInCycle` day 0 / last day, and the DST case (a cycle started 2026-09-05 with `cycle_days: 1` across 2026-09-06, asserting the 01:00 local start the zone forces, the convention pinned in `movements/search.test.ts`).
4. `src/modules/planning/hooks.ts` — `budgetQuery`/`useBudget` (404 → `null`, modelled on `session.ts`), `useSaveBudget` (PUT, invalidates the budget key), `useDeleteBudget` (DELETE, same). Follow `modules/binance/hooks.ts` for the mutation + invalidate shape and the `getApiErrorKey` error path.
5. `src/modules/planning/PlanningPage.tsx` — the form of the SPEC's B3: `useForm` with the three fields, validation messages through the new `planning.*` keys, the start day sent as `apiInstant(new Date(y, m, d))`, toasts (`toast.success`) on save and remove, and the subtle red Remove button (`variant="subtle" color="red"`, the drawer's pattern) shown only when a budget exists.
6. `src/routes/_app/planning.tsx` — `createFileRoute("/_app/planning")` with `component: PlanningPage`, exactly the shape of `settings.tsx`.
7. `src/modules/shared/components/AppLayout.tsx` — the nav entry between Categories and Settings.
8. `src/modules/dashboard/BudgetCard.tsx` — the SPEC's B4/B5: both `useMovementTotals` calls before any early return (`enabled` on the budget's presence), the two windows built with `apiInstant`, `spendingBreakdown(...).total` for each sum, `big.js` for allowance (`div(cycleDays).round(2)`) and remaining (`minus(spent).round(2)`), `Progress` bars (accent, red past 100%), `Sensitive` on every amount, the `notPriced` note when `unpricedCount > 0`, and the future-start state.
9. `src/modules/dashboard/DashboardPage.tsx` — mount `<BudgetCard now={now} timeZone={timeZone} />` immediately above the grid that holds `SpendingCard` and `HoldingsCard`.
10. `src/locales/en.json` + `es.json` — the SPEC's keys, exact texts:

| key | en | es |
|---|---|---|
| `nav.planning` | Planning | Planificación |
| `planning.title` | Planning | Planificación |
| `planning.amount` | Budget amount | Monto del presupuesto |
| `planning.cycleDays` | Cycle (days) | Ciclo (días) |
| `planning.cycleDaysHint` | Two weeks is 14 days | Dos semanas son 14 días |
| `planning.startsOn` | Starts on | Empieza el |
| `planning.save` | Save budget | Guardar presupuesto |
| `planning.remove` | Remove budget | Quitar presupuesto |
| `planning.saved` | Budget saved. | Presupuesto guardado. |
| `planning.removed` | Budget removed. | Presupuesto quitado. |
| `planning.amountInvalid` | Enter a positive amount with at most two decimals | Ingresa un monto positivo con a lo más dos decimales |
| `planning.cycleInvalid` | The cycle must be 1 to 365 days | El ciclo debe ser de 1 a 365 días |
| `dashboard.budget.title` | Budget | Presupuesto |
| `dashboard.budget.daily` | Today | Hoy |
| `dashboard.budget.cycle` | Cycle | Ciclo |
| `dashboard.budget.daysLeft_one` | {{count}} day left | Queda {{count}} día |
| `dashboard.budget.daysLeft_other` | {{count}} days left | Quedan {{count}} días |
| `dashboard.budget.startsFuture` | Starts {{date}} | Empieza el {{date}} |

## Checks

```sh
pnpm verify
git status --short
```

`pnpm verify` covers `api:check` against the backend's OpenAPI file, lint, the tests and the build. `git status --short` must list only the files above plus the spec folder and the regenerated schema.

## Report back

The outputs of the checks, and anything that had to deviate from this plan.

## Live check (after deploy, with a real budget)

Set $200 / 14 days starting today: the card appears above Spending with `$0 / $14.29` and `$200 / $200`. Mark a category "not counting" with a movement inside the cycle: the numbers don't move. Spend through the day: the daily line climbs. Reload tomorrow: the days-left drops and the daily line resets at midnight, local time.
