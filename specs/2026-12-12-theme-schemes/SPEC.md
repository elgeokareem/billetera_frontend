---
title: Theme Schemes
spec_type: tech
type: feature
status: draft
domain: Platform
issue: none
created: 2026-12-12
updated: 2026-12-12
sdd_version: 7.3.0
---

# Theme Schemes

## Problem

The app has one identity: forest green, dark-only. The user wants other palettes — "the green isn't for everybody." The green lives entirely in `src/modules/shared/theme.ts` (one 10-shade `dark` scale plus one accent hex), and no component hardcodes a color (everything reads theme variables), so full dark schemes are a registry and a picker, not an audit.

## Behaviour

| # | Rule |
|---|------|
| B1 | Five named schemes, all dark, each a **concept** rather than a hue rotation (reworked with the frontend-design skill after the first cut read as the generic "dark + one bright hue"): **Forest** (today's green, unchanged, the default), **Ocean** (the deep sea and its coral: abyssal petrol surfaces, warm coral accent), **Grape** (the wine cellar: aubergine surfaces, candlelit honey accent — an earthy wine, not a saturated purple), **Amber** (fired clay and its cream glaze: terracotta surfaces, a deliberately pale ivory accent — the boldest), **Graphite** (carbon and rose quartz: machined cool surfaces, a mineral rose accent). Each defines its 10-shade `dark` scale (Mantine's mapping: 0 text, 2 dimmed, 4 borders, 5 hover, 6 surfaces, 7 page), its accent hex, its ink — the text color that sits on an accent surface — and its chart tones. The accent spread is character-diverse: lime, coral, honey, ivory, rose. |
| B2 | The choice persists in `localStorage` (`billetera.scheme`) and applies instantly — `RootLayout` passes the chosen scheme's theme to `MantineProvider`. An unknown stored value falls back to Forest. The store follows the `syncCooldown` zustand pattern with the `i18n` storage guards. |
| B3 | `INK_ON_ACCENT` becomes `var(--mantine-color-ink-0)`: every component that uses it today (PrimaryButton, SyncNow, BalanceCard, AssetSummary, MovementsChart's label, the landing pieces) follows the active scheme **without a single call-site change**, because each scheme's theme carries an `ink` color. The one hardcoded ink in `app.css` (`.language-switch`'s pressed state) moves to the same variable. |
| B4 | Settings gains a Theme card between the Binance connection and Account: one 44px target per scheme, a dot in the scheme's accent on its page color, the active one outlined in accent. `aria-pressed` names the active scheme. |
| B5 | Everything else follows automatically (chips, progress, charts read theme variables). The category segments of the Dashboard's spending card and the Movements bars and pie follow too: `SEGMENT_COLORS` reads the scheme's `chart` family — the accent for the largest category, then the scheme's soft, deeper and pale tones — so no scheme shows another scheme's green. Two things deliberately do not follow: the hand-drawn Connect/Guide SVG illustrations keep their own brand colors (they're art, not chrome), and the PWA manifest's `theme_color` stays Forest — it's the install-time splash color, static per deploy; the in-app scheme is independent. |
| B6 | Fonts, radii, component defaults and `forceColorScheme: "dark"` are shared: only the three colors vary per scheme. |

## Design

- `src/modules/shared/theme.ts`: the five `Scheme`s, `SCHEMES` registry, `SCHEME_NAMES`, `schemeTheme(scheme)` (the shared settings with the scheme's colors, `ink` via `colorsTuple`), `SCHEME_THEMES` built once at load, `INK_ON_ACCENT = "var(--mantine-color-ink-0)"`, and `theme` kept as the Forest default for any existing importer.
- `src/modules/shared/themeChoice.ts`: the store + `useSchemeChoice()` of B2.
- `src/modules/shared/components/SchemePicker.tsx`: the control of B4.
- `src/modules/settings/SettingsPage.tsx`: the Theme card of B4.
- `src/modules/shared/components/RootLayout.tsx`: subscribes and passes the chosen theme.
- `src/app.css`: `.language-switch`'s `#16270c` → the ink variable.
- Locales: `settings.schemeTitle` ("Theme" / "Tema") and `themes.forest|ocean|grape|amber|graphite` ("Forest/Bosque", "Ocean/Océano", "Grape/Uva", "Amber/Ámbar", "Graphite/Grafito").
- `src/modules/shared/theme.test.ts`: registry invariants — every scheme has ten six-digit shades and hex accent and ink, the accents are all distinct, every built theme's primary color is the accent, and `INK_ON_ACCENT` is the variable, not a color.

Out of scope: a light color scheme (a real audit of every surface, worth its own change), per-user server-side scheme storage (a `localStorage` choice travels per device, which matches how the language toggle already works), and dynamic manifest colors.

## Acceptance criteria

- Settings shows five schemes; picking Ocean recolors the whole app at once — buttons, chips, the BalanceCard's accent panel, charts — with no reload; leaving and returning keeps the choice.
- The pressed language switch and every accent-surface text stay readable in every scheme (each scheme's own ink).
- The landing page, login and drawer follow the scheme; the Connect illustrations keep their own art colors.
- The registry test passes; `pnpm verify` is green.

## Open questions

None. The palettes are this change's call, to be vetoed in review.
