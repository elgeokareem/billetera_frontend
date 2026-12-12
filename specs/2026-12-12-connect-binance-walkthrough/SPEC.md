---
title: Connect Binance Walkthrough
spec_type: tech
type: feature
status: built
domain: Identity
issue: none
created: 2026-12-12
updated: 2026-12-12
sdd_version: 7.3.0
---

# Connect Binance Walkthrough

## Problem

The Connect Binance page (`src/modules/binance/ConnectPage.tsx`) now has a summary illustration, but a first-time user
still has to guess how to reach Binance's API Management screen and which controls to touch. The user asked for the
actual navigation: profile icon → API Management → Create API → restrictions → copy the key and secret, with partial
mock screens showing the icons and menus.

The previous single illustration is in
[Connect Binance Guide](../2026-12-11-connect-binance-guide/SPEC.md); this change replaces it with the walkthrough. The
form and the direct Binance link stay.

## Behaviour

**B1. Five-step accordion.** The steps title stays "Create a read-only key in Binance". Below it, a Mantine accordion
(`variant="separated"`) shows five step titles, each with a number, an accent icon and the title. Only one panel is open
at a time; the first is open by default. Each open panel contains a short instruction and a decorative inline SVG mock
of the relevant Binance screen. The form stays below the walkthrough.

**B2. Steps and mocks.**
1. **Open your profile menu.** Click the profile icon in the top-right. Mock: a partial Binance top bar with the gold
   profile icon ringed, and a dropdown with Account / API Management (highlighted) / Orders / Wallet.
2. **Go to API Management.** Choose API Management (under Account on some accounts). Mock: the API Management page
   with a gold, ringed "Create API" button and a partial key list.
3. **Create an API key.** Click Create API and choose System generated. Mock: the Create API dialog with a label field,
   System generated selected, Self-generated below, and a Next button.
4. **Turn on only reading.** Under API restrictions, enable only Enable Reading. Mock: the checklist with Enable Reading
   checked and Enable Spot & Margin Trading, Enable Margin Loan, Enable Futures, Enable Withdrawals and Permits
   Universal Transfer unchecked; below it, the IP access restrictions row with Unrestricted and the trusted-IPs option.
5. **Copy the key and secret.** Copy the API Key and Secret Key and paste them below; Binance shows the secret once.
   Mock: the two key fields with copy icons and an eye for the secret.

**B3. Visual language.** The mocks keep the app's dark-green card and typography, with Binance's gold (`#F0B90B`) for the
highlighted Binance controls (profile ring, Create API button, checked box/radio). All mocks are `aria-hidden`; the step
text carries the instructions. Labels come from i18n. Mock viewboxes are 300px wide with 10–12px labels so they stay
legible when scaled down in the narrow public layout.

**B4. Unchanged.** The direct "Open Binance API Management" link, its language-aware URL, the credentials form,
validation, save, first sync, loading state and logout are unchanged. The previous single `ConnectIllustration` is
removed.

**B5. i18n.** `binance.connect.step1..5` become objects with `title` and `body`; the `mock.*` labels cover the menu,
dialog, permissions, IP row and key fields. English and Spanish. `stepsTitle`, `openBinance` and the rest stay.

## Acceptance criteria

- **AC1.** The Connect page shows the five step titles in order; the first panel is open by default; opening another
  closes the first.
- **AC2.** Each panel shows its instruction and its mock screen; the mocks show the profile menu, API Management page,
  Create API dialog, permission list and key fields described above.
- **AC3.** Step 4 has only Enable Reading checked; the other five permissions are unchecked; the IP row is visible.
- **AC4.** Step 5 says the secret is shown once and shows both copy affordances.
- **AC5.** All labels switch between English and Spanish, including the permission names.
- **AC6.** The direct link still opens the `en`/`es` Binance URL in a new tab with `rel="noopener noreferrer"`.
- **AC7.** The mocks are skipped by screen readers; the step text and link are accessible.
- **AC8.** At 360px the accordion and mocks fit without horizontal overflow; the form is still reachable below.
- **AC9.** `pnpm verify` passes.

## Verification

`pnpm verify` plus a manual check of both languages at 360px and 440px. There is no component-test library; the existing
`binanceApiManagementUrl` test still covers the link.
