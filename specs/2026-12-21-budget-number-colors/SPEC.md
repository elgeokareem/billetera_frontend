---
title: Budget Number Colors
spec_type: tech
type: feature
status: draft
domain: Portfolio
issue: none
created: 2026-12-21
updated: 2026-12-21
sdd_version: 7.3.0
---

# Budget Number Colors

## Problem

The dashboard's Budget card has two rows — **Today** (`spent / daily allowance`) and **Cycle** (`remaining / total`) — and both left-hand amounts render in the same neutral text color. There is no at-a-glance signal of how much of the allowance or budget is used until the user reads the numbers or the progress bar. The user wants the left-hand number in each row colored by usage: 0–50% green, 50–80% yellow, over 80% red.

## Product decisions (the user's, from the chat)

- Only the left-hand amount in each row is colored: `spentToday` on Today and `remaining` on Cycle. The `/` and the right-hand amount keep the row's current text color.
- The percentage is **budget used**, not the left number's literal share of the total. The user confirmed this for the Cycle row, whose left number is what remains:
  - Today: `spentToday ÷ dailyAllowance`.
  - Cycle: `(total − remaining) ÷ total` (the amount spent in the cycle ÷ total budget).
- Thresholds: under 50% green, 50% through 80% inclusive yellow, above 80% red. Exactly 50% and exactly 80% are yellow; red starts above 80%.
- The colors are Mantine's standard `green`, `yellow` and `red` text colors, the same in every theme scheme (not the scheme accents).
- Progress bars, labels and right-hand amounts are not changed.

## Behaviour

| # | Rule |
|---|------|
| B1 | The Today row wraps only its left-hand `<Sensitive>{formatUsd(spentToday)}</Sensitive>` in a colored inline element; the `/` and `<Sensitive>{formatUsd(dailyAllowance)}</Sensitive>` keep the row's default color. Its tone comes from `budgetTone(spentToday, dailyAllowance)`. |
| B2 | The Cycle row wraps only its left-hand `<Sensitive>{formatUsd(remaining)}</Sensitive>` in a colored inline element; the `/` and `<Sensitive>{formatUsd(total)}</Sensitive>` keep the row's default color. Its tone comes from `budgetTone(diff(total, remaining), total)`, so a future start (`remaining === total`, 0% used) is green, and an over-spent cycle (`remaining < 0`, over 100% used) is red. |
| B3 | `budgetTone(spent, limit)` is pure and uses `big.js` decimal arithmetic, never JavaScript `number`: `percent = spent × 100 ÷ limit`; `< 50` is `green`, `50 ≤ percent ≤ 80` is `yellow`, `> 80` is `red`. When `limit` is zero, zero `spent` is `green` and any positive `spent` is `red` (the case where a tiny budget's rounded daily allowance is `$0.00`). |
| B4 | The Budget card's progress bars, row labels, right-hand amounts, days-left text, future-start text, unpriced note, skeleton and error states are unchanged. A future start uses the same two rows and therefore gets the same colors (both green at 0% used). |
| B5 | Coloring works behind `Sensitive`: the amount slot keeps its tone whether the balance is shown or masked, and no hidden amount is exposed. |
| B6 | No API, endpoint, dependency or translation key changes. The card's existing `spentToday`, `dailyAllowance`, `remaining` and `total` figures are enough. |

## Design

- `src/modules/dashboard/budgetCard.ts`: add `export type BudgetTone = "green" | "yellow" | "red"` and `budgetTone(spent: string, limit: string): BudgetTone` per B3, using `big.js` (or the `money.ts` helpers built on it). `budgetCardView` is unchanged.
- `src/modules/dashboard/BudgetCard.tsx`: in `BudgetFigures`, compute `dailyTone = budgetTone(spentToday, dailyAllowance)` and `cycleTone = budgetTone(diff(total, remaining), total)` and wrap only each row's left `<Sensitive>` in a `<Text component="span" c={tone}>` (or equivalent inline colored text) inside the existing amount `<Text>`. Use `diff` from `shared/money`.
- Tests:
  - `src/modules/dashboard/budgetCard.test.ts`: `budgetTone` cases — 0%, 49.99% green; 50% and 80% yellow; 80.01% and over 100% red; zero-limit zero-spend green and zero-limit positive-spend red.
  - `src/modules/dashboard/BudgetCard.test.tsx`: the sample budget ($200 / 14 days, $50 spent in the cycle, $10 today) shows `$10.00 / $14.29` with the left `$10.00` yellow and the right `$14.29` default; `$150.00 / $200.00` with the left `$150.00` green (25% used) and the right `$200.00` default; future-start rows are green; an over-budget Today amount is red. Assert the tone on the left amount's element and that the right-hand amount has no tone.

## Acceptance criteria

- With $200 / 14 days started 10 days ago, $50 spent in the cycle ($10 of it today), the Today row colors only `$10.00` yellow (70% used) and the Cycle row colors only `$150.00` green (25% used); the slashes and right-hand amounts stay default, and the progress bars look as before.
- Tone thresholds hold at the boundaries: 49.99% green, 50% yellow, 80% yellow, 80.01% and over 100% red.
- An over-spent Today row or a negative Cycle remaining is red; a future start shows both left amounts green.
- Green/yellow/red stay the same colors in Forest, Ocean, Grape, Amber and Graphite.
- With balances hidden, both rows still mask the amounts and keep the same tones.
- The existing BudgetCard tests and the new tone tests pass, and `pnpm verify` is green.

## Open questions

None. The boundary reading (50% and 80% are yellow, red above 80%) and the Cycle usage direction (spent ÷ total) are recorded in the product decisions above.
