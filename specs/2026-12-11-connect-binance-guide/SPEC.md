---
title: Connect Binance Guide
spec_type: tech
type: feature
status: built
domain: Identity
issue: none
created: 2026-12-11
updated: 2026-12-11
sdd_version: 7.3.0
---

# Connect Binance Guide

> Superseded by [Connect Binance Walkthrough](../2026-12-12-connect-binance-walkthrough/SPEC.md). The single
> illustration described here was replaced by the five-step accordion.

## Problem

The Connect Binance page (`src/modules/binance/ConnectPage.tsx`) explains the three actions as text only. A first-time
user has to leave the page, find Binance's API Management screen themselves, know which switch is "Enable Reading", and
then come back with two long keys. The page is a narrow public layout (440px) and the app already draws its own
illustrations as inline SVG (the landing hero), so a small themed guide can make the flow clearer without shipping
screenshots that age or only match one language.

## Behaviour

**B1. Decorative illustration.** At the top of the Connect page's paper, a full-width inline SVG in the theme's colours
shows a stylised Binance "API Management" card with three numbered callouts:
1. the "Create API" button;
2. the "Enable Reading" switch, on;
3. the API key and secret fields with a copy icon.

The labels come from i18n (API Management, Create API, Enable Reading, API key, Secret). The SVG is `aria-hidden` and
decorative: the numbered text steps remain the accessible instructions. It scales with the paper (no fixed pixels) and
fits the 440px layout on mobile.

**B2. Step icons.** Each of the three existing steps gets a small accent icon (`IconKey`, `IconToggleRight`,
`IconClipboardText`) next to its number and text. The numbers still match the callouts. The icons are `aria-hidden`; the
step text is unchanged.

**B3. Direct link.** Under the steps, a secondary full-width "Open Binance API Management" button opens
`https://www.binance.com/<locale>/my/settings/api-management` in a new tab with `rel="noopener noreferrer"`. The locale is
`es` when the app language starts with `es`, otherwise `en`; both paths resolve. The button has an external-link icon and
is the only new interactive element. The form below it is still the primary action ("Connect").

**B4. i18n.** New keys under `binance.connect`: `openBinance`, and `mock.*` (`title`, `create`, `read`, `apiKey`,
`secret`) in English and Spanish. No existing strings change.

**B5. Unchanged flow.** The form, validation, saving, first sync, loading state and logout are untouched. The guide is
shown only before the first successful save, like the steps today.

## Acceptance criteria

- **AC1.** The Connect page shows the illustration above the steps, with the three callouts in order.
- **AC2.** The illustration labels switch between English and Spanish with the language toggle.
- **AC3.** Each step shows its number, its icon and the existing text, in the existing order.
- **AC4.** The "Open Binance API Management" button opens the `en` or `es` URL in a new tab and carries
  `rel="noopener noreferrer"`.
- **AC5.** At 360px and 440px widths the illustration and button fit without horizontal overflow; the page still scrolls
  to the form and the Connect button.
- **AC6.** The illustration is skipped by screen readers; the steps and the link have accessible text.
- **AC7.** `pnpm verify` passes.

## Unit tests

- `binanceApiManagementUrl`: `"en"` and `"fr"` give the `en` URL; `"es"` and `"es-ES"` give the `es` URL; the path is
  `/my/settings/api-management`.

## Verification

`pnpm verify` plus a manual check in both languages and at mobile width. There is no component-test library, so the SVG
and layout are manual checks; the URL helper is unit-tested.
