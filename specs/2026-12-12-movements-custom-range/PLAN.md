---
title: "Implementation Plan: Movements Custom Range"
change: movements-custom-range-1
type: feature
spec: ./SPEC.md
issue: none
created: 2026-12-12
updated: 2026-12-12
sdd_version: 7.3.0
---

# Implementation Plan: Movements Custom Range

**Spec:** [SPEC.md](./SPEC.md). Rules B1-B6, the design and the acceptance criteria are there. This plan gives the order and the exact edits.

Rules:

- Never commit. Never open, read, `cat`, `grep` or print `.env` or any `.env.*` file.
- Change only the files below. If something else seems to need a change, stop and say so in the report.

One phase, about 120 changed lines, 6 files.

## Steps

1. `pnpm add @mantine/dates@^9.7.3 dayjs@^1.11.23` (regular dependencies, like `@mantine/charts`).
2. `src/modules/movements/search.ts`: `pickedRange(start, end)` and `pickerDays(search)` beside `presetRange`, with the SPEC's comments.
3. `src/modules/movements/search.test.ts`: one `describe("picked range")` — normal range, single day, month rollover (Jan 31 → Feb 2), the Santiago September DST midnight, and the `pickerDays` round trip against `presetRange("last90Days")`.
4. `src/modules/movements/MovementFilters.tsx`: import `@mantine/dates/styles.css`; in the Dates group, keep the chips, drop the passive custom chip, and add the `DatePickerInput type="range"` (`allowSingleDateInRange`, `clearable`, placeholder `movements.dates.custom`, aria-label the same) whose value is `pickerDays(search)`. On change: both days → `{ ...search, ...pickedRange(days) }`; cleared → `withoutKey(search, "from")`.
5. `src/modules/shared/i18n.ts`: `import dayjs from "dayjs"`, `import "dayjs/locale/es"`, and a `languageChanged` listener that sets `dayjs.locale(language === "es" ? "es" : "en")`.
6. Locales: `movements.dates.custom` — "Custom range" / "Rango personalizado".

## Checks

```sh
pnpm verify
git status --short
```

`git status --short` must list only the files above plus `package.json`/`pnpm-lock.yaml` and the spec folder.

## Browser check

1. Open Movements, expand the filters, and pick Sep 1 → Sep 30: the URL, the list, the chart, the totals and the export link all carry the range; no chip highlighted; the chips row shows the removable date chip.
2. Pick one day twice (single-day range), clear with the picker's X, clear with All, and pick a preset over a custom range.
3. Toggle ES: the calendar turns Spanish; back to EN it turns English again.

## Implementation State

Implemented on 2026-12-12, uncommitted.

- Checks: `pnpm verify` passes — api:check, lint (clean), tests (40 files, **578 tests**, the picked-range describe included), and the build (the PWA still emits `sw.js`).
- Deviations found while building:
  1. `@mantine/dates` first resolved to 9.9.1, while core/charts/hooks are locked at 9.7.4 — Mantine packages must share one version — so it is pinned to `^9.7.4` and the lockfile resolves 9.7.4. `dayjs` resolved to 1.11.23 as planned.
  2. The mirror-effect for syncing the picker with outside range changes fails the new `react-hooks/set-state-in-effect` rule. Reading Mantine's source settled the design without any local state: the calendar keeps the first clicked day in its **internal** `pickedDate` state (so a controlled value built from the URL alone is fine), and the picker is **remounted with a key on the URL range**, which resets a stale in-progress pick when the range changes from elsewhere. The popover closing after a complete pick is the accepted trade.
  3. Mantine 9's declared `onChange` type names strings (`DateStringValue`), but its calendar emits `Date` objects at runtime (`use-dates-state` calls `setValue` with Dates) — the handler reads each end with `new Date(day)`, which takes both, so no bet on either.
  4. `pickerDays` first returned `to − 1ms` as the last day, which is that day's 23:59:59.999 — the right day for the picker but the wrong instant for equality. It now normalizes to the day's local midnight.
- The Santiago DST-midnight test passed as written: 2026-09-06 has no 00:00 local (the clocks jump at midnight), so that day's range starts at 01:00, and the test pins the fact.
- **Regression after the dependency update, fixed 2026-12-12:** Mantine 9.9's `use-dates-state` gained an effect that resets its internal in-progress pick whenever the controlled value is empty or complete. The shipped design fed the picker a value built from the URL only — which stays empty until the range completes — so the effect wiped the first clicked day and no range could ever finish (days "didn't respond"). The fix: the component holds the pick in local state and echoes it as the picker's value, committing to the URL only on a whole range or a clear, with the render-phase synced-key reset for outside changes (the effect-free form the `react-hooks/set-state-in-effect` rule accepts; the `key` remount is gone). Verified empirically: a jsdom harness (jsdom 27, Mantine 9.9.1) drives the old design to 0 commits and the new one to a complete range.
- The browser check is left for the user, with the steps above.
