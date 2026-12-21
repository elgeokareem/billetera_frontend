---
title: "Implementation Plan: Budget Number Colors"
change: budget-number-colors-1
type: feature
spec: ./SPEC.md
issue: none
created: 2026-12-21
updated: 2026-12-21
sdd_version: 7.3.0
---

# Implementation Plan: Budget Number Colors

**Spec:** [SPEC.md](./SPEC.md). Product decisions, behaviour B1-B6 and the acceptance criteria are there.

Rules:

- Never open, read, `cat`, `grep` or print `.env` or any `.env.*` file.
- Change only the files below plus the spec folder. If something else seems to need a change, stop and say so.
- TDD: every new behaviour has a test that fails before the implementation.
- The user asked for the finished change to be committed and pushed.

## Steps

- [x] 1. `src/modules/dashboard/budgetCard.test.ts` — write the failing `budgetTone` tests first: 0% / 49.99% green, 50% / 80% yellow, 80.01% / over 100% red, and zero-limit cases (zero spent green, positive spent red).
- [x] 2. Run `pnpm test src/modules/dashboard/budgetCard.test.ts` and confirm `budgetTone` is missing.
- [x] 3. `src/modules/dashboard/budgetCard.ts` — add `BudgetTone` and `budgetTone(spent, limit)` using `big.js` decimal arithmetic per B3.
- [x] 4. Run the helper tests and confirm they pass.
- [x] 5. `src/modules/dashboard/BudgetCard.test.tsx` — update the amount queries for the new inline left-hand element and add the failing color tests: sample budget (`$10.00` yellow at ~70% used, `$150.00` green at 25% used, right-hand amounts uncolored), future start (both green), over-budget rows red, masked balances keep the row tones.
- [x] 6. Run `pnpm test src/modules/dashboard/BudgetCard.test.tsx` and confirm the color expectations fail.
- [x] 7. `src/modules/dashboard/BudgetCard.tsx` — in `BudgetFigures`, compute `dailyTone = budgetTone(spentToday, dailyAllowance)` and `cycleTone = budgetTone(diff(total, remaining), total)`; wrap only each left `<Sensitive>` in `<Text component="span" c={tone}>`; import `diff` from `../shared/money`.
- [x] 8. Run `pnpm test src/modules/dashboard/BudgetCard.test.tsx` and confirm all card tests pass.
- [x] 9. Run `pnpm verify` and confirm API check, lint, all tests and build pass.
- [x] 10. Update `specs/INDEX.md` to link the plan; then commit the spec, plan, code and tests, and push to `origin/main`.

## Checks

```sh
pnpm test src/modules/dashboard/budgetCard.test.ts
pnpm test src/modules/dashboard/BudgetCard.test.tsx
pnpm verify
git status --short
```

`pnpm verify` covers the API schema check, lint, the tests and the build. `git status --short` must list only the files above plus the spec folder before committing.
