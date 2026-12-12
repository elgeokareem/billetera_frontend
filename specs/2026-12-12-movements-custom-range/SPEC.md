---
title: Movements Custom Range
spec_type: tech
type: feature
status: draft
domain: Portfolio
issue: none
created: 2026-12-12
updated: 2026-12-12
sdd_version: 7.3.0
---

# Movements Custom Range

## Problem

The movements view understands a custom date range end to end — `from`/`to` are validated URL params (`search.ts`), the API query and the CSV export take them, and the chips row can even remove one — but there is **no way to create one from the UI**. The Dates group offers All / This month / Last month / Last 90 days only, and a hand-edited URL is the only path to any other range. The passive "custom" chip that appears for such a range is a symptom, not a feature.

The user's choice: keep the current options as they are, and add a **Custom range** control that opens a date picker.

## Behaviour

| # | Rule |
|---|------|
| B1 | The Dates group keeps its chips unchanged (All, This month, Last month, Last 90 days). Below them sits a range picker (`@mantine/dates` `DatePickerInput type="range"`, clearable), which is the custom-range control. |
| B2 | Picking two days sets `from`/`to` in the URL exactly like a preset does: `from` is the first day's local midnight, `to` is the **day after** the last picked day's local midnight (exclusive end, the app's existing convention). A single-day range is allowed (both picks on the same day). The picker is the replacement for the passive custom chip, and it shows the days of whatever range is active — including a preset's. |
| B3 | Clearing the picker removes `from`/`to`, the same as the All chip. Clicking All while a custom range is active clears it too. A preset chosen over a custom range replaces it. |
| B4 | The range flows everywhere `from`/`to` already flow: the list, the totals and charts above it, and the CSV export. No other filter, chip or the chart's own bucket control changes. |
| B5 | The calendar speaks the app's language: switching EN/ES switches the month and weekday names (dayjs locale, synced from the existing `languageChanged` hook). |
| B6 | Time rules are unchanged: days are decided by the browser's calendar (the app's convention), instants are sent as Z, and an inverted range still can't exist (the picker only produces ordered pairs). |

## Design

- `@mantine/dates@^9.7.3` (styles imported in `MovementFilters.tsx`, like the charts pattern) and its peer `dayjs@^1.11.23`, both regular dependencies.
- `src/modules/movements/search.ts` gains two pure helpers beside `presetRange`:
  - `pickedRange(start, end)` → `{ from, to }` API instants of the picked local days (B2).
  - `pickerDays(search)` → `[Date, Date] | undefined` for the picker's display: the first day, and the day before `to` (the last included day).
- `MovementFilters.tsx`: the Dates `FilterGroup` renders the chips then the picker; the picker's value is `pickerDays(search)`, its change writes `pickedRange` or clears. The passive custom chip is removed (B2); `rangeLabel` stays for the removable chips row (`chips.ts`).
- `src/modules/shared/i18n.ts`: a `languageChanged` listener sets `dayjs.locale` ("es" or "en"), so the calendar follows the EN/ES toggle from the first paint.
- Locales: `movements.dates.custom` ("Custom range" / "Rango personalizado") as the picker's placeholder.

Out of scope: named saved ranges, presets beyond the three, time-of-day precision, and the movements chart's own bucket control.

## Acceptance criteria

- Given the filters open, when the user picks Sep 1 and Sep 30 in the picker, then the URL holds `from`/`to` as those local midnights, no chip is highlighted, the list/chart/totals/export all follow the range, and the chips row shows a removable date chip.
- Given that range, when the user picks the same day twice, then it is a single-day range.
- Given a custom range, when the user clicks All (or the picker's clear button), the range is gone.
- Given a preset active, when the user picks two days, then the preset chip un-highlights and the new range applies.
- In ES, the calendar's month and weekday names are Spanish; switching to EN switches them back.
- `pnpm verify` passes, with unit tests for the two helpers under the pinned `America/Santiago` zone, including month rollover, a single day, and the September DST midnight.

## Open questions

None. The interaction (a picker button beside the unchanged chips) is the user's choice from the chat.
