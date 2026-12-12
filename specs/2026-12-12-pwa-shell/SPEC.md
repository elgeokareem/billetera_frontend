---
title: PWA Shell
spec_type: tech
type: feature
status: draft
domain: Platform
issue: none
created: 2026-12-12
updated: 2026-12-12
sdd_version: 7.3.0
---

# PWA Shell

## Problem

Billetera is a SPA behind HTTPS, but on a phone it lives in a browser tab: no home-screen icon, a slow first paint on flaky mobile networks, and a browser UI around a finance tool. The app already has everything a PWA needs (HTTPS with the custom cert, one HTML entry, brand logos), so the missing pieces are a manifest, a service worker precaching the shell, and an update flow.

## Decisions (approved by the user)

- **Phase 1 only: shell caching.** The service worker precaches the app's static shell (JS, CSS, `index.html`, favicons) so the app opens instantly and runs offline up to the point of data fetching. **No API response is ever cached, and no money data is stored offline** — balances and movements come from the network or not at all. Stale-value UX ("last synced X ago") is a separate future change with its own design.
- Fonts are the one exception worth caching (immutable files, no data): `fonts.googleapis.com` stylesheets stale-while-revalidate, `fonts.gstatic.com` files cache-first, so the offline shell looks right.

## Behaviour

| # | Rule |
|---|------|
| B1 | The browser offers install/add-to-home-screen: manifest `name`/`short_name` "Billetera", `display: standalone`, `start_url: /`, `theme_color` and `background_color` `#0F2A26` (the app's `theme-color`), icons 192/512 `any` plus 192/512 `maskable` from the existing logo. |
| B2 | The production build emits `sw.js` and `manifest.webmanifest` via `vite-plugin-pwa` (`generateSW`, `registerType: "prompt"`). Dev runs unchanged: no service worker is registered with `pnpm dev`. |
| B3 | Precache: the hashed JS/CSS, `index.html` (also the `navigateFallback`, so a deep link opened offline resolves to the shell), and the small favicons. The big `public/assets` logos (the og:image and friends) and the manifest icons are **not** precached — the OS copies them at install time; they don't serve the running app. |
| B4 | Requests to the API origin (`api-billetera.william-vegas.com`) are never intercepted or cached: with no `runtimeCaching` rule for it they stay network-only, and the `httpOnly` session cookie never flows through the worker's caches. |
| B5 | When a deploy makes a new shell available, the app shows a small fixed banner — "A new version is ready." with a Reload button — instead of silently swapping. Until the user reloads, the running version keeps working. Offline-ready is silent. |
| B6 | `netlify.toml` serves `sw.js` and `manifest.webmanifest` with `Cache-Control: no-cache`, so an installed app never latches onto a stale worker. |
| B7 | No API, backend, auth or route change. The banner's texts are the two new `common.pwa*` keys in both locales. |

## Design

- `vite.config.ts`: `VitePWA` plugin (devDependency `vite-plugin-pwa`) with the manifest of B1, the runtime caching of the fonts decision, and `navigateFallback` per B3. The existing `NETLIFY` endpoint guard is untouched — the PWA adds no build requirement.
- `public/icons/`: `icon-192.png`, `icon-512.png`, `icon-maskable-192.png`, `icon-maskable-512.png`, generated from `public/assets/billetera-logo-white.png` (1024²). The maskable pair sits on a `#0F2A26` field with the logo inside the 80% safe zone.
- `src/vite-env.d.ts`: add the `vite-plugin-pwa/client` types reference, which types the `virtual:pwa-register` import.
- `src/modules/shared/components/PwaUpdatePrompt.tsx` (new): `registerSW` from `virtual:pwa-register`; `onNeedRefreshToBeReloaded` arms a Mantine fixed banner with the Reload button calling `updateSW(true)`. Mounted in `RootLayout` inside `MantineProvider`, next to `ToastContainer`, so it appears on every route.
- `src/locales/{en,es}.json`: `common.pwaUpdate`, `common.pwaReload`.
- `netlify.toml`: the two header blocks of B6.
- `CLAUDE.md` Deploy section: one line documenting the PWA and the no-cache headers.

Out of scope: offline data with staleness labels, push notifications, in-app install prompts, iOS splash screens.

## Acceptance criteria

- `pnpm verify` passes; the production build emits `dist/sw.js` and `dist/manifest.webmanifest`, and the manifest carries the four icons and `display: standalone`.
- Chrome DevTools (Application tab): the worker registers in a production preview, precaches the shell, and "Offline" still serves `index.html` and the app's layout (data errors are the API's, as today).
- On the phone: the browser offers install/add-to-home-screen; the installed app opens full-screen with the Billetera icon.
- A later deploy (any next push) shows the banner in the installed app; Reload picks up the new version.
- The API origin appears in no cache storage entry.

## Open questions

None. Phase 1's shape (shell-only, fonts cached, prompt-style updates) was chosen in the chat.
