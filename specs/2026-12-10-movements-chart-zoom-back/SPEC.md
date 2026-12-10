---
title: Movements Chart Zoom Back and Tooltip Order
spec_type: tech
type: bugfix
status: draft
domain: Portfolio
issue: none
created: 2026-12-10
updated: 2026-12-10
sdd_version: 7.3.0
---

# Movements Chart Zoom Back and Tooltip Order

## Problem

Picking a bar in the Movements chart narrows the page's date filter to that bar's period. The chart then re-buckets itself
from the new range (a month becomes days, a week becomes days), so the picked bar usually disappears and the viewer has no
visible way back. Browser Back restores the previous URL, but nothing in the chart says so. The one case where the picked
bar survives, zooming into a single day, clicking it again does nothing.

In By category mode, the hover summary lists the series in the chart's draw order, which is the whole range's total order.
Within one period that order can be wrong: a category with a larger amount in the hovered period can sit below a smaller
one, so the summary doesn't read largest first.

Builds on [Movements Chart](../2026-11-14-movements-chart/SPEC.md) (B9) and
[Movements Pie Chart](../2026-11-25-movements-pie-chart/SPEC.md).

## Behaviour

**B1. One-level zoom.** `MovementsChart` remembers a zoom while it is active: the dates the last bar click applied
(`applied`) and the dates it replaced (`previous`). It lives in component state, not in the URL and not in storage, so a
reload starts clean. A new pick while a zoom is active replaces `previous` with the current dates: Back steps one level at a
time, never straight to the first view.

**B2. Click the bar again.** The bar click handler uses a pure `barClick(periodStart, period, search, zoom)`
(`src/modules/movements/chart.ts`):
- It computes the bar's range with the existing `barRange`, clamped to the current dates.
- When that range covers the same instants as the current `from`/`to`, the clicked bar *is* the active zoom. The click
  restores `zoom.previous` instead of re-applying the bar, and clears the zoom. This is the single-day case, where the
  picked bar is the whole chart.
- Any other bar applies its range and starts a new zoom whose `previous` is the current dates.

**B3. Back control.** While a zoom is active, the chart header offers a subtle "Back to previous range" button, before
Hide/Show chart, `mih={44}` like the other header controls. It restores `zoom.previous` and clears the zoom. It shows with
both Bars and Pie, since both read the zoomed date filter.

**B4. Staleness.** A zoom is active only while the search's dates equal `applied` by instant, not by text: an offset and
its UTC form match (the same rule as `chartPeriod` and `barRange`). Any other change to `from`/`to` (a preset, a chip,
Clear all, browser Back or Forward) deactivates it, so the button can never restore dates from an old view. The stale
values stay in state until the next pick overwrites them; they are never read.

**B5. Restoring an open range.** A previous range may have no `from`, no `to`, or neither (no date filter at all). The page
callback applies missing ends by removing them, so Back can return to the unfiltered last-12-months chart.

**B6. Browser Back.** Unchanged: each pick is still a history push, so Back restores the previous filters exactly as today.
The Back control is an additional, discoverable path, not a replacement.

**B7. Tooltip order.** In By category mode, the hover summary lists the series by the hovered period's amount, largest
first. It compares the exact decimal strings with `compare` from `money.ts`, never the numbers the bars are drawn with.
A tie keeps the series order (the sort is stable), and a missing value counts as zero. The dimmed Total line stays last as
the summary footer. Total mode has one series and is unchanged.

**B8. Hide Balances.** The tooltip still masks every amount. Ordering uses the real values, so it doesn't change when the
mask is on; the Total line stays last.

**B9. i18n.** New key `movements.chart.back`: "Back to previous range" / "Volver al rango anterior".

## Design

Pure helpers in `src/modules/movements/chart.ts`:

```ts
/** The two ends of a date filter. A missing end means that side is open. */
export interface ChartDates {
  from?: string;
  to?: string;
}

/** A bar-click zoom: the dates the click applied and the dates it replaced. */
export interface ChartZoom {
  applied: ChartDates;
  previous: ChartDates;
}

/** Whether two ranges cover the same instants. A missing end matches only a missing end. */
export function sameDates(a: ChartDates, b: ChartDates): boolean;

/** The zoom that still matches the current dates, or null when the dates changed elsewhere. */
export function activeZoom(
  zoom: ChartZoom | null,
  search: Pick<MovementsSearch, "from" | "to">,
): ChartZoom | null;

/** What a click does: narrow to the bar (keeping a zoom), or restore the previous dates (clearing it). */
export function barClick(
  periodStart: string,
  period: ChartPeriod,
  search: Pick<MovementsSearch, "from" | "to">,
  zoom: ChartZoom | null,
): { dates: ChartDates; zoom: ChartZoom | null };

/** The series of one period in tooltip order: that period's amount, largest first; ties keep the given order. */
export function seriesByValue<T extends { key: string }>(
  series: readonly T[],
  values: Readonly<Record<string, string>>,
): T[];
```

`MovementsChart.tsx`:
- `const [zoom, setZoom] = useState<ChartZoom | null>(null)`.
- `const currentZoom = activeZoom(zoom, search)`.
- `pick(periodStart)`: `const result = barClick(periodStart, period, search, zoom); setZoom(result.zoom); onRange(result.dates)`.
- `onRange` accepts `ChartDates`, so the page removes absent ends.
- Header: when `currentZoom` is not null, render the Back button that calls `onRange(currentZoom.previous)` and
  `setZoom(null)`.

`MovementsBarChart.tsx`:
- The readout maps `seriesByValue(series, bucket.values)` instead of `series` for the category rows.
- The Total row stays after them.

## Acceptance criteria

- **AC1.** Given no date filter and monthly bars, when the user clicks a month bar, then the page dates become that month,
  daily bars show, and "Back to previous range" appears.
- **AC2.** Given that zoom, when the user clicks the Back control, then `from` and `to` are removed and the chart returns to
  the 12-month view.
- **AC3.** Given the "This month" preset and daily bars, when the user clicks a day bar and then clicks that same bar again,
  then the dates return to the preset's range and the Back control disappears.
- **AC4.** Given a zoom, when the user picks a date preset in the filters, then the Back control disappears and clicking a
  bar starts a fresh zoom.
- **AC5.** Given a month→days zoom, when the user clicks a day bar and then its Back control, then the month range returns,
  not the view before the month. The same holds for the same-day click-again path.
- **AC6.** Given a previous range with no date filter, when the user goes back, then the URL has no `from` or `to`.
- **AC7.** Given browser Back after a pick, then the previous filters return as they do today.
- **AC8.** Given By category hover where the hovered period's category B is larger than category A although A's whole-range
  total is larger, then B is listed above A, and Total is last.
- **AC9.** Given equal amounts, then their series order is kept. Given zero or missing values, then they sort below the rest.
- **AC10.** Given Hide Balances on, then the tooltip masks the amounts and keeps the same order.

## Unit tests (`src/modules/movements/chart.test.ts`, node, TZ America/Santiago)

- `sameDates`: equal instants with different offsets; equal missing ends; one end missing; different ends.
- `activeZoom`: keeps a matching zoom; drops a stale one; null stays null.
- `barClick`: narrows and remembers the old dates; a second click on the same single-day bar restores them and clears the
  zoom; a stale zoom is ignored; repeated drill-downs step back one level, not to the first view; an open previous range
  (only `from`, or neither end) is restored as-is.
- `seriesByValue`: largest first; exact decimal strings (`100` above `9`, `0.2` above `0.10`); stable ties; a missing value
  counts as zero.
