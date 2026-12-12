---
title: "Implementation Plan: Theme Schemes"
change: theme-schemes-1
type: feature
spec: ./SPEC.md
issue: none
created: 2026-12-12
updated: 2026-12-12
sdd_version: 7.3.0
---

# Implementation Plan: Theme Schemes

**Spec:** [SPEC.md](./SPEC.md). Behaviour B1-B6 and the palettes are there. Built by the main session on 2026-12-12; this plan records the steps for the archive.

1. `src/modules/shared/theme.ts` — the five schemes, the registry, `schemeTheme`, `SCHEME_THEMES`, `INK_ON_ACCENT` as the ink variable, `theme` kept as the Forest default.
2. `src/modules/shared/themeChoice.ts` — the persisted store + `useSchemeChoice()`.
3. `src/modules/shared/theme.test.ts` — the registry invariants.
4. `src/modules/shared/components/SchemePicker.tsx` — the picker.
5. `src/modules/settings/SettingsPage.tsx` — the Theme card.
6. `src/modules/shared/components/RootLayout.tsx` — the subscription.
7. `src/app.css` — the language switch's ink to the variable.
8. Locales — `settings.schemeTitle` and the five `themes.*` names, EN/ES.
9. `pnpm verify`, the INDEX row, uncommitted for review.

## Checks

```sh
pnpm verify
git status --short
```

## Implementation State

Implemented on 2026-12-12 by the main session, uncommitted.

- Checks: `pnpm verify` passes — 42 files, **593 tests** (the registry invariants included), lint clean, build with the PWA artifacts.
- Deviations found while building:
  1. Mantine 9's `createTheme` returns the override type, not a finished `MantineTheme` — the registry is typed `MantineThemeOverride`, which is exactly what `MantineProvider` takes.
  2. The override's `colors` is optional, so the invariant test reads it with optional chaining — `toBe` still fails if a scheme's ink ever went missing.
  3. The locale files' tail had one less nesting level than the first edit assumed — the JSON broke once and was fixed before anything ran.
- The browser check is the user's: Settings → Theme, pick each scheme, watch the whole app re-skin without a reload.
- **Follow-up, 2026-12-12 (the user's review caught it):** the category segments (Dashboard spending, Movements bars and pie) still showed the old green family — `categoryColors.ts` had three hardcoded Forest hexes. Each scheme now carries its own `chart` family (a ten-shade color whose first three entries are the soft, deeper and pale tones, the rest padding the tuple shape), `SEGMENT_COLORS` reads them as variables, and Forest's tones are byte-identical to the old ones, so the default scheme didn't move. Verified with the registry test extended to the chart family.
- **Second follow-up, 2026-12-12:** the four non-Forest palettes felt generic — the frontend-design skill calls the pattern by name: "near-black with a single bright saturated accent." Reworked as concept duotones with the skill: Ocean became the deep sea and its coral (petrol surfaces, warm coral accent), Grape became the wine cellar (aubergine, honey), Amber became fired clay and its cream glaze (terracotta, a pale ivory accent — the boldest), Graphite became carbon and rose quartz (cool machined surfaces, a rose accent). Forest untouched, names and IDs unchanged so stored choices keep mapping. The accent set now spans lime, coral, honey, ivory and rose.
