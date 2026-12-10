# Movements Chart Zoom Back and Tooltip Order — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give the Movements chart a one-level way back from a bar-pick zoom, and make the By category tooltip list the
hovered period's amounts largest first.

**Architecture:** The decision logic lives in pure helpers in `src/modules/movements/chart.ts` (range equality, active
zoom, click result, tooltip order) so it is unit-tested in node, following the module's existing style. `MovementsChart`
owns the one-level zoom in component state and renders the Back control; `MovementsBarChart` only reorders its readout.

**Tech Stack:** React 19, TypeScript, Mantine, TanStack Router, Vitest, Big.js decimal strings.

**Spec:** `specs/2026-12-10-movements-chart-zoom-back/SPEC.md`

## Global Constraints

- Amounts are the API's decimal strings. Never do money math with `number`; `compare` from `money.ts` orders them.
- Dates compare by instant (`Date.parse`), not by text, because offsets and UTC forms are equivalent.
- New user text is added to both `src/locales/en.json` and `src/locales/es.json`.
- Never commit; leave the change uncommitted for review. Use `pnpm`, never npm or yarn.
- The chart's existing behaviour (summary, pie, Hide chart, Hide Balances, unpriced note) must not change.

## Review Focus

- **A stale zoom restoring wrong dates** after the user changes the date filter elsewhere: the Back control must disappear
  and a fresh click must start a new zoom.
- **Repeated drill-down:** Back must step one level, not jump to the first view.
- **Restoring an open range:** a previous state with no `from`/`to` must remove both from the URL, not set empty strings.
- **Tooltip order with masked amounts:** ordering must use the real values, while every displayed amount stays masked.
- **Single-day click-again:** the clicked bar's clamped range must equal the current dates to count as the same bar.

---

### Task 1: Pure range and tooltip helpers

**Files:**
- Modify: `src/modules/movements/chart.ts`
- Test: `src/modules/movements/chart.test.ts`

**Interfaces:**
- Produces: `ChartDates`, `ChartZoom`, `sameDates(a, b)`, `activeZoom(zoom, search)`, `barClick(periodStart, period,
  search, zoom)`, `seriesByValue(series, values)` — signatures exactly as in the spec's Design section.

- [x] **Step 1: Write the failing tests** in `chart.test.ts`, under new `describe` blocks:
  - `sameDates`: `2026-11-02T03:00:00Z` equals `2026-11-02T00:00:00-03:00`; `{ from: undefined }` equals `{}` for the
    `from` end but differs from `{ from: "..." }`; different instants differ.
  - `activeZoom`: a zoom whose `applied` matches the search is returned; a mismatched one gives null; null gives null.
  - `barClick`: with `period: "day"` and `search` already equal to the bar's range, it returns
    `{ dates: previous, zoom: null }`; from a wider search it returns the bar's range and a zoom whose `previous` is the
    search; a stale zoom is ignored; a second drill-down remembers the intermediate range; `previous: {}` comes back as
    `{}`.
  - `seriesByValue`: `[{ key: "a" }, { key: "b" }, { key: "c" }]` with values `{ a: "9", b: "100", c: "10" }` gives
    `["b", "c", "a"]`; equal values keep order; `{ a: "0.2", b: "0.10" }` gives `["a", "b"]`; a missing key counts as
    zero (`{ a: "-1" }` puts `b` first).
- [x] **Step 2: Run the tests and watch them fail**

Run: `pnpm test src/modules/movements/chart.test.ts`
Expected: FAIL because the helpers are not exported.

- [x] **Step 3: Implement the helpers** in `chart.ts`:
  - `sameDates`: `Date.parse` when both ends exist; `===` when an end is missing on either side.
  - `activeZoom`: `zoom && sameDates(zoom.applied, search) ? zoom : null`.
  - `barClick`: compute `barRange`; if `activeZoom(zoom, search)` exists and `sameDates(next, search)`, return
    `{ dates: active.previous, zoom: null }`; else return `{ dates: next, zoom: { applied: next, previous: { from:
    search.from, to: search.to } } }`.
  - `seriesByValue`: copy and sort descending with `compare(values[b.key] ?? "0", values[a.key] ?? "0")`; JS sort is
    stable, so ties keep the input order.
- [x] **Step 4: Run the tests and watch them pass**

Run: `pnpm test src/modules/movements/chart.test.ts`
Expected: PASS.

### Task 2: Zoom state, click-again and the Back control

**Files:**
- Modify: `src/modules/movements/MovementsChart.tsx`
- Modify: `src/modules/movements/MovementsPage.tsx`
- Modify: `src/locales/en.json`, `src/locales/es.json`
- Test: covered by Task 1's pure helpers; no new pure code here.

**Interfaces:**
- Consumes: `ChartDates`, `ChartZoom`, `activeZoom`, `barClick` from `./chart`.
- Produces: `MovementsChart`'s `onRange` prop type becomes `(dates: ChartDates) => void`.

- [x] **Step 1: Widen the page callback.** In `MovementsPage.tsx`, change the `onRange` lambda's inferred parameter to
  accept optional ends: `onRange={(dates) => go(withFilter(withFilter(search, "from", dates.from), "to", dates.to))}`.
  `withFilter` already deletes a key for `undefined`, so no other change is needed.
- [x] **Step 2: Add the zoom state** in `MovementsChart`:
  - `const [zoom, setZoom] = useState<ChartZoom | null>(null)`.
  - `const currentZoom = activeZoom(zoom, search)`.
  - `pick`: `const result = barClick(periodStart, period, search, zoom); setZoom(result.zoom); onRange(result.dates);`.
  - `restore`: `if (currentZoom) { setZoom(null); onRange(currentZoom.previous); }`.
- [x] **Step 3: Render the Back control** in the header's right side, grouped with Hide/Show:
  `currentZoom && <Button variant="subtle" mih={44} onClick={restore}>{t("movements.chart.back")}</Button>`.
- [x] **Step 4: Add the translation** `movements.chart.back` in both locales: "Back to previous range" / "Volver al
  rango anterior".
- [x] **Step 5: Check** `pnpm test src/modules/movements/chart.test.ts` and `pnpm lint`; both pass.

### Task 3: Tooltip sorted by the hovered period's amount

**Files:**
- Modify: `src/modules/movements/MovementsBarChart.tsx`

**Interfaces:**
- Consumes: `seriesByValue` from `./chart`.

- [x] **Step 1: Reorder the readout.** In `readout`, compute
  `const ordered = seriesByValue(series, bucket.values)` and map `ordered` for the category rows. Keep the Total row
  after them, unchanged.
- [x] **Step 2: Update the component's doc comment** to say the tooltip lists the period's series largest first, and
  the legend stays in draw order.
- [x] **Step 3: Check** `pnpm test src/modules/movements/chart.test.ts`, `pnpm lint`; both pass.

### Task 4: Full verification and index

**Files:**
- Modify: `specs/INDEX.md`

- [x] **Step 1: Run the full suite** `pnpm verify` (API check, lint, tests, build). If the API check needs network and
  cannot run, run `pnpm lint && pnpm test && pnpm build` and say so.
- [x] **Step 2: Walk the acceptance criteria** against the code paths: AC1–AC7 in `MovementsChart`/`MovementsPage`, AC8–AC10
  in `MovementsBarChart`. Note anything not covered by a unit test as a manual check for the reviewer.
- [x] **Step 3: Add the row to `specs/INDEX.md`**, type bugfix, status built, domain Portfolio, date 2026-12-10.
